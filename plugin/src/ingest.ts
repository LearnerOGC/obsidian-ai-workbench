import { App, TFile } from "obsidian";
import { IngestRules } from "./types";

const RELATED_START = "<!-- workbench:related:start -->";
const RELATED_END = "<!-- workbench:related:end -->";
const WIN_ILLEGAL_RE = /[<>:"/\\|?*]/g;

export interface RelatedCandidate {
  pathNoExt: string;
  title: string;
  score: number;
  reasons: string[];
  checked: boolean;
}

export async function loadIngestRules(app: App, rulesPath: string): Promise<IngestRules> {
  const f = app.vault.getAbstractFileByPath(rulesPath);
  if (f instanceof TFile) {
    const raw = await app.vault.read(f);
    return JSON.parse(raw) as IngestRules;
  }
  return {
    version: "3.2",
    validDomains: ["工程架构", "产品与项目", "AI与效能", "系统"],
    validTypes: ["hub", "project", "knowledge", "decision", "troubleshoot", "pitfall", "reference", "daily", "weekly", "inbox", "index"],
    hubByDomain: {
      "工程架构": "30-Knowledge/00-场景枢纽/工程架构总览",
      "产品与项目": "30-Knowledge/00-场景枢纽/产品与项目总览",
      "AI与效能": "30-Knowledge/00-场景枢纽/AI与效能总览",
      "系统": "00-Meta/00-总库使用说明",
    },
    pathSanitization: [],
    secretBlockPatterns: [],
    routingRules: [],
    typeKeywords: {},
    scoring: { table_or_error: 4, service_or_component: 3, same_project: 2, shared_tag: 2, minScore: 4, maxRelated: 5 },
    entityDictionary: [],
  };
}

export function sanitizeFilename(name: string): string {
  return name.replace(WIN_ILLEGAL_RE, "-").replace(/\s+/g, " ").trim().replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 80);
}

export function sanitizeContent(text: string, rules: IngestRules): { text: string; notes: string[]; blocked?: string } {
  for (const pat of rules.secretBlockPatterns || []) {
    try {
      const cleaned = pat.replace(/^\(\?i\)/, "");
      const flags = pat.startsWith("(?i)") ? "i" : "";
      const re = new RegExp(cleaned, flags);
      if (re.test(text)) {
        return { text, notes: [], blocked: `命中疑似明文凭据模式 (${pat})，已阻断入库，请先人工脱敏！` };
      }
    } catch {
      // ignore invalid regex
    }
  }
  let out = text;
  const notes: string[] = [];
  for (const item of rules.pathSanitization || []) {
    try {
      const re = new RegExp(item.pattern, "g");
      let count = 0;
      out = out.replace(re, () => {
        count += 1;
        return item.replacement;
      });
      if (count > 0) notes.push(`已脱敏 ${count} 处 → ${item.replacement}`);
    } catch {
      // ignore
    }
  }
  return { text: out, notes };
}

export function stripFrontmatterBlock(raw: string): string {
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) return raw;
  const lines = raw.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      return lines.slice(i + 1).join("\n").replace(/^\n+/, "");
    }
  }
  return raw;
}

export function extractEntities(text: string, rules: IngestRules): string[] {
  const found: string[] = [];
  const low = text.toLowerCase();
  for (const ent of rules.entityDictionary || []) {
    const cands = [ent.name, ...(ent.aliases || [])];
    for (const c of cands) {
      if (!c) continue;
      if (c.length <= 4 && /^[\x00-\x7F]+$/.test(c)) {
        const escaped = c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, "i").test(text)) {
          found.push(ent.name);
          break;
        }
      } else if (low.includes(c.toLowerCase())) {
        found.push(ent.name);
        break;
      }
    }
  }
  return found;
}

export function inferClassification(nameOrPath: string, text: string, rules: IngestRules): { domain: string; type: string; subdir: string } {
  const hay = `${nameOrPath} ${text.slice(0, 1500)}`.toLowerCase();
  let domain = (rules.validDomains || []).find((d) => d !== "系统") || "工程架构";
  let subdir = "";
  for (const rule of rules.routingRules || []) {
    if ((rule.match || []).some((kw) => hay.includes(kw.toLowerCase()))) {
      domain = rule.domain;
      subdir = rule.defaultSubdir || "";
      break;
    }
  }
  let type = "knowledge";
  const lowName = nameOrPath.toLowerCase();
  for (const tName of ["reference", "pitfall", "troubleshoot"]) {
    const kws = rules.typeKeywords?.[tName] || [];
    if (kws.some((kw) => lowName.includes(kw.toLowerCase()))) {
      type = tName;
      break;
    }
  }
  return { domain, type, subdir };
}

export function computeRelatedCandidates(
  app: App,
  rules: IngestRules,
  selfPathNoExt: string,
  entities: string[],
  projectLink: string
): RelatedCandidate[] {
  const catMap = new Map<string, string>();
  for (const e of rules.entityDictionary || []) catMap.set(e.name, e.category);
  const sc = rules.scoring || { table_or_error: 4, service_or_component: 3, same_project: 2, shared_tag: 2, minScore: 4, maxRelated: 5 };
  const entSet = new Set(entities);

  const candidates: RelatedCandidate[] = [];
  for (const f of app.vault.getMarkdownFiles()) {
    if (
      !f.path.startsWith("30-Knowledge/") &&
      !f.path.startsWith("40-Reference/") &&
      !f.path.startsWith("00-Meta/")
    ) {
      continue;
    }
    if (
      f.name === "README.md" ||
      f.path.includes("00-场景枢纽") ||
      f.path.startsWith("00-Meta/Assets/") ||
      f.path.startsWith("00-Meta/Bases/") ||
      f.path === "00-Meta/深度体检报告.md"
    ) {
      continue;
    }
    const noExt = f.path.replace(/\.md$/i, "");
    if (noExt === selfPathNoExt) continue;
    const fm = app.metadataCache.getFileCache(f)?.frontmatter;
    if (!fm || !["knowledge", "decision", "troubleshoot", "pitfall", "reference"].includes(String(fm.type || ""))) continue;

    const docEnts: string[] = Array.isArray(fm.entities) ? fm.entities.map(String) : [];
    const sharedEnts = docEnts.filter((e) => entSet.has(e));
    let score = 0;
    for (const e of sharedEnts) {
      score += catMap.get(e) === "table_or_error" ? sc.table_or_error : sc.service_or_component;
    }
    if (projectLink && fm.project && String(fm.project) === projectLink) {
      score += sc.same_project;
    }
    if (score >= sc.minScore) {
      candidates.push({
        pathNoExt: noExt,
        title: f.basename,
        score,
        reasons: sharedEnts.length ? sharedEnts : ["同专题关联"],
        checked: true,
      });
    }
  }
  candidates.sort((a, b) => b.score - a.score || a.pathNoExt.localeCompare(b.pathNoExt));
  return candidates.slice(0, sc.maxRelated);
}

export function buildStandardMarkdown(params: {
  title: string;
  domain: string;
  type: string;
  upPathNoExt: string;
  projectLink: string;
  entities: string[];
  related: Array<{ pathNoExt: string; title: string; reasons: string[] }>;
  sourceRef: string;
  source?: string;
  sourceDate?: string;
  verifiedAt?: string;
  body: string;
}): string {
  const today = formatToday();
  const cleanBody = stripFrontmatterBlock(params.body)
    .replace(new RegExp(`${RELATED_START}[\\s\\S]*?${RELATED_END}`, "g"), "")
    .trim();
  const summaryLine =
    cleanBody
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l && !/^(#|>|\||-|\*|<!--|---)/.test(l))
      ?.slice(0, 90) || `${params.title} 沉淀文档。`;

  const yamlLines: string[] = [
    "---",
    `type: ${params.type}`,
    `status: active`,
    `domain: ${params.domain}`,
    `up: "[[${params.upPathNoExt}]]"`,
  ];
  if (params.projectLink) yamlLines.push(`project: "${params.projectLink}"`);
  if (params.entities.length) {
    yamlLines.push("entities:");
    params.entities.forEach((e) => yamlLines.push(`  - ${e}`));
  } else {
    yamlLines.push("entities: []");
  }
  if (params.related.length) {
    yamlLines.push("related:");
    params.related.forEach((r) => yamlLines.push(`  - "[[${r.pathNoExt}]]"`));
  } else {
    yamlLines.push("related: []");
  }
  yamlLines.push("tags:");
  yamlLines.push(`  - ${params.domain}`);
  if (params.type === "decision") yamlLines.push("  - decision");
  yamlLines.push(`source_ref: "${params.sourceRef.replace(/"/g, '\\"')}"`);
  if (params.source && params.source.trim()) {
    yamlLines.push(`source: "${params.source.trim().replace(/"/g, '\\"')}"`);
  }
  if (params.sourceDate && params.sourceDate.trim()) {
    yamlLines.push(`source_date: "${params.sourceDate.trim()}"`);
  }
  if (params.verifiedAt && params.verifiedAt.trim()) {
    yamlLines.push(`verified_at: "${params.verifiedAt.trim()}"`);
  }
  yamlLines.push(`summary: "${summaryLine.replace(/"/g, '\\"')}"`);
  yamlLines.push(`updated: "${today}"`);
  yamlLines.push("---");

  let relatedBlock = "";
  if (params.related.length) {
    const rows = params.related.map(
      (r) => `- [[${r.pathNoExt}|${r.title}]] — 关联实体：${r.reasons.map((x) => `\`${x}\``).join("、")}`
    );
    relatedBlock = `\n\n${RELATED_START}\n## 关联沉淀\n\n${rows.join("\n")}\n${RELATED_END}`;
  }
  return `${yamlLines.join("\n")}\n\n${cleanBody}${relatedBlock}\n`;
}

export function formatToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getISOWeekString(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export async function syncBidirectionalRelated(
  app: App,
  newPathNoExt: string,
  newTitle: string,
  targets: Array<{ pathNoExt: string; title: string; reasons: string[] }>
): Promise<number> {
  let updatedCount = 0;
  const newLink = `[[${newPathNoExt}]]`;
  for (const t of targets) {
    const targetFile = app.vault.getAbstractFileByPath(`${t.pathNoExt}.md`);
    if (!(targetFile instanceof TFile)) continue;
    try {
      await app.fileManager.processFrontMatter(targetFile, (fm) => {
        const existing: string[] = Array.isArray(fm.related) ? fm.related.map(String) : [];
        if (!existing.includes(newLink)) {
          fm.related = [...existing, newLink];
        }
      });
      const bullet = `- [[${newPathNoExt}|${newTitle}]] — 关联实体：${t.reasons.map((x) => `\`${x}\``).join("、")}`;
      await app.vault.process(targetFile, (data) => {
        const startIdx = data.indexOf(RELATED_START);
        const endIdx = data.indexOf(RELATED_END);
        if (startIdx !== -1 && endIdx > startIdx) {
          const block = data.slice(startIdx, endIdx);
          if (block.includes(`[[${newPathNoExt}`)) return data;
          const before = data.slice(0, endIdx).trimEnd();
          const after = data.slice(endIdx);
          return `${before}\n${bullet}\n${after}`;
        }
        return `${data.trimEnd()}\n\n${RELATED_START}\n## 关联沉淀\n\n${bullet}\n${RELATED_END}\n`;
      });
      updatedCount += 1;
    } catch {
      // 单个目标写回失败不阻断整体入库
    }
  }
  return updatedCount;
}

export async function ensureFolder(app: App, folderPath: string): Promise<void> {
  const parts = folderPath.split("/").filter(Boolean);
  let acc = "";
  for (const part of parts) {
    acc = acc ? `${acc}/${part}` : part;
    if (!app.vault.getAbstractFileByPath(acc)) {
      await app.vault.createFolder(acc);
    }
  }
}
