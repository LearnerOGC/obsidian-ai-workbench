import { App, TFile } from "obsidian";
import { WorkbenchConfig } from "./types";
import { formatToday } from "./ingest";
import { WbIconName } from "./icons";

/**
 * 文档保鲜周期常量（单位：天）
 * null 表示永不过期（如已拍板的架构决策 decision）
 */
export const REVIEW_CYCLE_DAYS: Record<string, number | null> = {
  project: 14,
  knowledge: 60,
  reference: 60,
  troubleshoot: 180,
  pitfall: 180,
  decision: null,
  hub: 90,
  index: 90,
};

export const INBOX_STALE_DAYS = 7;

const DOMAIN_TONE_CYCLE = ["blue", "teal", "purple"] as const;
const DOMAIN_ICON_CYCLE: WbIconName[] = ["globe", "activity", "cpu"];

/** v5 语义色板默认映射（动态域通过 getDomainTone / getDomainIcon 自动分配） */
export const DOMAIN_TONE: Record<string, string> = {
  "工程架构": "blue",
  "产品与项目": "teal",
  "AI与效能": "purple",
  "系统": "slate",
};

export const DOMAIN_ICON: Record<string, WbIconName> = {
  "工程架构": "globe",
  "产品与项目": "activity",
  "AI与效能": "cpu",
  "系统": "layers",
};

export function getConfiguredDomains(config?: WorkbenchConfig): string[] {
  const fromGroups = (config?.entryGroups || [])
    .map((g) => String(g.domain || "").trim())
    .filter((d) => d && d !== "系统");
  if (fromGroups.length > 0) return Array.from(new Set(fromGroups));
  return ["工程架构", "产品与项目", "AI与效能"];
}

export function getPrimaryDomain(config?: WorkbenchConfig): string {
  return getConfiguredDomains(config)[0] || "工程架构";
}

export function getDomainTone(domain: string, config?: WorkbenchConfig): string {
  if (!domain || domain === "系统") return "slate";
  const domains = getConfiguredDomains(config);
  const idx = domains.indexOf(domain);
  if (idx >= 0) return DOMAIN_TONE_CYCLE[idx % DOMAIN_TONE_CYCLE.length];
  return DOMAIN_TONE[domain] || "slate";
}

export function getDomainIcon(domain: string, config?: WorkbenchConfig): WbIconName {
  if (!domain || domain === "系统") return "layers";
  const grp = (config?.entryGroups || []).find((g) => g.domain === domain);
  if (grp?.icon) return grp.icon as WbIconName;
  const domains = getConfiguredDomains(config);
  const idx = domains.indexOf(domain);
  if (idx >= 0) return DOMAIN_ICON_CYCLE[idx % DOMAIN_ICON_CYCLE.length];
  return DOMAIN_ICON[domain] || "globe";
}

export function getFallbackCoverPool(config: WorkbenchConfig, preferredDomain?: string): string[] {
  const map = config.projects.defaultCoversByDomain || {};
  if (preferredDomain && map[preferredDomain]?.length) return map[preferredDomain];
  for (const d of getConfiguredDomains(config)) {
    if (map[d]?.length) return map[d];
  }
  for (const pool of Object.values(map)) {
    if (Array.isArray(pool) && pool.length) return pool;
  }
  return [];
}

export const TYPE_LABEL: Record<string, string> = {
  project: "专题",
  knowledge: "架构",
  reference: "SOP",
  troubleshoot: "排障",
  pitfall: "踩坑",
  decision: "决策",
  hub: "总览",
  index: "索引",
  inbox: "草稿",
  daily: "日记",
  weekly: "周记",
};

export const EDITABLE_DOC_TYPES: Array<{ value: string; label: string }> = [
  { value: "knowledge", label: "架构" },
  { value: "troubleshoot", label: "排障" },
  { value: "pitfall", label: "踩坑" },
  { value: "decision", label: "决策" },
  { value: "reference", label: "SOP" },
  { value: "project", label: "专题" },
  { value: "hub", label: "总览" },
];

export function getTypePillModifier(type: string): string {
  if (type === "troubleshoot" || type === "pitfall") return "is-trouble";
  if (type === "decision") return "is-decision";
  if (type === "project") return "is-project";
  if (type === "reference") return "is-sop";
  if (type === "inbox") return "is-draft";
  return "";
}

export type DocSeverity = "urgent" | "warn" | "ok" | "muted";

export interface DocItemMeta {
  file: TFile;
  title: string;
  path: string;
  zone: "inbox" | "formal";
  domain: string;
  tone: string;
  type: string;
  status: string;
  anchor: string;
  anchorType: "project" | "topic" | "folder";
  tags: string[];
  entities: string[];
  verifiedAt: string;
  updated: string;
  created: string;
  ageDays: number;
  overdue: boolean;
  severity: DocSeverity;
  reason: string;
  pinned: boolean;
  summary: string;
  supersededBy: string;
}

export function cleanWikiLinkLabel(raw: unknown): string {
  if (!raw) return "";
  const s = String(raw).trim();
  const stripped = s.replace(/^\[\[/, "").replace(/\]\]$/, "");
  const aliasParts = stripped.split("|");
  const target = (aliasParts.length > 1 ? aliasParts[1] : aliasParts[0]).trim();
  const segments = target.split("/");
  return (segments[segments.length - 1] || "").replace(/\.md$/i, "").trim();
}

export function calcDaysAgo(dateStr: string): number | null {
  if (!dateStr) return null;
  const normalized = dateStr.trim().replace(/\//g, "-").slice(0, 10);
  const parsed = Date.parse(normalized);
  if (Number.isNaN(parsed)) return null;
  return Math.max(0, Math.floor((Date.now() - parsed) / 86400000));
}

export function extractAnchor(fm: Record<string, unknown>, file: TFile): { anchor: string; anchorType: "project" | "topic" | "folder" } {
  const proj = cleanWikiLinkLabel(fm.project);
  if (proj) return { anchor: proj, anchorType: "project" };

  const topic = String(fm.topic || "").trim();
  if (topic) return { anchor: topic, anchorType: "topic" };

  if (fm.type === "project") {
    return { anchor: file.basename, anchorType: "project" };
  }

  // 回退到相对目录段，避免「最近编辑」出现裸标题
  const parts = file.path.split("/");
  if (parts.length >= 3) {
    const folder = parts[parts.length - 2];
    if (folder && folder !== "30-Knowledge" && folder !== "40-Reference") {
      return { anchor: folder, anchorType: "folder" };
    }
  }
  return { anchor: String(fm.domain || "未归类"), anchorType: "folder" };
}

export function isGovernedDocFile(file: TFile, config: WorkbenchConfig): boolean {
  if (file.extension !== "md") return false;
  if (file.name === "README.md") return false;
  if (file.path === "00-Meta/深度体检报告.md") return false;
  if (
    file.path.startsWith("50-Agent-Context/") ||
    file.path.startsWith("60-Runtime/") ||
    file.path.startsWith("70-Templates/") ||
    file.path.startsWith("80-Journal/") ||
    file.path.startsWith("90-Archive/") ||
    file.path.startsWith("00-Meta/Assets/") ||
    file.path.startsWith("00-Meta/Bases/") ||
    file.path.includes("00-场景枢纽/")
  ) {
    return false;
  }
  const excludes = config.recentEdits.excludes || [];
  if (excludes.some((ex) => file.path.startsWith(ex))) return false;
  return (
    file.path.startsWith(`${config.quickActions.inboxFolder}/`) ||
    file.path.startsWith("20-Projects/") ||
    file.path.startsWith("30-Knowledge/") ||
    file.path.startsWith("40-Reference/")
  );
}

export function evaluateDocMeta(app: App, file: TFile, config: WorkbenchConfig): DocItemMeta {
  const fm = (app.metadataCache.getFileCache(file)?.frontmatter || {}) as Record<string, unknown>;
  const inboxPrefix = `${config.quickActions.inboxFolder}/`;
  const isInbox = file.path.startsWith(inboxPrefix);
  const zone: "inbox" | "formal" = isInbox ? "inbox" : "formal";

  const domain = String(fm.domain || (isInbox ? "系统" : inferDomainFromPath(file.path, config)));
  const tone = getDomainTone(domain, config);
  const type = String(fm.type || (isInbox ? "inbox" : "knowledge"));
  const status = String(fm.status || (isInbox ? "draft" : "active"));
  const { anchor, anchorType } = extractAnchor(fm, file);

  const tags: string[] = Array.isArray(fm.tags)
    ? fm.tags.map((x) => String(x).trim()).filter(Boolean)
    : typeof fm.tags === "string" && fm.tags.trim()
      ? [fm.tags.trim()]
      : [];
  const entities: string[] = Array.isArray(fm.entities)
    ? fm.entities.map((x) => String(x).trim()).filter(Boolean)
    : [];

  const verifiedAt = String(fm.verified_at || "").trim().slice(0, 10);
  const updated = String(fm.updated || formatDateFromMs(file.stat.mtime)).trim().slice(0, 10);
  const created = String(fm.created || formatDateFromMs(file.stat.ctime)).trim().slice(0, 10);
  const supersededBy = cleanWikiLinkLabel(fm.superseded_by);

  const refDate = verifiedAt || updated;
  const ageDays = calcDaysAgo(refDate) ?? Math.max(0, Math.floor((Date.now() - file.stat.mtime) / 86400000));

  let overdue = false;
  let severity: DocSeverity = "ok";
  let reason = "新鲜";

  if (status === "superseded" || status === "archived") {
    overdue = false;
    severity = "muted";
    reason = status === "superseded" ? "已替代" : "已归档";
  } else if (isInbox) {
    overdue = true;
    if (ageDays >= INBOX_STALE_DAYS) {
      severity = "urgent";
      reason = `Inbox · 滞留${ageDays}天`;
    } else {
      severity = "warn";
      reason = ageDays === 0 ? "Inbox · 今日待转正" : `Inbox · ${ageDays}天`;
    }
  } else {
    const cycle = type in REVIEW_CYCLE_DAYS ? REVIEW_CYCLE_DAYS[type] : 60;
    if (cycle === null) {
      overdue = false;
      severity = "ok";
      reason = "决策 · 永不过期";
    } else if (!verifiedAt && ageDays >= cycle) {
      overdue = true;
      severity = ageDays >= cycle * 1.5 ? "urgent" : "warn";
      reason = `缺核验 · ${ageDays}天`;
    } else if (ageDays >= cycle) {
      overdue = true;
      const overBy = ageDays - cycle;
      severity = ageDays >= cycle * 2 ? "urgent" : "warn";
      reason = `超期 ${overBy}天`;
    } else {
      overdue = false;
      severity = "ok";
      reason = ageDays === 0 ? "今日已核验" : "新鲜";
    }
  }

  return {
    file,
    title: file.basename,
    path: file.path,
    zone,
    domain,
    tone,
    type,
    status,
    anchor,
    anchorType,
    tags,
    entities,
    verifiedAt,
    updated,
    created,
    ageDays,
    overdue,
    severity,
    reason,
    pinned: fm.pinned === true,
    summary: String(fm.summary || fm.progress || "").trim(),
    supersededBy,
  };
}

export function collectAllGovernedDocs(app: App, allMdFiles: TFile[], config: WorkbenchConfig): DocItemMeta[] {
  return allMdFiles
    .filter((f) => isGovernedDocFile(f, config))
    .map((f) => evaluateDocMeta(app, f, config));
}

export function collectVaultTagVocabulary(docs: DocItemMeta[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const d of docs) {
    for (const t of d.tags) {
      if (!t || t === "daily" || t === "weekly") continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export async function verifyDocFreshness(app: App, file: TFile): Promise<void> {
  const today = formatToday();
  await app.fileManager.processFrontMatter(file, (fm) => {
    fm.verified_at = today;
    fm.updated = today;
  });
}

export async function supersedeDocFile(app: App, file: TFile, replacement: TFile): Promise<void> {
  const today = formatToday();
  const repNoExt = replacement.path.replace(/\.md$/i, "");
  await app.fileManager.processFrontMatter(file, (fm) => {
    fm.status = "superseded";
    fm.superseded_by = `[[${repNoExt}]]`;
    fm.updated = today;
  });
}

export async function updateDocMetadataInline(
  app: App,
  file: TFile,
  patch: { type?: string; tags?: string[] }
): Promise<void> {
  const today = formatToday();
  await app.fileManager.processFrontMatter(file, (fm) => {
    if (patch.type !== undefined) fm.type = patch.type;
    if (patch.tags !== undefined) fm.tags = patch.tags;
    fm.updated = today;
  });
}

function inferDomainFromPath(path: string, config?: WorkbenchConfig): string {
  for (const d of getConfiguredDomains(config)) {
    if (path.includes(d)) return d;
  }
  return "系统";
}

function formatDateFromMs(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
