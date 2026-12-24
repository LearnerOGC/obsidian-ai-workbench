var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => WorkbenchHomePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian8 = require("obsidian");

// src/types.ts
var DEFAULT_CONFIG = {
  version: "3.6",
  userName: "Developer",
  greetingLocale: "en",
  showDateBadge: true,
  pinWorkbenchTab: true,
  quickActions: {
    dailyFolder: "80-Journal/Daily",
    dailyFormat: "YYYY/YYYY-MM-DD",
    dailyTemplate: "70-Templates/T-\u6BCF\u65E5\u65E5\u8BB0.md",
    dailyLogHeading: "\u5DE5\u4F5C\u6D41\u6C34",
    projectTemplate: "70-Templates/T-\u5728\u63A8\u4E13\u9898\u4E3B\u9875.md",
    inboxFolder: "10-Inbox",
    ingestRulesPath: "00-Meta/ingest-rules.json",
    healthReportPath: "00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md",
    memoryIndexPath: "50-Agent-Context/\u4E0A\u4E0B\u6587\u7D22\u5F15.md",
    agentHandbookPath: "00-Meta/Agent\u534F\u4F5C\u4E0E\u68C0\u7D22\u9A8C\u6536\u624B\u518C.md",
    crossPitfallBase: "00-Meta/Bases/\u8DE8\u7EBF\u6392\u969C\u4E0E\u8E29\u5751\u603B\u8868.base",
    promotionBase: "00-Meta/Bases/\u664B\u5347\u4E0E\u4FDD\u9C9C\u603B\u89C8.base"
  },
  projects: {
    folder: "20-Projects",
    archiveFolder: "90-Archive/Projects",
    limit: 4,
    statusFilter: ["active"],
    staleDaysThreshold: 14,
    defaultCoversByDomain: {
      "\u5DE5\u7A0B\u67B6\u6784": ["00-Meta/Assets/covers/cover-domain-1.jpg"],
      "\u4EA7\u54C1\u4E0E\u9879\u76EE": ["00-Meta/Assets/covers/cover-domain-2.jpg"],
      "AI\u4E0E\u6548\u80FD": ["00-Meta/Assets/covers/cover-domain-3.jpg"],
      "\u7CFB\u7EDF": ["00-Meta/Assets/covers/cover-system.jpg"]
    },
    viewAllTarget: "00-Meta/Bases/\u5728\u63A8\u4E13\u9898\u603B\u89C8.base"
  },
  todos: {
    projectFolder: "20-Projects",
    projectSectionHeading: "\u672C\u5468\u5F85\u529E",
    weeklyFolder: "80-Journal/Weekly",
    weeklySectionHeading: "\u672C\u5468\u6742\u9879\u5F85\u529E",
    weeklyTemplate: "70-Templates/T-\u6BCF\u5468\u5468\u8BB0.md",
    allowInlineCreate: true,
    uncompletedFirst: true,
    visibleLimit: 6
  },
  recentEdits: {
    limit: 5,
    excludes: ["50-Agent-Context/", "00-Meta/Assets/", "70-Templates/", "60-Runtime/"],
    moreTarget: "00-Meta/Bases/\u5168\u5E93\u7D22\u5F15.base"
  },
  entryGroups: [
    {
      title: "\u5DE5\u7A0B\u67B6\u6784",
      domain: "\u5DE5\u7A0B\u67B6\u6784",
      icon: "globe",
      hubTarget: "30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/\u5DE5\u7A0B\u67B6\u6784\u603B\u89C8.md",
      links: [
        { label: "\u6392\u969C\u4E0E\u8E29\u5751\u8BB0\u5F55", target: "00-Meta/Bases/\u8DE8\u7EBF\u6392\u969C\u4E0E\u8E29\u5751\u603B\u8868.base#\u5DE5\u7A0B\u67B6\u6784\u6392\u969C" },
        { label: "\u67B6\u6784\u4E0E\u53D1\u5E03 SOP", target: "00-Meta/Bases/\u5168\u5E93\u7D22\u5F15.base#\u5DE5\u7A0B\u67B6\u6784SOP" }
      ]
    },
    {
      title: "\u4EA7\u54C1\u4E0E\u9879\u76EE",
      domain: "\u4EA7\u54C1\u4E0E\u9879\u76EE",
      icon: "activity",
      hubTarget: "30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/\u4EA7\u54C1\u4E0E\u9879\u76EE\u603B\u89C8.md",
      links: [
        { label: "\u6392\u969C\u4E0E\u8E29\u5751\u8BB0\u5F55", target: "00-Meta/Bases/\u8DE8\u7EBF\u6392\u969C\u4E0E\u8E29\u5751\u603B\u8868.base#\u4EA7\u54C1\u4E0E\u9879\u76EE\u6392\u969C" },
        { label: "\u9879\u76EE\u89C4\u8303 SOP", target: "00-Meta/Bases/\u5168\u5E93\u7D22\u5F15.base#\u4EA7\u54C1\u4E0E\u9879\u76EESOP" }
      ]
    },
    {
      title: "AI \u4E0E\u6548\u80FD",
      domain: "AI\u4E0E\u6548\u80FD",
      icon: "cpu",
      hubTarget: "30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/AI\u4E0E\u6548\u80FD\u603B\u89C8.md",
      links: [
        { label: "\u6392\u969C\u4E0E\u8E29\u5751\u8BB0\u5F55", target: "00-Meta/Bases/\u8DE8\u7EBF\u6392\u969C\u4E0E\u8E29\u5751\u603B\u8868.base#AI\u4E0E\u6548\u80FD\u6392\u969C" },
        { label: "AI \u5DE5\u4F5C\u6D41 SOP", target: "00-Meta/Bases/\u5168\u5E93\u7D22\u5F15.base#AI\u4E0E\u6548\u80FDSOP" }
      ]
    }
  ],
  shelf: {
    enabled: true,
    collapsed: false,
    title: "\u9AD8\u9891\u901F\u67E5",
    requirePinned: true,
    limit: 6,
    viewAllTarget: "00-Meta/Bases/\u5168\u5E93\u7D22\u5F15.base#\u9AD8\u9891\u901F\u67E5"
  }
};

// src/view.ts
var import_obsidian7 = require("obsidian");

// src/ingest.ts
var import_obsidian = require("obsidian");
var RELATED_START = "<!-- workbench:related:start -->";
var RELATED_END = "<!-- workbench:related:end -->";
var WIN_ILLEGAL_RE = /[<>:"/\\|?*]/g;
async function loadIngestRules(app, rulesPath) {
  const f = app.vault.getAbstractFileByPath(rulesPath);
  if (f instanceof import_obsidian.TFile) {
    const raw = await app.vault.read(f);
    return JSON.parse(raw);
  }
  return {
    version: "3.2",
    validDomains: ["\u5DE5\u7A0B\u67B6\u6784", "\u4EA7\u54C1\u4E0E\u9879\u76EE", "AI\u4E0E\u6548\u80FD", "\u7CFB\u7EDF"],
    validTypes: ["hub", "project", "knowledge", "decision", "troubleshoot", "pitfall", "reference", "daily", "weekly", "inbox", "index"],
    hubByDomain: {
      "\u5DE5\u7A0B\u67B6\u6784": "30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/\u5DE5\u7A0B\u67B6\u6784\u603B\u89C8",
      "\u4EA7\u54C1\u4E0E\u9879\u76EE": "30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/\u4EA7\u54C1\u4E0E\u9879\u76EE\u603B\u89C8",
      "AI\u4E0E\u6548\u80FD": "30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/AI\u4E0E\u6548\u80FD\u603B\u89C8",
      "\u7CFB\u7EDF": "00-Meta/00-\u603B\u5E93\u4F7F\u7528\u8BF4\u660E"
    },
    pathSanitization: [],
    secretBlockPatterns: [],
    routingRules: [],
    typeKeywords: {},
    scoring: { table_or_error: 4, service_or_component: 3, same_project: 2, shared_tag: 2, minScore: 4, maxRelated: 5 },
    entityDictionary: []
  };
}
function sanitizeFilename(name) {
  return name.replace(WIN_ILLEGAL_RE, "-").replace(/\s+/g, " ").trim().replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 80);
}
function sanitizeContent(text, rules) {
  for (const pat of rules.secretBlockPatterns || []) {
    try {
      const cleaned = pat.replace(/^\(\?i\)/, "");
      const flags = pat.startsWith("(?i)") ? "i" : "";
      const re = new RegExp(cleaned, flags);
      if (re.test(text)) {
        return { text, notes: [], blocked: `\u547D\u4E2D\u7591\u4F3C\u660E\u6587\u51ED\u636E\u6A21\u5F0F (${pat})\uFF0C\u5DF2\u963B\u65AD\u5165\u5E93\uFF0C\u8BF7\u5148\u4EBA\u5DE5\u8131\u654F\uFF01` };
      }
    } catch {
    }
  }
  let out = text;
  const notes = [];
  for (const item of rules.pathSanitization || []) {
    try {
      const re = new RegExp(item.pattern, "g");
      let count = 0;
      out = out.replace(re, () => {
        count += 1;
        return item.replacement;
      });
      if (count > 0) notes.push(`\u5DF2\u8131\u654F ${count} \u5904 \u2192 ${item.replacement}`);
    } catch {
    }
  }
  return { text: out, notes };
}
function stripFrontmatterBlock(raw) {
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) return raw;
  const lines = raw.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      return lines.slice(i + 1).join("\n").replace(/^\n+/, "");
    }
  }
  return raw;
}
function extractEntities(text, rules) {
  const found = [];
  const low = text.toLowerCase();
  for (const ent of rules.entityDictionary || []) {
    const cands = [ent.name, ...ent.aliases || []];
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
function inferClassification(nameOrPath, text, rules) {
  const hay = `${nameOrPath} ${text.slice(0, 1500)}`.toLowerCase();
  let domain = (rules.validDomains || []).find((d) => d !== "\u7CFB\u7EDF") || "\u5DE5\u7A0B\u67B6\u6784";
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
function computeRelatedCandidates(app, rules, selfPathNoExt, entities, projectLink) {
  const catMap = /* @__PURE__ */ new Map();
  for (const e of rules.entityDictionary || []) catMap.set(e.name, e.category);
  const sc = rules.scoring || { table_or_error: 4, service_or_component: 3, same_project: 2, shared_tag: 2, minScore: 4, maxRelated: 5 };
  const entSet = new Set(entities);
  const candidates = [];
  for (const f of app.vault.getMarkdownFiles()) {
    if (!f.path.startsWith("30-Knowledge/") && !f.path.startsWith("40-Reference/") && !f.path.startsWith("00-Meta/")) {
      continue;
    }
    if (f.name === "README.md" || f.path.includes("00-\u573A\u666F\u67A2\u7EBD") || f.path.startsWith("00-Meta/Assets/") || f.path.startsWith("00-Meta/Bases/") || f.path === "00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md") {
      continue;
    }
    const noExt = f.path.replace(/\.md$/i, "");
    if (noExt === selfPathNoExt) continue;
    const fm = app.metadataCache.getFileCache(f)?.frontmatter;
    if (!fm || !["knowledge", "decision", "troubleshoot", "pitfall", "reference"].includes(String(fm.type || ""))) continue;
    const docEnts = Array.isArray(fm.entities) ? fm.entities.map(String) : [];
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
        reasons: sharedEnts.length ? sharedEnts : ["\u540C\u4E13\u9898\u5173\u8054"],
        checked: true
      });
    }
  }
  candidates.sort((a, b) => b.score - a.score || a.pathNoExt.localeCompare(b.pathNoExt));
  return candidates.slice(0, sc.maxRelated);
}
function buildStandardMarkdown(params) {
  const today = formatToday();
  const cleanBody = stripFrontmatterBlock(params.body).replace(new RegExp(`${RELATED_START}[\\s\\S]*?${RELATED_END}`, "g"), "").trim();
  const summaryLine = cleanBody.split(/\r?\n/).map((l) => l.trim()).find((l) => l && !/^(#|>|\||-|\*|<!--|---)/.test(l))?.slice(0, 90) || `${params.title} \u6C89\u6DC0\u6587\u6863\u3002`;
  const yamlLines = [
    "---",
    `type: ${params.type}`,
    `status: active`,
    `domain: ${params.domain}`,
    `up: "[[${params.upPathNoExt}]]"`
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
      (r) => `- [[${r.pathNoExt}|${r.title}]] \u2014 \u5173\u8054\u5B9E\u4F53\uFF1A${r.reasons.map((x) => `\`${x}\``).join("\u3001")}`
    );
    relatedBlock = `

${RELATED_START}
## \u5173\u8054\u6C89\u6DC0

${rows.join("\n")}
${RELATED_END}`;
  }
  return `${yamlLines.join("\n")}

${cleanBody}${relatedBlock}
`;
}
function formatToday() {
  const d = /* @__PURE__ */ new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function getISOWeekString(date = /* @__PURE__ */ new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 864e5 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}
async function syncBidirectionalRelated(app, newPathNoExt, newTitle, targets) {
  let updatedCount = 0;
  const newLink = `[[${newPathNoExt}]]`;
  for (const t of targets) {
    const targetFile = app.vault.getAbstractFileByPath(`${t.pathNoExt}.md`);
    if (!(targetFile instanceof import_obsidian.TFile)) continue;
    try {
      await app.fileManager.processFrontMatter(targetFile, (fm) => {
        const existing = Array.isArray(fm.related) ? fm.related.map(String) : [];
        if (!existing.includes(newLink)) {
          fm.related = [...existing, newLink];
        }
      });
      const bullet = `- [[${newPathNoExt}|${newTitle}]] \u2014 \u5173\u8054\u5B9E\u4F53\uFF1A${t.reasons.map((x) => `\`${x}\``).join("\u3001")}`;
      await app.vault.process(targetFile, (data) => {
        const startIdx = data.indexOf(RELATED_START);
        const endIdx = data.indexOf(RELATED_END);
        if (startIdx !== -1 && endIdx > startIdx) {
          const block = data.slice(startIdx, endIdx);
          if (block.includes(`[[${newPathNoExt}`)) return data;
          const before = data.slice(0, endIdx).trimEnd();
          const after = data.slice(endIdx);
          return `${before}
${bullet}
${after}`;
        }
        return `${data.trimEnd()}

${RELATED_START}
## \u5173\u8054\u6C89\u6DC0

${bullet}
${RELATED_END}
`;
      });
      updatedCount += 1;
    } catch {
    }
  }
  return updatedCount;
}
async function ensureFolder(app, folderPath) {
  const parts = folderPath.split("/").filter(Boolean);
  let acc = "";
  for (const part of parts) {
    acc = acc ? `${acc}/${part}` : part;
    if (!app.vault.getAbstractFileByPath(acc)) {
      await app.vault.createFolder(acc);
    }
  }
}

// src/freshness.ts
var REVIEW_CYCLE_DAYS = {
  project: 14,
  knowledge: 60,
  reference: 60,
  troubleshoot: 180,
  pitfall: 180,
  decision: null,
  hub: 90,
  index: 90
};
var INBOX_STALE_DAYS = 7;
var DOMAIN_TONE_CYCLE = ["blue", "teal", "purple"];
var DOMAIN_ICON_CYCLE = ["globe", "activity", "cpu"];
var DOMAIN_TONE = {
  "\u5DE5\u7A0B\u67B6\u6784": "blue",
  "\u4EA7\u54C1\u4E0E\u9879\u76EE": "teal",
  "AI\u4E0E\u6548\u80FD": "purple",
  "\u7CFB\u7EDF": "slate"
};
var DOMAIN_ICON = {
  "\u5DE5\u7A0B\u67B6\u6784": "globe",
  "\u4EA7\u54C1\u4E0E\u9879\u76EE": "activity",
  "AI\u4E0E\u6548\u80FD": "cpu",
  "\u7CFB\u7EDF": "layers"
};
function getConfiguredDomains(config) {
  const fromGroups = (config?.entryGroups || []).map((g) => String(g.domain || "").trim()).filter((d) => d && d !== "\u7CFB\u7EDF");
  if (fromGroups.length > 0) return Array.from(new Set(fromGroups));
  return ["\u5DE5\u7A0B\u67B6\u6784", "\u4EA7\u54C1\u4E0E\u9879\u76EE", "AI\u4E0E\u6548\u80FD"];
}
function getPrimaryDomain(config) {
  return getConfiguredDomains(config)[0] || "\u5DE5\u7A0B\u67B6\u6784";
}
function getDomainTone(domain, config) {
  if (!domain || domain === "\u7CFB\u7EDF") return "slate";
  const domains = getConfiguredDomains(config);
  const idx = domains.indexOf(domain);
  if (idx >= 0) return DOMAIN_TONE_CYCLE[idx % DOMAIN_TONE_CYCLE.length];
  return DOMAIN_TONE[domain] || "slate";
}
function getDomainIcon(domain, config) {
  if (!domain || domain === "\u7CFB\u7EDF") return "layers";
  const grp = (config?.entryGroups || []).find((g) => g.domain === domain);
  if (grp?.icon) return grp.icon;
  const domains = getConfiguredDomains(config);
  const idx = domains.indexOf(domain);
  if (idx >= 0) return DOMAIN_ICON_CYCLE[idx % DOMAIN_ICON_CYCLE.length];
  return DOMAIN_ICON[domain] || "globe";
}
function getFallbackCoverPool(config, preferredDomain) {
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
var TYPE_LABEL = {
  project: "\u4E13\u9898",
  knowledge: "\u67B6\u6784",
  reference: "SOP",
  troubleshoot: "\u6392\u969C",
  pitfall: "\u8E29\u5751",
  decision: "\u51B3\u7B56",
  hub: "\u603B\u89C8",
  index: "\u7D22\u5F15",
  inbox: "\u8349\u7A3F",
  daily: "\u65E5\u8BB0",
  weekly: "\u5468\u8BB0"
};
var EDITABLE_DOC_TYPES = [
  { value: "knowledge", label: "\u67B6\u6784" },
  { value: "troubleshoot", label: "\u6392\u969C" },
  { value: "pitfall", label: "\u8E29\u5751" },
  { value: "decision", label: "\u51B3\u7B56" },
  { value: "reference", label: "SOP" },
  { value: "project", label: "\u4E13\u9898" },
  { value: "hub", label: "\u603B\u89C8" }
];
function getTypePillModifier(type) {
  if (type === "troubleshoot" || type === "pitfall") return "is-trouble";
  if (type === "decision") return "is-decision";
  if (type === "project") return "is-project";
  if (type === "reference") return "is-sop";
  if (type === "inbox") return "is-draft";
  return "";
}
function cleanWikiLinkLabel(raw) {
  if (!raw) return "";
  const s = String(raw).trim();
  const stripped = s.replace(/^\[\[/, "").replace(/\]\]$/, "");
  const aliasParts = stripped.split("|");
  const target = (aliasParts.length > 1 ? aliasParts[1] : aliasParts[0]).trim();
  const segments = target.split("/");
  return (segments[segments.length - 1] || "").replace(/\.md$/i, "").trim();
}
function calcDaysAgo(dateStr) {
  if (!dateStr) return null;
  const normalized = dateStr.trim().replace(/\//g, "-").slice(0, 10);
  const parsed = Date.parse(normalized);
  if (Number.isNaN(parsed)) return null;
  return Math.max(0, Math.floor((Date.now() - parsed) / 864e5));
}
function extractAnchor(fm, file) {
  const proj = cleanWikiLinkLabel(fm.project);
  if (proj) return { anchor: proj, anchorType: "project" };
  const topic = String(fm.topic || "").trim();
  if (topic) return { anchor: topic, anchorType: "topic" };
  if (fm.type === "project") {
    return { anchor: file.basename, anchorType: "project" };
  }
  const parts = file.path.split("/");
  if (parts.length >= 3) {
    const folder = parts[parts.length - 2];
    if (folder && folder !== "30-Knowledge" && folder !== "40-Reference") {
      return { anchor: folder, anchorType: "folder" };
    }
  }
  return { anchor: String(fm.domain || "\u672A\u5F52\u7C7B"), anchorType: "folder" };
}
function isGovernedDocFile(file, config) {
  if (file.extension !== "md") return false;
  if (file.name === "README.md") return false;
  if (file.path === "00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md") return false;
  if (file.path.startsWith("50-Agent-Context/") || file.path.startsWith("60-Runtime/") || file.path.startsWith("70-Templates/") || file.path.startsWith("80-Journal/") || file.path.startsWith("90-Archive/") || file.path.startsWith("00-Meta/Assets/") || file.path.startsWith("00-Meta/Bases/") || file.path.includes("00-\u573A\u666F\u67A2\u7EBD/")) {
    return false;
  }
  const excludes = config.recentEdits.excludes || [];
  if (excludes.some((ex) => file.path.startsWith(ex))) return false;
  return file.path.startsWith(`${config.quickActions.inboxFolder}/`) || file.path.startsWith("20-Projects/") || file.path.startsWith("30-Knowledge/") || file.path.startsWith("40-Reference/");
}
function evaluateDocMeta(app, file, config) {
  const fm = app.metadataCache.getFileCache(file)?.frontmatter || {};
  const inboxPrefix = `${config.quickActions.inboxFolder}/`;
  const isInbox = file.path.startsWith(inboxPrefix);
  const zone = isInbox ? "inbox" : "formal";
  const domain = String(fm.domain || (isInbox ? "\u7CFB\u7EDF" : inferDomainFromPath(file.path, config)));
  const tone = getDomainTone(domain, config);
  const type = String(fm.type || (isInbox ? "inbox" : "knowledge"));
  const status = String(fm.status || (isInbox ? "draft" : "active"));
  const { anchor, anchorType } = extractAnchor(fm, file);
  const tags = Array.isArray(fm.tags) ? fm.tags.map((x) => String(x).trim()).filter(Boolean) : typeof fm.tags === "string" && fm.tags.trim() ? [fm.tags.trim()] : [];
  const entities = Array.isArray(fm.entities) ? fm.entities.map((x) => String(x).trim()).filter(Boolean) : [];
  const verifiedAt = String(fm.verified_at || "").trim().slice(0, 10);
  const updated = String(fm.updated || formatDateFromMs(file.stat.mtime)).trim().slice(0, 10);
  const created = String(fm.created || formatDateFromMs(file.stat.ctime)).trim().slice(0, 10);
  const supersededBy = cleanWikiLinkLabel(fm.superseded_by);
  const refDate = verifiedAt || updated;
  const ageDays = calcDaysAgo(refDate) ?? Math.max(0, Math.floor((Date.now() - file.stat.mtime) / 864e5));
  let overdue = false;
  let severity = "ok";
  let reason = "\u65B0\u9C9C";
  if (status === "superseded" || status === "archived") {
    overdue = false;
    severity = "muted";
    reason = status === "superseded" ? "\u5DF2\u66FF\u4EE3" : "\u5DF2\u5F52\u6863";
  } else if (isInbox) {
    overdue = true;
    if (ageDays >= INBOX_STALE_DAYS) {
      severity = "urgent";
      reason = `Inbox \xB7 \u6EDE\u7559${ageDays}\u5929`;
    } else {
      severity = "warn";
      reason = ageDays === 0 ? "Inbox \xB7 \u4ECA\u65E5\u5F85\u8F6C\u6B63" : `Inbox \xB7 ${ageDays}\u5929`;
    }
  } else {
    const cycle = type in REVIEW_CYCLE_DAYS ? REVIEW_CYCLE_DAYS[type] : 60;
    if (cycle === null) {
      overdue = false;
      severity = "ok";
      reason = "\u51B3\u7B56 \xB7 \u6C38\u4E0D\u8FC7\u671F";
    } else if (!verifiedAt && ageDays >= cycle) {
      overdue = true;
      severity = ageDays >= cycle * 1.5 ? "urgent" : "warn";
      reason = `\u7F3A\u6838\u9A8C \xB7 ${ageDays}\u5929`;
    } else if (ageDays >= cycle) {
      overdue = true;
      const overBy = ageDays - cycle;
      severity = ageDays >= cycle * 2 ? "urgent" : "warn";
      reason = `\u8D85\u671F ${overBy}\u5929`;
    } else {
      overdue = false;
      severity = "ok";
      reason = ageDays === 0 ? "\u4ECA\u65E5\u5DF2\u6838\u9A8C" : "\u65B0\u9C9C";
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
    supersededBy
  };
}
function collectAllGovernedDocs(app, allMdFiles, config) {
  return allMdFiles.filter((f) => isGovernedDocFile(f, config)).map((f) => evaluateDocMeta(app, f, config));
}
function collectVaultTagVocabulary(docs) {
  const counts = /* @__PURE__ */ new Map();
  for (const d of docs) {
    for (const t of d.tags) {
      if (!t || t === "daily" || t === "weekly") continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
  }
  return Array.from(counts.entries()).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
async function verifyDocFreshness(app, file) {
  const today = formatToday();
  await app.fileManager.processFrontMatter(file, (fm) => {
    fm.verified_at = today;
    fm.updated = today;
  });
}
async function supersedeDocFile(app, file, replacement) {
  const today = formatToday();
  const repNoExt = replacement.path.replace(/\.md$/i, "");
  await app.fileManager.processFrontMatter(file, (fm) => {
    fm.status = "superseded";
    fm.superseded_by = `[[${repNoExt}]]`;
    fm.updated = today;
  });
}
async function updateDocMetadataInline(app, file, patch) {
  const today = formatToday();
  await app.fileManager.processFrontMatter(file, (fm) => {
    if (patch.type !== void 0) fm.type = patch.type;
    if (patch.tags !== void 0) fm.tags = patch.tags;
    fm.updated = today;
  });
}
function inferDomainFromPath(path, config) {
  for (const d of getConfiguredDomains(config)) {
    if (path.includes(d)) return d;
  }
  return "\u7CFB\u7EDF";
}
function formatDateFromMs(ms) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// src/modals.ts
var import_obsidian2 = require("obsidian");

// src/icons.ts
var SVG_NS = "http://www.w3.org/2000/svg";
var ICON_PATHS = {
  calendar: [
    ["rect", { x: "3", y: "4", width: "18", height: "18", rx: "2.5" }],
    ["line", { x1: "16", y1: "2", x2: "16", y2: "6" }],
    ["line", { x1: "8", y1: "2", x2: "8", y2: "6" }],
    ["line", { x1: "3", y1: "10", x2: "21", y2: "10" }]
  ],
  plus: [
    ["line", { x1: "12", y1: "5", x2: "12", y2: "19" }],
    ["line", { x1: "5", y1: "12", x2: "19", y2: "12" }]
  ],
  inbox: [
    ["polyline", { points: "22 12 16 12 14 15 10 15 8 12 2 12" }],
    ["path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }]
  ],
  sliders: [
    ["line", { x1: "4", y1: "21", x2: "4", y2: "14" }],
    ["line", { x1: "4", y1: "10", x2: "4", y2: "3" }],
    ["line", { x1: "12", y1: "21", x2: "12", y2: "12" }],
    ["line", { x1: "12", y1: "8", x2: "12", y2: "3" }],
    ["line", { x1: "20", y1: "21", x2: "20", y2: "16" }],
    ["line", { x1: "20", y1: "12", x2: "20", y2: "3" }],
    ["line", { x1: "2", y1: "14", x2: "6", y2: "14" }],
    ["line", { x1: "10", y1: "8", x2: "14", y2: "8" }],
    ["line", { x1: "18", y1: "16", x2: "22", y2: "16" }]
  ],
  globe: [
    ["circle", { cx: "12", cy: "12", r: "9.5" }],
    ["line", { x1: "2.5", y1: "12", x2: "21.5", y2: "12" }],
    ["path", { d: "M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19" }]
  ],
  activity: [
    ["polyline", { points: "22 12 18 12 15 21 9 3 6 12 2 12" }]
  ],
  cpu: [
    ["rect", { x: "5", y: "5", width: "14", height: "14", rx: "2.5" }],
    ["rect", { x: "9", y: "9", width: "6", height: "6", rx: "1" }],
    ["line", { x1: "9", y1: "2", x2: "9", y2: "5" }],
    ["line", { x1: "15", y1: "2", x2: "15", y2: "5" }],
    ["line", { x1: "9", y1: "19", x2: "9", y2: "22" }],
    ["line", { x1: "15", y1: "19", x2: "15", y2: "22" }],
    ["line", { x1: "2", y1: "9", x2: "5", y2: "9" }],
    ["line", { x1: "2", y1: "15", x2: "5", y2: "15" }],
    ["line", { x1: "19", y1: "9", x2: "22", y2: "9" }],
    ["line", { x1: "19", y1: "15", x2: "22", y2: "15" }]
  ],
  compass: [
    ["circle", { cx: "12", cy: "12", r: "9.5" }],
    ["polygon", { points: "16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" }]
  ],
  layers: [
    ["polygon", { points: "12 2 2 7 12 12 22 7 12 2" }],
    ["polyline", { points: "2 17 12 22 22 17" }],
    ["polyline", { points: "2 12 12 17 22 12" }]
  ],
  "check-circle": [
    ["path", { d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" }],
    ["polyline", { points: "22 4 12 14.01 9 11.01" }]
  ],
  clock: [
    ["circle", { cx: "12", cy: "12", r: "9.5" }],
    ["polyline", { points: "12 7 12 12 15.5 14" }]
  ],
  bookmark: [
    ["path", { d: "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" }]
  ],
  search: [
    ["circle", { cx: "11", cy: "11", r: "7.5" }],
    ["line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" }]
  ],
  shuffle: [
    ["polyline", { points: "16 3 21 3 21 8" }],
    ["line", { x1: "4", y1: "20", x2: "21", y2: "3" }],
    ["polyline", { points: "21 16 21 21 16 21" }],
    ["line", { x1: "15", y1: "15", x2: "21", y2: "21" }],
    ["line", { x1: "4", y1: "4", x2: "9", y2: "9" }]
  ],
  "bar-chart": [
    ["line", { x1: "18", y1: "20", x2: "18", y2: "10" }],
    ["line", { x1: "12", y1: "20", x2: "12", y2: "4" }],
    ["line", { x1: "6", y1: "20", x2: "6", y2: "14" }]
  ],
  shield: [
    ["path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }],
    ["polyline", { points: "9 12 11 14 15 10" }]
  ],
  database: [
    ["ellipse", { cx: "12", cy: "5", rx: "8.5", ry: "3" }],
    ["path", { d: "M20.5 12c0 1.66-3.8 3-8.5 3s-8.5-1.34-8.5-3" }],
    ["path", { d: "M3.5 5v14c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3V5" }]
  ],
  star: [
    ["polygon", { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" }]
  ],
  link: [
    ["path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }],
    ["path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" }]
  ],
  "book-open": [
    ["path", { d: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" }],
    ["path", { d: "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" }]
  ],
  "file-text": [
    ["path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }],
    ["polyline", { points: "14 2 14 8 20 8" }],
    ["line", { x1: "16", y1: "13", x2: "8", y2: "13" }],
    ["line", { x1: "16", y1: "17", x2: "8", y2: "17" }]
  ],
  edit: [
    ["path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }],
    ["path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" }]
  ],
  "rotate-cw": [
    ["polyline", { points: "23 4 23 10 17 10" }],
    ["path", { d: "M20.49 15a9 9 0 1 1-2.12-9.36L23 10" }]
  ],
  zap: [
    ["polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }]
  ],
  x: [
    ["line", { x1: "18", y1: "6", x2: "6", y2: "18" }],
    ["line", { x1: "6", y1: "6", x2: "18", y2: "18" }]
  ],
  "chevron-right": [
    ["polyline", { points: "9 18 15 12 9 6" }]
  ],
  "chevron-down": [
    ["polyline", { points: "6 9 12 15 18 9" }]
  ],
  "chevron-up": [
    ["polyline", { points: "18 15 12 9 6 15" }]
  ],
  trash: [
    ["polyline", { points: "3 6 5 6 21 6" }],
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
  ],
  folder: [
    ["path", { d: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" }]
  ],
  flame: [
    ["path", { d: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" }]
  ],
  "arrow-left": [
    ["line", { x1: "19", y1: "12", x2: "5", y2: "12" }],
    ["polyline", { points: "12 19 5 12 12 5" }]
  ],
  "external-link": [
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }],
    ["polyline", { points: "15 3 21 3 21 9" }],
    ["line", { x1: "10", y1: "14", x2: "21", y2: "3" }]
  ],
  upload: [
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
    ["polyline", { points: "17 8 12 3 7 8" }],
    ["line", { x1: "12", y1: "3", x2: "12", y2: "15" }]
  ],
  check: [
    ["polyline", { points: "20 6 9 17 4 12" }]
  ],
  tag: [
    ["path", { d: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" }],
    ["line", { x1: "7", y1: "7", x2: "7.01", y2: "7" }]
  ]
};
function appendWbIcon(parent, name, cls = "wb-svg-icon") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.6");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", cls);
  const defs = ICON_PATHS[name] || ICON_PATHS.folder;
  for (const [tag, attrs] of defs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    svg.appendChild(el);
  }
  parent.appendChild(svg);
  return svg;
}

// src/modals.ts
var NewNoteModal = class extends import_obsidian2.Modal {
  constructor(app, config, onCreated, defaultDomain = "", defaultProject = "") {
    super(app);
    this.config = config;
    this.onCreated = onCreated;
    this.defaultDomain = defaultDomain || getPrimaryDomain(config);
    this.defaultProject = defaultProject;
  }
  async onOpen() {
    const rules = await loadIngestRules(this.app, this.config.quickActions.ingestRulesPath);
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "\u65B0\u5EFA\u6807\u51C6\u5316\u7B14\u8BB0", cls: "wb-modal-title" });
    const titleInput = this.addInput(contentEl, "\u7B14\u8BB0\u6807\u9898", "\u4F8B\u5982\uFF1ARedis \u8FDE\u63A5\u6C60\u8017\u5C3D\u6392\u67E5\u590D\u76D8");
    const grid = contentEl.createDiv({ cls: "wb-form-grid-2" });
    const domainSel = this.addSelect(grid, "\u5E38\u9A7B\u573A\u666F\u57DF\uFF08domain\uFF09", getConfiguredDomains(this.config).map((d) => [d, d]), this.defaultDomain);
    const typeSel = this.addSelect(grid, "\u4F53\u88C1\u6A21\u677F\uFF08type\uFF09", [
      ["knowledge", "\u67B6\u6784\u4E0E\u529F\u80FD\u68B3\u7406 (knowledge)"],
      ["decision", "\u67B6\u6784/\u65B9\u6848\u51B3\u7B56\u8BB0\u5F55 (decision)"],
      ["troubleshoot", "\u95EE\u9898\u6392\u67E5\u590D\u76D8 (troubleshoot)"],
      ["pitfall", "\u8E29\u5751\u901F\u67E5\u5361 (pitfall)"],
      ["reference", "\u53C2\u8003\u89C4\u8303\u4E0E SOP (reference)"]
    ], "knowledge");
    const upInput = this.addInput(contentEl, "\u7EB5\u5411\u4E3B\u5E72\uFF08up \xB7 \u81EA\u52A8\u8054\u52A8\uFF09", "");
    upInput.readOnly = true;
    const syncUp = () => {
      upInput.value = `[[30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/${domainSel.value}\u603B\u89C8]]`;
    };
    syncUp();
    domainSel.addEventListener("change", syncUp);
    const activeProjects = this.getActiveProjects();
    const projSel = this.addSelect(contentEl, "\u5173\u8054\u5728\u63A8\u4E13\u9898\uFF08project \xB7 \u53EF\u9009\uFF09", [
      ["", "\uFF08\u4E0D\u6302\u5177\u4F53\u4E13\u9898\uFF0C\u4EC5\u6302\u573A\u666F\u4E3B\u5E72\uFF09"],
      ...activeProjects.map((p) => [`[[20-Projects/${p.basename}]]`, p.basename])
    ], this.defaultProject);
    const sourceInput = this.addInput(contentEl, "\u539F\u59CB\u4FE1\u6E90 / \u4F9D\u636E\uFF08source \xB7 \u9009\u586B\uFF0C\u51B3\u7B56\u4E0E\u6392\u969C\u5EFA\u8BAE\u7559\u75D5\uFF09", "\u4F8B\u5982\uFF1APR #128 / \u8BC4\u5BA1\u7EAA\u8981 / \u7EBF\u4E0A\u65E5\u5FD7 / \u539F\u6587\u94FE\u63A5");
    const entitiesInput = this.addInput(contentEl, "\u6838\u5FC3\u5DE5\u7A0B\u5B9E\u4F53\uFF08\u9017\u53F7\u5206\u9694\uFF0C\u81EA\u52A8\u7ED3\u5408\u6807\u9898\u8BC6\u522B\u5E76\u53CC\u5411\u7EC7\u7F51\uFF09", "\u5982\uFF1ARedis, Kafka, PostgreSQL, Docker");
    const relPreviewRow = contentEl.createDiv({ cls: "wb-form-row" });
    const relPreviewLabel = relPreviewRow.createEl("label", { text: "\u81EA\u52A8\u6A2A\u5411\u53CC\u5411\u7EC7\u7F51\u5019\u9009\uFF08\u5B9E\u65F6\u8BA1\u7B97\uFF09" });
    const relPreviewHost = relPreviewRow.createDiv({ cls: "wb-rel-list" });
    let checkboxes = [];
    const collectMergedEntities = () => {
      const manual = entitiesInput.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
      const auto = extractEntities(`${titleInput.value}
${entitiesInput.value}`, rules);
      return Array.from(/* @__PURE__ */ new Set([...manual, ...auto]));
    };
    const refreshCandidates = () => {
      relPreviewHost.empty();
      checkboxes = [];
      const ents = collectMergedEntities();
      relPreviewLabel.setText(`\u81EA\u52A8\u6A2A\u5411\u53CC\u5411\u7EC7\u7F51\u5019\u9009\uFF08\u547D\u4E2D\u5B9E\u4F53\uFF1A${ents.join(", ") || "\u65E0"}\uFF09`);
      const cands = computeRelatedCandidates(this.app, rules, "", ents, projSel.value);
      if (!cands.length) {
        relPreviewHost.createDiv({ text: "\u8F93\u5165\u6807\u9898/\u5B9E\u4F53\u6216\u9009\u62E9\u4E13\u9898\u540E\u5C06\u81EA\u52A8\u5339\u914D\u9AD8\u7F6E\u4FE1\u5EA6\u5173\u8054\u6587\u6863", cls: "wb-muted-hint" });
        return;
      }
      for (const c of cands) {
        const lbl = relPreviewHost.createEl("label", { cls: "wb-rel-item" });
        const cb = lbl.createEl("input", { type: "checkbox" });
        cb.checked = true;
        lbl.createSpan({ text: `${c.title}\uFF08${c.reasons.join("\u3001")}\uFF0C\u5F97\u5206 ${c.score}\uFF09` });
        checkboxes.push({ cb, cand: c });
      }
    };
    refreshCandidates();
    titleInput.addEventListener("input", refreshCandidates);
    entitiesInput.addEventListener("input", refreshCandidates);
    projSel.addEventListener("change", refreshCandidates);
    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const cancelBtn = foot.createEl("button", { text: "\u53D6\u6D88", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const okBtn = foot.createEl("button", { text: "\u521B\u5EFA\u5E76\u53CC\u5411\u7EC7\u7F51", cls: "wb-btn wb-btn-primary" });
    okBtn.onclick = async () => {
      const rawTitle = titleInput.value.trim();
      if (!rawTitle) {
        new import_obsidian2.Notice("\u8BF7\u5148\u8F93\u5165\u7B14\u8BB0\u6807\u9898");
        return;
      }
      const title = sanitizeFilename(rawTitle);
      const domain = domainSel.value;
      const type = typeSel.value;
      const rootDir = type === "reference" ? "40-Reference" : "30-Knowledge";
      const folder = `${rootDir}/${domain}`;
      await ensureFolder(this.app, folder);
      const targetPath = `${folder}/${title}.md`;
      if (this.app.vault.getAbstractFileByPath(targetPath)) {
        new import_obsidian2.Notice(`\u6587\u4EF6\u5DF2\u5B58\u5728\uFF1A${targetPath}`);
        return;
      }
      const entities = collectMergedEntities();
      const chosenRelated = checkboxes.filter((x) => x.cb.checked).map((x) => ({ pathNoExt: x.cand.pathNoExt, title: x.cand.title, reasons: x.cand.reasons }));
      const upNoExt = `30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/${domain}\u603B\u89C8`;
      const today = formatToday();
      const sourceText = sourceInput.value.trim();
      const bodyTemplate = type === "decision" ? `# ${title}

## 1. \u5F53\u524D\u552F\u4E00\u751F\u6548\u7ED3\u8BBA

- 

## 2. \u62CD\u677F\u539F\u56E0\u4E0E\u9002\u7528\u524D\u63D0

- **\u539F\u56E0**\uFF1A
- **\u9002\u7528\u8303\u56F4 / \u7248\u672C / \u73AF\u5883**\uFF1A

## 3. \u539F\u59CB\u51FA\u5904\u4E0E\u539F\u8BDD

- **\u539F\u59CB\u4FE1\u6E90**\uFF1A${sourceText || "\uFF08\u8865\u5145 PR / Commit / \u8BC4\u5BA1\u7EAA\u8981 / \u539F\u6587\uFF09"}
- **\u5173\u952E\u539F\u8BDD / \u4F9D\u636E**\uFF1A

## 4. \u5386\u53F2\u51B3\u7B56\u4E0E\u5E9F\u6B62\u8BB0\u5F55

- \uFF08\u88AB\u63A8\u7FFB\u7684\u65E7\u65B9\u6848\u4E0B\u6C89\u81F3\u6B64\uFF1B\u82E5\u62C6\u7BC7\u66FF\u4EE3\u65E7\u6587\u6863\uFF0C\u8BF7\u628A\u65E7\u6587\u6863\u6807\u4E3A \`status: superseded\` \u5E76\u586B\u5199 \`superseded_by\`\uFF09
` : type === "troubleshoot" ? `# ${title}

## 1. \u73B0\u8C61\u4E0E\u9002\u7528\u8303\u56F4

## 2. \u6839\u56E0\u5B9A\u4F4D

## 3. \u5DF2\u9A8C\u8BC1\u89E3\u6CD5\u4E0E\u6B62\u8840\u6B65\u9AA4

## 4. \u9632\u518D\u53D1\u68C0\u9A8C
` : type === "pitfall" ? `# ${title}

- **\u73B0\u8C61**\uFF1A
- **\u6839\u56E0**\uFF1A
- **\u5DF2\u9A8C\u8BC1\u552F\u4E00\u6B63\u786E\u505A\u6CD5**\uFF1A
- **\u9002\u7528\u8303\u56F4 / \u7248\u672C**\uFF1A
` : type === "reference" ? `# ${title}

## 1. \u9002\u7528\u8303\u56F4\u4E0E\u524D\u7F6E\u68C0\u67E5

## 2. \u6807\u51C6\u64CD\u4F5C\u6B65\u9AA4

## 3. \u56DE\u6EDA\u4E0E\u5F02\u5E38\u5904\u7406
` : `# ${title}

## 1. \u80CC\u666F\u4E0E\u8FB9\u754C

## 2. \u6838\u5FC3\u67B6\u6784\u4E0E\u6570\u636E\u6D41

## 3. \u5173\u952E\u7EA6\u675F\u4E0E\u7ED3\u8BBA

## 4. \u5386\u53F2\u51B3\u7B56\u4E0E\u5E9F\u6B62\u8BB0\u5F55
`;
      const content = buildStandardMarkdown({
        title,
        domain,
        type,
        upPathNoExt: upNoExt,
        projectLink: projSel.value,
        entities,
        related: chosenRelated,
        sourceRef: "Vault \u539F\u751F\u65B0\u5EFA",
        source: sourceText || void 0,
        sourceDate: sourceText || type === "decision" ? today : void 0,
        verifiedAt: type === "decision" ? today : void 0,
        body: bodyTemplate
      });
      const created = await this.app.vault.create(targetPath, content);
      const targetNoExt = targetPath.replace(/\.md$/i, "");
      const backlinked = chosenRelated.length ? await syncBidirectionalRelated(this.app, targetNoExt, title, chosenRelated) : 0;
      this.close();
      this.onCreated();
      await this.app.workspace.getLeaf(false).openFile(created);
      new import_obsidian2.Notice(backlinked > 0 ? `\u5DF2\u521B\u5EFA\u5E76\u53CC\u5411\u7EC7\u7F51 ${backlinked} \u7BC7\u5173\u8054\u7B14\u8BB0` : `\u5DF2\u521B\u5EFA\u6807\u51C6\u7B14\u8BB0\uFF1A${targetPath}`);
    };
  }
  getActiveProjects() {
    const folder = `${this.config.projects.folder}/`;
    return this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(folder)).filter((f) => {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      return fm?.type === "project" && fm?.status === "active";
    });
  }
  addInput(parent, label, placeholder) {
    const row = parent.createDiv({ cls: "wb-form-row" });
    row.createEl("label", { text: label });
    return row.createEl("input", { type: "text", cls: "wb-input", attr: { placeholder } });
  }
  addSelect(parent, label, options, value) {
    const row = parent.createDiv({ cls: "wb-form-row" });
    row.createEl("label", { text: label });
    const sel = row.createEl("select", { cls: "wb-input" });
    for (const [val, txt] of options) {
      const opt = sel.createEl("option", { value: val, text: txt });
      if (val === value) opt.selected = true;
    }
    return sel;
  }
};
var NewProjectModal = class extends import_obsidian2.Modal {
  constructor(app, config, onCreated) {
    super(app);
    this.config = config;
    this.onCreated = onCreated;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "\u65B0\u5EFA\u5728\u63A8\u4E13\u9898\uFF0820-Projects/\uFF09", cls: "wb-modal-title" });
    const r1 = contentEl.createDiv({ cls: "wb-form-row" });
    r1.createEl("label", { text: "\u4E13\u9898\u540D\u79F0\uFF08\u6241\u5E73\u5316\u843D\u76D8 20-Projects/<\u540D\u79F0>.md\uFF09" });
    const nameInput = r1.createEl("input", { type: "text", cls: "wb-input", attr: { placeholder: "\u4F8B\u5982\uFF1A\u5B66\u4E60\u8BA1\u5212 App \u53CC\u8BED\u9605\u8BFB\u5668 V1.2" } });
    const grid = contentEl.createDiv({ cls: "wb-form-grid-2" });
    const r2 = grid.createDiv({ cls: "wb-form-row" });
    r2.createEl("label", { text: "\u6240\u5C5E\u5E38\u9A7B\u573A\u666F\u57DF\uFF08domain\uFF09" });
    const domainSel = r2.createEl("select", { cls: "wb-input" });
    getConfiguredDomains(this.config).forEach((d) => domainSel.createEl("option", { value: d, text: d }));
    const r3 = grid.createDiv({ cls: "wb-form-row" });
    r3.createEl("label", { text: "\u4F18\u5148\u7EA7\uFF08priority\uFF09" });
    const prioSel = r3.createEl("select", { cls: "wb-input" });
    [["P0", "P0\uFF08\u6838\u5FC3\u653B\u575A\uFF09"], ["P1", "P1\uFF08\u5E38\u89C4\u5728\u63A8\uFF09"], ["P2", "P2\uFF08\u63A2\u7D22\u50A8\u5907\uFF09"]].forEach(([v, t]) => {
      const opt = prioSel.createEl("option", { value: v, text: t });
      if (v === "P1") opt.selected = true;
    });
    const r4 = contentEl.createDiv({ cls: "wb-form-row" });
    r4.createEl("label", { text: "\u4E00\u53E5\u8BDD\u521D\u59CB\u8FDB\u5C55\uFF08progress\uFF09" });
    const progInput = r4.createEl("input", { type: "text", cls: "wb-input", attr: { placeholder: "\u4F8B\u5982\uFF1A\u65B9\u6848\u8BC4\u5BA1\u901A\u8FC7\uFF0C\u8054\u8C03\u63A8\u8FDB\u4E2D" } });
    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const cancelBtn = foot.createEl("button", { text: "\u53D6\u6D88", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const okBtn = foot.createEl("button", { text: "\u521B\u5EFA\u4E13\u9898\u5E76\u8FDB\u5165", cls: "wb-btn wb-btn-primary" });
    okBtn.onclick = async () => {
      const name = sanitizeFilename(nameInput.value.trim());
      if (!name) {
        new import_obsidian2.Notice("\u8BF7\u5148\u8F93\u5165\u5728\u63A8\u4E13\u9898\u540D\u79F0");
        return;
      }
      const domain = domainSel.value;
      const priority = prioSel.value;
      const progress = progInput.value.trim() || "\u4E13\u9898\u542F\u52A8\u4E2D\uFF0C\u5F85\u62C6\u89E3\u91CC\u7A0B\u7891\u4E0E\u672C\u5468\u5F85\u529E";
      const targetPath = `${this.config.projects.folder}/${name}.md`;
      await ensureFolder(this.app, this.config.projects.folder);
      if (this.app.vault.getAbstractFileByPath(targetPath)) {
        new import_obsidian2.Notice(`\u4E13\u9898\u5DF2\u5B58\u5728\uFF1A${targetPath}`);
        return;
      }
      const today = formatToday();
      const content = `---
type: project
status: active
domain: ${domain}
priority: ${priority}
progress: "${progress.replace(/"/g, '\\"')}"
cover: ""
updated: "${today}"
tags:
  - project
  - ${domain}
summary: "${progress.replace(/"/g, '\\"')}"
---

# ${name}

> \u6240\u5C5E\u573A\u666F\uFF1A[[30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/${domain}\u603B\u89C8|${domain}\u603B\u89C8]]

## \u76EE\u6807\u4E0E\u8FB9\u754C

- 

## \u5F53\u524D\u72B6\u6001

- ${progress}

## \u5DF2\u786E\u8BA4\u51B3\u7B56

- \uFF08\u4EC5\u8BB0\u5F55\u5DF2\u62CD\u677F\u51B3\u7B56\u5E76\u9644\u65E5\u671F/\u51FA\u5904\uFF0C\u672A\u62CD\u677F\u63D0\u6848\u653E\u4E0B\u65B9\u300C\u5F85\u51B3\u95EE\u9898\u300D\uFF09

## \u5F85\u51B3\u95EE\u9898

- 

## \u672C\u5468\u5F85\u529E

- [ ] 

## \u5173\u8054\u6C89\u6DC0

![[00-Meta/Bases/\u4E13\u9898\u5173\u8054\u6C89\u6DC0.base]]
`;
      const created = await this.app.vault.create(targetPath, content);
      this.close();
      this.onCreated();
      await this.app.workspace.getLeaf(false).openFile(created);
      new import_obsidian2.Notice(`\u5DF2\u521B\u5EFA\u4E13\u9898\uFF1A${targetPath}`);
    };
  }
};
var EditProjectModal = class extends import_obsidian2.Modal {
  constructor(app, file, config, onSaved) {
    super(app);
    this.file = file;
    this.config = config;
    this.onSaved = onSaved;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    const fm = this.app.metadataCache.getFileCache(this.file)?.frontmatter || {};
    contentEl.createEl("h3", { text: `\u66F4\u65B0\u8FDB\u5C55 \xB7 ${this.file.basename}`, cls: "wb-modal-title" });
    const r1 = contentEl.createDiv({ cls: "wb-form-row" });
    r1.createEl("label", { text: "\u4E00\u53E5\u8BDD\u5B9E\u65F6\u8FDB\u5C55\uFF08progress\uFF0C\u539F\u5B50\u5199\u56DE YAML\uFF09" });
    const progInput = r1.createEl("input", { type: "text", cls: "wb-input", value: String(fm.progress || fm.summary || "") });
    const r2 = contentEl.createDiv({ cls: "wb-form-row" });
    r2.createEl("label", { text: "\u4E13\u9898\u72B6\u6001\uFF08status\uFF09" });
    const statusSel = r2.createEl("select", { cls: "wb-input" });
    [
      ["active", "active\uFF08\u5728\u63A8\uFF0C\u5C55\u793A\u5728\u9996\u9875\u52A8\u6001\uFF09"],
      ["paused", "paused\uFF08\u6682\u6302\uFF09"],
      ["archived", "archived\uFF08\u5B8C\u7ED3\u5F52\u6863\uFF0C\u8FC1\u5165 90-Archive/Projects/\uFF09"]
    ].forEach(([v, t]) => {
      const opt = statusSel.createEl("option", { value: v, text: t });
      if (v === String(fm.status || "active")) opt.selected = true;
    });
    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const cancelBtn = foot.createEl("button", { text: "\u53D6\u6D88", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const okBtn = foot.createEl("button", { text: "\u4FDD\u5B58\u5E76\u66F4\u65B0\u65E5\u671F", cls: "wb-btn wb-btn-primary" });
    okBtn.onclick = async () => {
      const nextProgress = progInput.value.trim();
      const nextStatus = statusSel.value;
      const today = formatToday();
      await this.app.fileManager.processFrontMatter(this.file, (frontmatter) => {
        if (nextProgress) frontmatter.progress = nextProgress;
        frontmatter.status = nextStatus;
        frontmatter.updated = today;
      });
      if (nextStatus === "archived") {
        await ensureFolder(this.app, this.config.projects.archiveFolder);
        const dest = `${this.config.projects.archiveFolder}/${this.file.name}`;
        if (!this.app.vault.getAbstractFileByPath(dest)) {
          await this.app.fileManager.renameFile(this.file, dest);
        }
        new import_obsidian2.Notice(`\u5DF2\u5F52\u6863\u4E13\u9898\u81F3 ${dest}`);
      } else {
        new import_obsidian2.Notice(`\u5DF2\u539F\u5B50\u66F4\u65B0\u300C${this.file.basename}\u300D\u8FDB\u5C55`);
      }
      this.close();
      this.onSaved();
    };
  }
};
var TopViewsModal = class extends import_obsidian2.Modal {
  constructor(app, viewCounts, excludes, onTogglePin) {
    super(app);
    this.viewCounts = viewCounts;
    this.excludes = excludes;
    this.onTogglePin = onTogglePin;
  }
  onOpen() {
    this.render();
  }
  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "\u9AD8\u9891\u5E38\u770B\u699C\u5355\uFF08\u672C\u673A Top 10\uFF09", cls: "wb-modal-title" });
    contentEl.createDiv({
      text: "\u4EC5\u57FA\u4E8E\u672C\u673A\u7AEF\u4FA7\u6253\u5F00\u9891\u6B21\u7EDF\u8BA1\uFF08\u4E0D\u6539\u5199 Markdown YAML\u3001\u4E0D\u8DE8\u7AEF\u540C\u6B65\uFF09\uFF0C\u70B9\u51FB\u661F\u6807\u53EF\u4E00\u952E\u7F6E\u9876\u81F3\u9996\u9875\u300C\u9AD8\u9891\u901F\u67E5\u300D\u3002",
      cls: "wb-modal-subtitle"
    });
    const entries = [];
    for (const [path, count] of Object.entries(this.viewCounts)) {
      if (count <= 0) continue;
      if (this.excludes.some((ex) => path.startsWith(ex))) continue;
      const af = this.app.vault.getAbstractFileByPath(path);
      if (af instanceof import_obsidian2.TFile && af.extension === "md") {
        entries.push({ file: af, count });
      }
    }
    entries.sort((a, b) => b.count - a.count || b.file.stat.mtime - a.file.stat.mtime);
    const top10 = entries.slice(0, 10);
    const list = contentEl.createDiv({ cls: "wb-topviews-list" });
    if (!top10.length) {
      list.createDiv({
        text: "\u6682\u65E0\u672C\u673A\u6253\u5F00\u7EDF\u8BA1\u8BB0\u5F55\u3002\u65E5\u5E38\u9605\u8BFB\u7B14\u8BB0\u540E\u5C06\u81EA\u52A8\u7D2F\u8BA1\u5E76\u5728\u6B64\u5448\u73B0\u3002",
        cls: "wb-empty-state"
      });
    } else {
      top10.forEach(({ file, count }, idx) => {
        const fm = this.app.metadataCache.getFileCache(file)?.frontmatter || {};
        const isPinned = fm.pinned === true;
        const row = list.createDiv({ cls: "wb-topview-row" });
        row.createSpan({ text: String(idx + 1).padStart(2, "0"), cls: "wb-topview-rank" });
        const main = row.createDiv({ cls: "wb-topview-main" });
        main.createDiv({ text: file.basename, cls: "wb-topview-title" });
        main.createDiv({ text: String(fm.domain || file.parent?.path || ""), cls: "wb-topview-meta" });
        main.onclick = async () => {
          this.close();
          await this.app.workspace.getLeaf(false).openFile(file);
        };
        row.createSpan({ text: `${count} \u6B21`, cls: "wb-topview-count" });
        const pinBtn = row.createEl("button", {
          cls: `wb-icon-btn ${isPinned ? "is-pinned" : ""}`,
          attr: { title: isPinned ? "\u5DF2\u7F6E\u9876\u9AD8\u9891\u901F\u67E5\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : "\u7F6E\u9876\u81F3\u9AD8\u9891\u901F\u67E5", "aria-label": "\u5207\u6362\u9AD8\u9891\u901F\u67E5\u7F6E\u9876" }
        });
        appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-sm");
        pinBtn.onclick = async (e) => {
          e.stopPropagation();
          await this.onTogglePin(file);
          this.render();
        };
      });
    }
    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const closeBtn = foot.createEl("button", { text: "\u5173\u95ED", cls: "wb-btn" });
    closeBtn.onclick = () => this.close();
  }
};
var IngestModal = class extends import_obsidian2.Modal {
  constructor(app, config, onDone) {
    super(app);
    this.activeTab = "inbox";
    this.inboxFiles = [];
    this.selectedInbox = null;
    this.externalDoc = null;
    this.config = config;
    this.onDone = onDone;
  }
  async onOpen() {
    this.modalEl.addClass("wb-modal-wide");
    this.rules = await loadIngestRules(this.app, this.config.quickActions.ingestRulesPath);
    this.refreshInboxList();
    this.render();
  }
  refreshInboxList() {
    const prefix = `${this.config.quickActions.inboxFolder}/`;
    this.inboxFiles = this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix) && f.name !== "README.md").sort((a, b) => b.stat.mtime - a.stat.mtime);
    if (!this.selectedInbox || !this.inboxFiles.some((f) => f.path === this.selectedInbox?.path)) {
      this.selectedInbox = this.inboxFiles[0] || null;
    }
  }
  async render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "\u6807\u51C6\u5BFC\u5165\u4E0E\u6536\u4EF6\u7BB1\u8F6C\u6B63\uFF08\u53EF\u7F16\u8F91\u7EA0\u504F \xB7 \u539F\u6587\u9884\u89C8 \xB7 \u5E9F\u7A3F\u4E22\u5F03\uFF09", cls: "wb-modal-title" });
    const tabs = contentEl.createDiv({ cls: "wb-tabs" });
    const t1 = tabs.createEl("button", {
      text: `\u6536\u4EF6\u7BB1\u8F6C\u6B63\uFF08${this.inboxFiles.length}\uFF09`,
      cls: `wb-tab-btn ${this.activeTab === "inbox" ? "is-active" : ""}`
    });
    const t2 = tabs.createEl("button", {
      text: "\u4ECE\u5916\u90E8 Markdown \u6587\u4EF6\u5BFC\u5165",
      cls: `wb-tab-btn ${this.activeTab === "external" ? "is-active" : ""}`
    });
    t1.onclick = () => {
      this.activeTab = "inbox";
      this.render();
    };
    t2.onclick = () => {
      this.activeTab = "external";
      this.render();
    };
    const bodyWrap = contentEl.createDiv({ cls: "wb-ingest-body" });
    if (this.activeTab === "inbox") {
      await this.renderInboxTab(bodyWrap);
    } else {
      await this.renderExternalTab(bodyWrap);
    }
  }
  async renderInboxTab(container) {
    if (!this.inboxFiles.length || !this.selectedInbox) {
      container.createDiv({ text: "10-Inbox/ \u5DF2\u6E05\u7A7A\uFF0C\u6240\u6709\u8349\u7A3F\u4E0E\u4F1A\u8BDD\u63D0\u70BC\u5747\u5DF2\u5904\u7406\u5B8C\u6BD5\u3002", cls: "wb-empty-state" });
      return;
    }
    const split = container.createDiv({ cls: "wb-ingest-split" });
    const listEl = split.createDiv({ cls: "wb-inbox-list" });
    for (const f of this.inboxFiles) {
      const item = listEl.createDiv({ cls: `wb-inbox-item ${f.path === this.selectedInbox.path ? "is-active" : ""}` });
      item.createDiv({ text: f.basename, cls: "wb-inbox-item-title" });
      item.createDiv({ text: f.path, cls: "wb-inbox-item-src" });
      item.onclick = () => {
        this.selectedInbox = f;
        this.render();
      };
    }
    const editorHost = split.createDiv({ cls: "wb-ingest-editor" });
    const raw = await this.app.vault.read(this.selectedInbox);
    this.renderIngestForm(editorHost, {
      title: this.selectedInbox.basename,
      sourceRef: `<VAULT>/${this.selectedInbox.path}`,
      rawContent: raw,
      inboxFile: this.selectedInbox
    });
  }
  async renderExternalTab(container) {
    const dropBox = container.createDiv({ cls: "wb-drop-zone" });
    dropBox.createDiv({ text: "\u9009\u62E9\u672C\u5730 Markdown \u6587\u4EF6\uFF08\u81EA\u52A8\u8131\u654F\u672C\u673A\u8DEF\u5F84 + \u9AD8\u9608\u503C\u5B9E\u4F53\u7EC7\u7F51 + source_ref \u9632\u91CD\uFF09", cls: "wb-drop-title" });
    const fileInput = dropBox.createEl("input", { type: "file", attr: { accept: ".md,.markdown,.txt" } });
    fileInput.onchange = async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const text = await file.text();
      this.externalDoc = { name: file.name, content: text };
      this.render();
    };
    if (this.externalDoc) {
      const editorHost = container.createDiv({ cls: "wb-ingest-editor" });
      this.renderIngestForm(editorHost, {
        title: this.externalDoc.name.replace(/\.(md|markdown|txt)$/i, ""),
        sourceRef: `<EXTERNAL>/${this.externalDoc.name}`,
        rawContent: this.externalDoc.content,
        inboxFile: null
      });
    }
  }
  renderIngestForm(host, doc) {
    const san = sanitizeContent(doc.rawContent, this.rules);
    if (san.blocked) {
      host.createDiv({ text: `\u5DF2\u62E6\u622A\uFF1A${san.blocked}`, cls: "wb-alert-danger" });
      return;
    }
    const inf = inferClassification(doc.sourceRef + " " + doc.title, san.text, this.rules);
    const entities = extractEntities(`${doc.title}
${san.text}`, this.rules);
    const rTitle = host.createDiv({ cls: "wb-form-row" });
    rTitle.createEl("label", { text: "\u5165\u5E93\u6807\u9898\uFF08\u53EF\u5FAE\u8C03\u6E05\u6D17\uFF09" });
    const titleInput = rTitle.createEl("input", { type: "text", cls: "wb-input", value: sanitizeFilename(doc.title) });
    const g1 = host.createDiv({ cls: "wb-form-grid-2" });
    const rDom = g1.createDiv({ cls: "wb-form-row" });
    rDom.createEl("label", { text: "\u5E38\u9A7B\u573A\u666F\u57DF\uFF08domain \xB7 \u8054\u52A8 up\uFF09" });
    const domSel = rDom.createEl("select", { cls: "wb-input" });
    getConfiguredDomains(this.config).forEach((d) => {
      const o = domSel.createEl("option", { value: d, text: d });
      if (d === inf.domain) o.selected = true;
    });
    const rType = g1.createDiv({ cls: "wb-form-row" });
    rType.createEl("label", { text: "\u4F53\u88C1\uFF08type\uFF09" });
    const typeSel = rType.createEl("select", { cls: "wb-input" });
    [
      ["knowledge", "\u67B6\u6784\u4E0E\u68B3\u7406 (knowledge)"],
      ["decision", "\u67B6\u6784/\u65B9\u6848\u51B3\u7B56\u8BB0\u5F55 (decision)"],
      ["troubleshoot", "\u95EE\u9898\u6392\u67E5\u590D\u76D8 (troubleshoot)"],
      ["pitfall", "\u8E29\u5751\u901F\u67E5\u5361 (pitfall)"],
      ["reference", "\u53C2\u8003\u89C4\u8303 SOP (reference)"]
    ].forEach(([v, t]) => {
      const o = typeSel.createEl("option", { value: v, text: t });
      if (v === inf.type) o.selected = true;
    });
    const g2 = host.createDiv({ cls: "wb-form-grid-2" });
    const rSub = g2.createDiv({ cls: "wb-form-row" });
    rSub.createEl("label", { text: "\u76EE\u6807\u5B50\u76EE\u5F55\uFF08\u53EF\u9009\uFF09" });
    const subInput = rSub.createEl("input", { type: "text", cls: "wb-input", value: inf.subdir, attr: { placeholder: "\u5982\uFF1A\u51FA\u6D77\u8FD0\u7EF4\u4E0E\u67B6\u6784" } });
    const rProj = g2.createDiv({ cls: "wb-form-row" });
    rProj.createEl("label", { text: "\u6302\u8F7D\u5728\u63A8\u4E13\u9898\uFF08project \xB7 \u53EF\u9009\uFF09" });
    const projSel = rProj.createEl("select", { cls: "wb-input" });
    projSel.createEl("option", { value: "", text: "\uFF08\u4E0D\u6302\u5177\u4F53\u4E13\u9898\uFF0C\u4EC5\u6302\u573A\u666F\u4E3B\u5E72\uFF09" });
    const projPrefix = `${this.config.projects.folder}/`;
    this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(projPrefix) && this.app.metadataCache.getFileCache(f)?.frontmatter?.status === "active").forEach((p) => projSel.createEl("option", { value: `[[20-Projects/${p.basename}]]`, text: p.basename }));
    const previewPathEl = host.createDiv({ cls: "wb-path-preview" });
    const updatePreviewPath = () => {
      const rootDir = typeSel.value === "reference" ? "40-Reference" : "30-Knowledge";
      const sub = subInput.value.trim() && rootDir === "30-Knowledge" ? `${sanitizeFilename(subInput.value.trim())}/` : "";
      previewPathEl.setText(`\u843D\u76D8\u8DEF\u5F84\uFF1A${rootDir}/${domSel.value}/${sub}${sanitizeFilename(titleInput.value || "untitled")}.md \uFF5C \u4E3B\u5E72\uFF1A[[30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/${domSel.value}\u603B\u89C8]]`);
    };
    updatePreviewPath();
    domSel.onchange = updatePreviewPath;
    typeSel.onchange = updatePreviewPath;
    subInput.oninput = updatePreviewPath;
    titleInput.oninput = updatePreviewPath;
    const rEnt = host.createDiv({ cls: "wb-form-row" });
    rEnt.createEl("label", { text: "\u6838\u5FC3\u5DE5\u7A0B\u5B9E\u4F53\uFF08\u53EF\u8865\u5145\u4FEE\u6539\uFF0C\u9017\u53F7\u5206\u9694\uFF0C\u5B9E\u65F6\u91CD\u7B97\u6A2A\u5411\u7EC7\u7F51\uFF09" });
    const entInput = rEnt.createEl("input", {
      type: "text",
      cls: "wb-input",
      value: entities.join(", "),
      attr: { placeholder: "\u5982\uFF1ARedis, Kafka, Obsidian Bases, MCP" }
    });
    const details = host.createEl("details", { cls: "wb-preview-details" });
    details.createEl("summary", { text: `\u5C55\u5F00\u9884\u89C8\u6E90\u6587\u6863\u6B63\u6587\uFF08${san.notes.length ? san.notes.join("\uFF1B") : "0 \u672C\u673A\u7EDD\u5BF9\u8DEF\u5F84\uFF0C\u8131\u654F\u95E8\u7981\u901A\u8FC7"}\uFF09` });
    details.createEl("pre", { text: san.text.slice(0, 2e3), cls: "wb-preview-pre" });
    const relRow = host.createDiv({ cls: "wb-form-row" });
    const relLabel = relRow.createEl("label", { text: "\u9AD8\u9608\u503C\u6A2A\u5411\u53CC\u5411\u7EC7\u7F51\u5019\u9009" });
    const relHost = relRow.createDiv({ cls: "wb-rel-list" });
    const extraSel = relRow.createEl("select", { cls: "wb-input wb-extra-rel" });
    let checkboxes = [];
    const getCurrentEntities = () => Array.from(
      new Set(
        entInput.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean)
      )
    );
    const renderRelatedCandidates = () => {
      const curEnts = getCurrentEntities();
      const candidates = computeRelatedCandidates(this.app, this.rules, "", curEnts, projSel.value);
      relLabel.setText(`\u9AD8\u9608\u503C\u6A2A\u5411\u53CC\u5411\u7EC7\u7F51\u5019\u9009\uFF08\u547D\u4E2D\u5B9E\u4F53\uFF1A${curEnts.join(", ") || "\u65E0"}\uFF09`);
      relHost.empty();
      checkboxes = [];
      if (candidates.length) {
        for (const c of candidates) {
          const lbl = relHost.createEl("label", { cls: "wb-rel-item" });
          const cb = lbl.createEl("input", { type: "checkbox" });
          cb.checked = true;
          lbl.createSpan({ text: `${c.title}\uFF08${c.reasons.join("\u3001")}\uFF0C\u5F97\u5206 ${c.score}\uFF09` });
          checkboxes.push({ cb, cand: c });
        }
      } else {
        relHost.createDiv({ text: "\u6682\u65E0\u5F97\u5206 >= 4 \u7684\u9AD8\u7F6E\u4FE1\u5EA6\u81EA\u52A8\u63A8\u8350\uFF08\u53EF\u4E0B\u65B9\u624B\u52A8\u8865\u6302\uFF09", cls: "wb-muted-hint" });
      }
      const prevExtra = extraSel.value;
      extraSel.empty();
      extraSel.createEl("option", { value: "", text: "+ \u624B\u52A8\u8865\u6302\u5E93\u5185\u5DF2\u6709\u6587\u6863\uFF08\u53EF\u9009\uFF09..." });
      this.app.vault.getMarkdownFiles().filter(
        (f) => (f.path.startsWith("30-Knowledge/") || f.path.startsWith("40-Reference/") || f.path.startsWith("00-Meta/")) && !f.path.includes("00-\u573A\u666F\u67A2\u7EBD") && !f.path.startsWith("00-Meta/Assets/") && !f.path.startsWith("00-Meta/Bases/") && f.path !== "00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md" && f.name !== "README.md"
      ).forEach((f) => {
        const noExt = f.path.replace(/\.md$/i, "");
        if (!candidates.some((c) => c.pathNoExt === noExt)) {
          const opt = extraSel.createEl("option", { value: noExt, text: `${f.basename} (${noExt})` });
          if (noExt === prevExtra) opt.selected = true;
        }
      });
    };
    renderRelatedCandidates();
    projSel.addEventListener("change", renderRelatedCandidates);
    entInput.addEventListener("input", renderRelatedCandidates);
    const foot = host.createDiv({ cls: "wb-modal-foot wb-modal-foot-split" });
    const leftBtns = foot.createDiv();
    if (doc.inboxFile) {
      const discardBtn = leftBtns.createEl("button", { cls: "wb-btn wb-btn-danger" });
      appendWbIcon(discardBtn, "trash", "wb-svg-icon wb-svg-sm");
      discardBtn.createSpan({ text: "\u4E22\u5F03\u6B64\u8349\u7A3F" });
      discardBtn.onclick = async () => {
        if (!doc.inboxFile) return;
        await this.app.vault.trash(doc.inboxFile, false);
        new import_obsidian2.Notice(`\u5DF2\u5C06\u8349\u7A3F\u79FB\u5165\u56DE\u6536\u7AD9\uFF1A${doc.inboxFile.basename}`);
        this.refreshInboxList();
        this.onDone();
        this.render();
      };
    }
    const rightBtns = foot.createDiv({ cls: "wb-btn-group" });
    const cancelBtn = rightBtns.createEl("button", { text: "\u5173\u95ED", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const confirmBtn = rightBtns.createEl("button", { text: "\u786E\u8BA4\u6807\u51C6\u5316\u5165\u5E93\u5E76\u53CC\u5411\u7EC7\u7F51", cls: "wb-btn wb-btn-primary" });
    confirmBtn.onclick = async () => {
      const cleanTitle = sanitizeFilename(titleInput.value.trim());
      if (!cleanTitle) {
        new import_obsidian2.Notice("\u8BF7\u8F93\u5165\u6709\u6548\u7684\u5165\u5E93\u6807\u9898");
        return;
      }
      const domain = domSel.value;
      const type = typeSel.value;
      const rootDir = type === "reference" ? "40-Reference" : "30-Knowledge";
      const sub = subInput.value.trim() && rootDir === "30-Knowledge" ? sanitizeFilename(subInput.value.trim()) : "";
      const folder = sub ? `${rootDir}/${domain}/${sub}` : `${rootDir}/${domain}`;
      const destPath = `${folder}/${cleanTitle}.md`;
      if (destPath.length > 150) {
        new import_obsidian2.Notice(`\u76EE\u6807\u8DEF\u5F84\u8D85\u8FC7 150 \u5B57\u7B26\uFF08${destPath.length}\uFF09\uFF0C\u8BF7\u7F29\u77ED\u6807\u9898\u6216\u5B50\u76EE\u5F55`);
        return;
      }
      const finalEntities = getCurrentEntities();
      const chosenRelated = checkboxes.filter((x) => x.cb.checked).map((x) => ({ pathNoExt: x.cand.pathNoExt, title: x.cand.title, reasons: x.cand.reasons }));
      if (extraSel.value) {
        const parts = extraSel.value.split("/");
        chosenRelated.push({ pathNoExt: extraSel.value, title: parts[parts.length - 1], reasons: ["\u624B\u52A8\u5173\u8054"] });
      }
      const upPathNoExt = this.rules.hubByDomain?.[domain] || `30-Knowledge/00-\u573A\u666F\u67A2\u7EBD/${domain}\u603B\u89C8`;
      const finalMd = buildStandardMarkdown({
        title: cleanTitle,
        domain,
        type,
        upPathNoExt,
        projectLink: projSel.value,
        entities: finalEntities,
        related: chosenRelated,
        sourceRef: doc.sourceRef,
        body: san.text
      });
      await ensureFolder(this.app, folder);
      const existing = this.app.vault.getAbstractFileByPath(destPath);
      let outFile;
      if (existing instanceof import_obsidian2.TFile) {
        await this.app.vault.modify(existing, finalMd);
        outFile = existing;
      } else {
        outFile = await this.app.vault.create(destPath, finalMd);
      }
      const destNoExt = destPath.replace(/\.md$/i, "");
      const backlinked = chosenRelated.length ? await syncBidirectionalRelated(this.app, destNoExt, cleanTitle, chosenRelated) : 0;
      if (doc.inboxFile) {
        await this.app.vault.trash(doc.inboxFile, false);
      }
      this.close();
      this.onDone();
      await this.app.workspace.getLeaf(false).openFile(outFile);
      new import_obsidian2.Notice(backlinked > 0 ? `\u5DF2\u5165\u5E93\u5E76\u53CC\u5411\u7EC7\u7F51 ${backlinked} \u7BC7\u5173\u8054\u7B14\u8BB0` : `\u5DF2\u6807\u51C6\u5316\u5165\u5E93\uFF1A${destPath}`);
    };
  }
};

// src/triageView.ts
var import_obsidian4 = require("obsidian");

// src/docDetailHelper.ts
var import_obsidian3 = require("obsidian");
function renderInlineMetaEditor(opts) {
  const { app, metaBox, doc, allDocs, tagPickerOpen, onToggleTagPicker, onAfterMutate } = opts;
  const inlineBar = metaBox.createDiv({ cls: "wb-inline-meta-bar" });
  const typeWrap = inlineBar.createDiv({ cls: "wb-inline-type-wrap" });
  typeWrap.createSpan({ text: "\u4F53\u88C1", cls: "wb-inline-label" });
  const typeSel = typeWrap.createEl("select", { cls: "wb-inline-type-select" });
  for (const opt of EDITABLE_DOC_TYPES) {
    const o = typeSel.createEl("option", { value: opt.value, text: opt.label });
    if (opt.value === doc.type) o.selected = true;
  }
  if (!EDITABLE_DOC_TYPES.some((o) => o.value === doc.type)) {
    const extra = typeSel.createEl("option", { value: doc.type, text: TYPE_LABEL[doc.type] || doc.type });
    extra.selected = true;
  }
  typeSel.onchange = async () => {
    const nextType = typeSel.value;
    await updateDocMetadataInline(app, doc.file, { type: nextType });
    new import_obsidian3.Notice(`\u5DF2\u5C06\u4F53\u88C1\u66F4\u65B0\u4E3A\u300C${TYPE_LABEL[nextType] || nextType}\u300D`);
    onAfterMutate();
  };
  const tagsWrap = inlineBar.createDiv({ cls: "wb-inline-tags-wrap" });
  appendWbIcon(tagsWrap, "tag", "wb-svg-icon wb-svg-xs wb-inline-tag-ico");
  for (const tg of doc.tags) {
    const pill = tagsWrap.createSpan({ cls: "wb-edit-tag-pill" });
    pill.createSpan({ text: tg });
    const rmBtn = pill.createEl("button", {
      text: "\xD7",
      cls: "wb-edit-tag-rm",
      type: "button",
      attr: { title: `\u79FB\u9664\u6807\u7B7E ${tg}` }
    });
    rmBtn.onclick = async () => {
      const nextTags = doc.tags.filter((x) => x !== tg);
      await updateDocMetadataInline(app, doc.file, { tags: nextTags });
      new import_obsidian3.Notice(`\u5DF2\u79FB\u9664\u6807\u7B7E #${tg}`);
      onAfterMutate();
    };
  }
  const addTagBtn = tagsWrap.createEl("button", { text: "+ \u6807\u7B7E", cls: "wb-add-tag-btn", type: "button" });
  addTagBtn.onclick = () => onToggleTagPicker();
  if (tagPickerOpen) {
    const vocab = collectVaultTagVocabulary(allDocs).filter((v) => !doc.tags.includes(v.tag)).slice(0, 12);
    const picker = metaBox.createDiv({ cls: "wb-tag-picker-pop" });
    const form = picker.createEl("form", { cls: "wb-tag-picker-form" });
    const input = form.createEl("input", {
      type: "text",
      cls: "wb-tag-picker-input",
      attr: { placeholder: "\u8F93\u5165\u65B0\u6807\u7B7E\u540E\u56DE\u8F66\uFF0C\u6216\u70B9\u9009\u4E0B\u65B9\u5E93\u5185\u5E38\u7528\u6807\u7B7E..." }
    });
    form.createEl("button", { text: "\u6DFB\u52A0", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = input.value.trim().replace(/^#/, "");
      if (!val) return;
      const nextTags = Array.from(/* @__PURE__ */ new Set([...doc.tags, val]));
      await updateDocMetadataInline(app, doc.file, { tags: nextTags });
      new import_obsidian3.Notice(`\u5DF2\u6DFB\u52A0\u6807\u7B7E #${val}`);
      onAfterMutate();
    };
    if (vocab.length) {
      const sugRow = picker.createDiv({ cls: "wb-tag-sug-row" });
      for (const item of vocab) {
        const chip = sugRow.createEl("button", {
          text: `${item.tag} (${item.count})`,
          cls: "wb-tag-sug-chip",
          type: "button"
        });
        chip.onclick = async () => {
          const nextTags = Array.from(/* @__PURE__ */ new Set([...doc.tags, item.tag]));
          await updateDocMetadataInline(app, doc.file, { tags: nextTags });
          new import_obsidian3.Notice(`\u5DF2\u6DFB\u52A0\u6807\u7B7E #${item.tag}`);
          onAfterMutate();
        };
      }
    }
    window.setTimeout(() => input.focus(), 16);
  }
}
async function renderDocMarkdownPreview(opts) {
  const { app, bodyEl, doc, allDocs, maxChars, getPreviewComponent, isStale, onSelectSibling } = opts;
  if (doc.summary) {
    bodyEl.createDiv({ text: doc.summary, cls: "wb-detail-summary-callout" });
  }
  const rawText = await app.vault.cachedRead(doc.file);
  if (isStale()) return;
  const cleanMd = stripFrontmatterBlock(rawText).trim();
  let previewMd = cleanMd;
  if (cleanMd.length > maxChars) {
    let slice = cleanMd.slice(0, maxChars);
    const fenceCount = (slice.match(/^```/gm) || []).length;
    if (fenceCount % 2 === 1) {
      slice += "\n```";
    }
    previewMd = `${slice}

> *\uFF08\u9884\u89C8\u5DF2\u622A\u65AD\uFF0C\u70B9\u51FB\u53F3\u4E0B\u89D2\u300C\u6253\u5F00\u5168\u6587\u300D\u67E5\u770B\u5B8C\u6574\u5185\u5BB9\uFF09*`;
  }
  const mdContainer = bodyEl.createDiv({ cls: "wb-detail-md markdown-rendered" });
  if (previewMd) {
    const comp = getPreviewComponent();
    await import_obsidian3.MarkdownRenderer.render(app, previewMd, mdContainer, doc.path, comp);
  } else {
    mdContainer.createDiv({ text: "\uFF08\u6587\u6863\u6682\u65E0\u6B63\u6587\u5185\u5BB9\uFF09", cls: "wb-muted-hint" });
  }
  if (isStale()) return;
  const siblings = allDocs.filter((d) => d.path !== doc.path && d.status === "active" && d.anchor === doc.anchor).slice(0, 6);
  if (siblings.length) {
    const relBox = bodyEl.createDiv({ cls: "wb-related-box" });
    const relTitle = relBox.createDiv({ cls: "wb-related-title" });
    appendWbIcon(relTitle, "link", "wb-svg-icon wb-svg-xs");
    relTitle.createSpan({ text: `\u540C${doc.anchorType === "project" ? "\u4E13\u9898" : "\u4E3B\u9898"}\u5173\u8054\u6587\u6863\uFF08${siblings.length}\uFF09` });
    for (const r of siblings) {
      const rRow = relBox.createDiv({ cls: "wb-related-item" });
      rRow.createSpan({ text: r.title, cls: "wb-related-item-title" });
      rRow.createSpan({ text: TYPE_LABEL[r.type] || r.type, cls: `wb-type-pill ${getTypePillModifier(r.type)}` });
      rRow.onclick = () => {
        if (onSelectSibling) {
          onSelectSibling(r);
        } else {
          app.workspace.getLeaf(false).openFile(r.file);
        }
      };
    }
  }
}

// src/triageView.ts
function getTriageQueue(docs, tab) {
  const notArchived = docs.filter((d) => d.status !== "superseded" && d.status !== "archived");
  if (tab === "inbox") {
    return notArchived.filter((d) => d.zone === "inbox").sort((a, b) => b.ageDays - a.ageDays);
  }
  if (tab === "archived") {
    return docs.filter((d) => d.status === "superseded" || d.status === "archived").sort((a, b) => b.updated.localeCompare(a.updated));
  }
  if (tab === "all") {
    return notArchived.filter((d) => d.zone === "formal").sort((a, b) => b.ageDays - a.ageDays);
  }
  const rank = (d) => d.severity === "urgent" ? 0 : d.zone === "inbox" ? 1 : 2;
  return notArchived.filter((d) => d.overdue).sort((a, b) => rank(a) - rank(b) || b.ageDays - a.ageDays);
}
async function renderTriageSubView(params) {
  const { app, page, config, docs, state, callbacks } = params;
  let detailSeq = 0;
  const focusCnt = getTriageQueue(docs, "focus").length;
  const inboxCnt = getTriageQueue(docs, "inbox").length;
  const archCnt = getTriageQueue(docs, "archived").length;
  const pct = Math.min(100, Math.round(state.reviewedCount / Math.max(1, state.goal) * 100));
  const strip = page.createDiv({ cls: "wb-sub-strip" });
  const coverPool = getFallbackCoverPool(config);
  const stripCoverPath = coverPool[0] ? (0, import_obsidian4.normalizePath)(coverPool[0]) : "";
  const stripCoverFile = stripCoverPath ? app.vault.getAbstractFileByPath(stripCoverPath) : null;
  if (stripCoverFile instanceof import_obsidian4.TFile) {
    const bgImg = strip.createEl("img", { cls: "wb-sub-strip-img", attr: { alt: "" } });
    bgImg.src = app.vault.getResourcePath(stripCoverFile);
  }
  const stripInner = strip.createDiv({ cls: "wb-sub-strip-inner" });
  const stripLeft = stripInner.createDiv({ cls: "wb-sub-strip-left" });
  const backBtn = stripLeft.createEl("button", { cls: "wb-back-btn", type: "button" });
  appendWbIcon(backBtn, "arrow-left", "wb-svg-icon wb-svg-xs");
  backBtn.createSpan({ text: "\u5DE5\u4F5C\u53F0" });
  backBtn.onclick = () => callbacks.onBackHome();
  stripLeft.createEl("h1", { text: "\u664B\u5347\u4E0E\u4FDD\u9C9C", cls: "wb-sub-title" });
  const seg = stripLeft.createDiv({ cls: "wb-seg-group" });
  const tabs = [
    { key: "focus", label: `\u7126\u70B9 (${focusCnt})` },
    { key: "inbox", label: `\u5F85\u664B\u5347 (${inboxCnt})` },
    { key: "all", label: "\u5168\u89C8" },
    { key: "archived", label: `\u5DF2\u5E9F\u6B62 (${archCnt})` }
  ];
  const segButtons = /* @__PURE__ */ new Map();
  for (const t of tabs) {
    const btn = seg.createEl("button", {
      text: t.label,
      cls: `wb-seg-btn ${state.tab === t.key ? "is-active" : ""}`,
      type: "button"
    });
    segButtons.set(t.key, btn);
    btn.onclick = () => {
      if (state.tab === t.key) return;
      state.tab = t.key;
      state.expanded = false;
      state.supersedeOpenPath = null;
      state.tagPickerOpenPath = null;
      const nextList = getTriageQueue(docs, t.key);
      state.selectedPath = nextList[0]?.path || null;
      segButtons.forEach((el, k) => el.toggleClass("is-active", k === state.tab));
      renderQueueAndDetail();
    };
  }
  const stripRight = stripInner.createDiv({ cls: "wb-sub-strip-right" });
  const extImportBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
  appendWbIcon(extImportBtn, "plus", "wb-svg-icon wb-svg-xs");
  extImportBtn.createSpan({ text: "\u5916\u90E8\u5BFC\u5165" });
  extImportBtn.onclick = () => callbacks.onOpenIngestModal();
  const baseBtn = stripRight.createEl("button", { cls: "wb-link-muted", type: "button" });
  baseBtn.createSpan({ text: "\u5E95\u5C42\u5168\u8868" });
  appendWbIcon(baseBtn, "external-link", "wb-svg-icon wb-svg-xs");
  baseBtn.onclick = () => callbacks.onOpenBaseFallback();
  const shell = page.createDiv({ cls: "wb-triage-shell" });
  const leftPane = shell.createDiv({ cls: "wb-triage-left" });
  const prog = leftPane.createDiv({ cls: "wb-triage-progress" });
  const progRow = prog.createDiv({ cls: "wb-triage-progress-row" });
  progRow.createSpan({ text: "\u672C\u6B21\u8F7B\u91CF\u76EE\u6807" });
  progRow.createEl("strong", { text: `${state.reviewedCount} / ${state.goal}` });
  const track = prog.createDiv({ cls: "wb-progress-track" });
  const fill = track.createDiv({ cls: "wb-progress-fill" });
  fill.style.width = `${pct}%`;
  const listWrap = leftPane.createDiv({ cls: "wb-triage-list" });
  const expandSlot = leftPane.createDiv();
  const rightPane = shell.createDiv({ cls: "wb-triage-right" });
  const highlightActiveRow = () => {
    const rows = listWrap.querySelectorAll(".wb-triage-item");
    rows.forEach((el) => {
      el.toggleClass("is-active", el.dataset.path === state.selectedPath);
    });
  };
  const renderDetailPane = async (selected, fullList) => {
    const seq = ++detailSeq;
    rightPane.empty();
    if (!selected) {
      const zero = rightPane.createDiv({ cls: "wb-zero-state" });
      const iconCircle = zero.createDiv({ cls: "wb-zero-icon" });
      appendWbIcon(iconCircle, "check-circle", "wb-svg-icon");
      zero.createEl("h3", { text: "\u5F85\u5904\u7406\u7126\u70B9\u5DF2\u6E05\u96F6" });
      zero.createEl("p", { text: "\u6240\u6709\u5F85\u664B\u5347\u8349\u7A3F\u4E0E\u8D85\u671F\u6587\u6863\u5747\u5DF2\u5904\u7406\u5B8C\u6BD5\uFF0C\u77E5\u8BC6\u5E93\u5904\u4E8E\u5065\u5EB7\u6001\u3002" });
      const backZeroBtn = zero.createEl("button", { text: "\u8FD4\u56DE\u5DE5\u4F5C\u53F0", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
      backZeroBtn.onclick = () => callbacks.onBackHome();
      return;
    }
    const metaBox = rightPane.createDiv({ cls: "wb-detail-meta" });
    metaBox.dataset.tone = selected.tone;
    metaBox.createDiv({ text: selected.path, cls: "wb-detail-path" });
    metaBox.createEl("h2", { text: selected.title, cls: "wb-detail-title" });
    const metaTagsRow = metaBox.createDiv({ cls: "wb-detail-tags" });
    metaTagsRow.createSpan({ text: selected.reason, cls: `wb-reason-pill is-${selected.severity}` });
    const ctxPill = metaTagsRow.createSpan({ cls: "wb-ctx-pill" });
    ctxPill.createSpan({ cls: "wb-ctx-dot" });
    ctxPill.createSpan({ text: `${selected.domain} \xB7 ${selected.anchor}` });
    if (selected.status === "draft") {
      metaTagsRow.createSpan({ text: "\u8349\u7A3F", cls: "wb-status-pill is-draft" });
    } else if (selected.status === "superseded") {
      metaTagsRow.createSpan({ text: "\u5DF2\u66FF\u4EE3", cls: "wb-status-pill is-superseded" });
    }
    metaTagsRow.createSpan({
      text: `\u4E0A\u6B21\u6838\u9A8C\uFF1A${selected.verifiedAt || "\u672A\u8BB0\u5F55"} \xB7 \u66F4\u65B0\uFF1A${selected.updated}`,
      cls: "wb-detail-meta-time"
    });
    if (selected.status !== "superseded" && selected.status !== "archived") {
      renderInlineMetaEditor({
        app,
        metaBox,
        doc: selected,
        allDocs: docs,
        tagPickerOpen: state.tagPickerOpenPath === selected.path,
        onToggleTagPicker: () => {
          state.tagPickerOpenPath = state.tagPickerOpenPath === selected.path ? null : selected.path;
          renderDetailPane(selected, fullList);
        },
        onAfterMutate: () => {
          state.tagPickerOpenPath = null;
          callbacks.onMutated();
        }
      });
    }
    const bodyEl = rightPane.createDiv({ cls: "wb-detail-body" });
    await renderDocMarkdownPreview({
      app,
      bodyEl,
      doc: selected,
      allDocs: docs,
      maxChars: 2600,
      getPreviewComponent: callbacks.getPreviewComponent,
      isStale: () => seq !== detailSeq
    });
    if (seq !== detailSeq) return;
    if (state.supersedeOpenPath === selected.path) {
      const supBar = rightPane.createDiv({ cls: "wb-inline-supersede" });
      supBar.createSpan({ text: "\u66FF\u4EE3\u6587\u6863\uFF1A" });
      const candidates = docs.filter((d) => d.path !== selected.path && d.status === "active" && d.zone === "formal").sort((a, b) => (a.anchor === selected.anchor ? 0 : 1) - (b.anchor === selected.anchor ? 0 : 1) || b.updated.localeCompare(a.updated));
      const sel = supBar.createEl("select", { cls: "wb-sup-select" });
      for (const c of candidates) {
        sel.createEl("option", { value: c.path, text: `[${c.domain}] ${c.title}` });
      }
      const confirmBtn = supBar.createEl("button", { text: "\u786E\u8BA4\u5E9F\u6B62", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
      confirmBtn.onclick = async () => {
        const targetDoc = candidates.find((c) => c.path === sel.value);
        if (!targetDoc) return;
        await supersedeDocFile(app, selected.file, targetDoc.file);
        state.supersedeOpenPath = null;
        state.reviewedCount += 1;
        new import_obsidian4.Notice(`\u5DF2\u6807\u8BB0\u5E9F\u6B62 \u2192 \u66FF\u4EE3\uFF1A${targetDoc.title}`);
        callbacks.onMutated();
      };
      const cancelBtn = supBar.createEl("button", { text: "\u53D6\u6D88", cls: "wb-btn wb-btn-sm", type: "button" });
      cancelBtn.onclick = () => {
        state.supersedeOpenPath = null;
        renderDetailPane(selected, fullList);
      };
    }
    const sticky = rightPane.createDiv({ cls: "wb-sticky-action-bar" });
    const actLeft = sticky.createDiv({ cls: "wb-action-left" });
    if (selected.zone === "inbox") {
      const promoteBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
      appendWbIcon(promoteBtn, "upload", "wb-svg-icon wb-svg-xs");
      promoteBtn.createSpan({ text: "\u8F6C\u6B63\u5165\u5E93" });
      promoteBtn.onclick = () => callbacks.onOpenIngestModal();
      const dropBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-danger", type: "button" });
      appendWbIcon(dropBtn, "trash", "wb-svg-icon wb-svg-xs");
      dropBtn.createSpan({ text: "\u79FB\u5165\u56DE\u6536\u7AD9" });
      dropBtn.onclick = async () => {
        const name = selected.title;
        await app.vault.trash(selected.file, true);
        state.reviewedCount += 1;
        state.selectedPath = null;
        new import_obsidian4.Notice(`\u5DF2\u79FB\u5165\u7CFB\u7EDF\u56DE\u6536\u7AD9\uFF1A${name}`);
        callbacks.onMutated();
      };
    } else if (selected.status === "superseded" || selected.status === "archived") {
      actLeft.createSpan({
        text: selected.supersededBy ? `\u66FF\u4EE3\u6587\u6863\uFF1A${selected.supersededBy}` : "\u5DF2\u5F52\u6863\u6587\u6863",
        cls: "wb-muted-hint"
      });
    } else {
      const verifyBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-success", type: "button" });
      appendWbIcon(verifyBtn, "check-circle", "wb-svg-icon wb-svg-xs");
      verifyBtn.createSpan({ text: "\u786E\u8BA4\u4ECD\u6709\u6548" });
      verifyBtn.createSpan({ text: "V", cls: "wb-kbd-hint" });
      verifyBtn.onclick = async () => {
        await verifyDocFreshness(app, selected.file);
        state.reviewedCount += 1;
        new import_obsidian4.Notice(`\u5DF2\u4FDD\u9C9C\u300C${selected.title}\u300D\uFF08${state.reviewedCount}/${state.goal}\uFF09`);
        callbacks.onMutated();
      };
      const supBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
      appendWbIcon(supBtn, "rotate-cw", "wb-svg-icon wb-svg-xs");
      supBtn.createSpan({ text: "\u6807\u8BB0\u5E9F\u6B62" });
      supBtn.onclick = () => {
        state.supersedeOpenPath = state.supersedeOpenPath === selected.path ? null : selected.path;
        renderDetailPane(selected, fullList);
      };
      const skipBtn = actLeft.createEl("button", { text: "\u8DF3\u8FC7", cls: "wb-btn wb-btn-sm wb-btn-ghost", type: "button" });
      skipBtn.onclick = () => {
        if (fullList.length <= 1) return;
        const idx = fullList.findIndex((x) => x.path === selected.path);
        const nextDoc = fullList[(idx + 1) % fullList.length];
        state.selectedPath = nextDoc.path;
        state.supersedeOpenPath = null;
        state.tagPickerOpenPath = null;
        highlightActiveRow();
        renderDetailPane(nextDoc, fullList);
      };
    }
    const openRawBtn = sticky.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-ghost", type: "button" });
    appendWbIcon(openRawBtn, "edit", "wb-svg-icon wb-svg-xs");
    openRawBtn.createSpan({ text: "\u6253\u5F00\u5168\u6587" });
    openRawBtn.onclick = () => app.workspace.getLeaf(false).openFile(selected.file);
  };
  const renderQueueAndDetail = () => {
    const prevScroll = listWrap.scrollTop;
    const fullList = getTriageQueue(docs, state.tab);
    const focusLimit = state.tab === "focus" && !state.expanded ? 3 : fullList.length;
    const visibleList = fullList.slice(0, focusLimit);
    const hiddenCount = Math.max(0, fullList.length - visibleList.length);
    const selected = fullList.find((d) => d.path === state.selectedPath) || visibleList[0] || null;
    state.selectedPath = selected ? selected.path : null;
    listWrap.empty();
    expandSlot.empty();
    if (!visibleList.length) {
      listWrap.createDiv({ text: "\u5F53\u524D\u961F\u5217\u5DF2\u6E05\u96F6", cls: "wb-triage-empty-col" });
    } else {
      const frag = document.createDocumentFragment();
      for (const d of visibleList) {
        const row = createDiv({
          cls: `wb-triage-item ${selected?.path === d.path ? "is-active" : ""} ${d.status === "draft" ? "is-draft" : ""} ${d.status === "superseded" || d.status === "archived" ? "is-superseded" : ""}`
        });
        row.dataset.tone = d.tone;
        row.dataset.path = d.path;
        row.onclick = () => {
          if (state.selectedPath === d.path) return;
          state.selectedPath = d.path;
          state.supersedeOpenPath = null;
          state.tagPickerOpenPath = null;
          highlightActiveRow();
          renderDetailPane(d, fullList);
        };
        const top = row.createDiv({ cls: "wb-triage-item-top" });
        top.createSpan({ text: d.reason, cls: `wb-reason-pill is-${d.severity}` });
        top.createSpan({ text: TYPE_LABEL[d.type] || d.type, cls: `wb-type-pill ${getTypePillModifier(d.type)}` });
        row.createDiv({ text: d.title, cls: "wb-triage-item-title", attr: { title: d.title } });
        const ctx = row.createDiv({ cls: "wb-ctx-pill is-bare" });
        ctx.createSpan({ cls: "wb-ctx-dot" });
        ctx.createSpan({ text: `${d.domain} \xB7 ${d.anchor}` });
        frag.appendChild(row);
      }
      listWrap.appendChild(frag);
    }
    if (hiddenCount > 0) {
      const expBtn = expandSlot.createEl("button", {
        text: `\u5C55\u5F00\u5176\u4F59 ${hiddenCount} \u6761`,
        cls: "wb-link-muted wb-triage-expand-btn",
        type: "button"
      });
      expBtn.style.display = "block";
      expBtn.onclick = () => {
        state.expanded = true;
        renderQueueAndDetail();
      };
    }
    if (prevScroll > 0) listWrap.scrollTop = prevScroll;
    renderDetailPane(selected, fullList);
  };
  renderQueueAndDetail();
}

// src/explorerView.ts
var import_obsidian5 = require("obsidian");
function createDefaultExplorerState() {
  return {
    query: "",
    domain: "all",
    type: "all",
    selectedTags: [],
    tagMode: "AND",
    tagsExpanded: false,
    timeField: "updated",
    timeRange: "all",
    sort: "time_desc",
    selectedPath: null,
    tagPickerOpenPath: null
  };
}
function buildDomainOptions(config) {
  const domains = getConfiguredDomains(config);
  return [
    { value: "all", label: "\u5168\u90E8\u57DF" },
    ...domains.map((d) => ({ value: d, label: d, tone: getDomainTone(d, config) })),
    { value: "\u7CFB\u7EDF", label: "\u7CFB\u7EDF", tone: "slate" }
  ];
}
var TYPE_OPTIONS = [
  { value: "all", label: "\u5168\u90E8\u4F53\u88C1" },
  { value: "trouble", label: "\u6392\u969C/\u8E29\u5751" },
  { value: "knowledge", label: "\u67B6\u6784" },
  { value: "reference", label: "SOP" },
  { value: "decision", label: "\u51B3\u7B56" },
  { value: "project", label: "\u4E13\u9898" }
];
var TIME_FIELD_LABEL = {
  updated: "\u66F4\u65B0",
  created: "\u521B\u5EFA",
  verifiedAt: "\u6838\u9A8C"
};
function getDocTimeValue(d, field) {
  if (field === "created") return d.created || "";
  if (field === "verifiedAt") return d.verifiedAt || "";
  return d.updated || "";
}
function filterExplorerDocs(docs, state) {
  const formal = docs.filter((d) => d.zone === "formal" && d.status !== "archived" && d.status !== "superseded");
  const q = state.query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const filtered = formal.filter((d) => {
    if (state.domain !== "all" && d.domain !== state.domain) return false;
    if (state.type !== "all") {
      if (state.type === "trouble") {
        if (d.type !== "troubleshoot" && d.type !== "pitfall") return false;
      } else if (d.type !== state.type) {
        return false;
      }
    }
    if (state.selectedTags.length > 0) {
      const docTagSet = new Set(d.tags);
      if (state.tagMode === "AND") {
        if (!state.selectedTags.every((t) => docTagSet.has(t))) return false;
      } else {
        if (!state.selectedTags.some((t) => docTagSet.has(t))) return false;
      }
    }
    if (state.timeRange === "overdue") {
      if (!d.overdue) return false;
    } else if (state.timeRange !== "all") {
      const limitDays = state.timeRange === "7d" ? 7 : state.timeRange === "30d" ? 30 : 90;
      const dateStr = getDocTimeValue(d, state.timeField);
      const ago = calcDaysAgo(dateStr);
      if (ago === null || ago > limitDays) return false;
    }
    if (tokens.length > 0) {
      const hay = [
        d.title,
        d.domain,
        d.anchor,
        TYPE_LABEL[d.type] || d.type,
        d.summary,
        ...d.tags,
        ...d.entities
      ].join(" ").toLowerCase();
      if (!tokens.every((tk) => hay.includes(tk))) return false;
    }
    return true;
  });
  return filtered.sort((a, b) => {
    if (state.sort === "title_asc") {
      return a.title.localeCompare(b.title, "zh-CN");
    }
    const va = getDocTimeValue(a, state.timeField) || "0000-00-00";
    const vb = getDocTimeValue(b, state.timeField) || "0000-00-00";
    if (state.sort === "time_asc") {
      return va.localeCompare(vb) || a.title.localeCompare(b.title, "zh-CN");
    }
    return vb.localeCompare(va) || a.title.localeCompare(b.title, "zh-CN");
  });
}
async function renderExplorerSubView(params) {
  const { app, page, config, docs, state, callbacks } = params;
  const formalDocs = docs.filter((d) => d.zone === "formal" && d.status !== "archived" && d.status !== "superseded");
  let detailSeq = 0;
  let currentMatched = [];
  const strip = page.createDiv({ cls: "wb-sub-strip" });
  const coverPool = getFallbackCoverPool(config);
  const stripCoverPath = coverPool[0] ? (0, import_obsidian5.normalizePath)(coverPool[0]) : "";
  const stripCoverFile = stripCoverPath ? app.vault.getAbstractFileByPath(stripCoverPath) : null;
  if (stripCoverFile instanceof import_obsidian5.TFile) {
    const bgImg = strip.createEl("img", { cls: "wb-sub-strip-img", attr: { alt: "" } });
    bgImg.src = app.vault.getResourcePath(stripCoverFile);
  }
  const stripInner = strip.createDiv({ cls: "wb-sub-strip-inner" });
  const stripLeft = stripInner.createDiv({ cls: "wb-sub-strip-left" });
  const backBtn = stripLeft.createEl("button", { cls: "wb-back-btn", type: "button" });
  appendWbIcon(backBtn, "arrow-left", "wb-svg-icon wb-svg-xs");
  backBtn.createSpan({ text: "\u5DE5\u4F5C\u53F0" });
  backBtn.onclick = () => callbacks.onBackHome();
  stripLeft.createEl("h1", { text: "\u77E5\u8BC6\u4E0E\u6392\u969C\u901F\u67E5\u53F0", cls: "wb-sub-title" });
  const countPill = stripLeft.createSpan({ text: "0 \u7BC7", cls: "wb-count-pill" });
  const stripRight = stripInner.createDiv({ cls: "wb-sub-strip-right" });
  const searchBox = stripRight.createDiv({ cls: "wb-inline-search wb-exp-search" });
  appendWbIcon(searchBox, "search", "wb-svg-icon wb-svg-xs wb-inline-search-icon");
  const searchInput = searchBox.createEl("input", {
    type: "search",
    cls: "wb-inline-search-input",
    value: state.query,
    attr: { placeholder: "\u5173\u952E\u8BCD\u68C0\u7D22\uFF08\u6807\u9898\u3001\u6458\u8981\u3001\u6807\u7B7E\u3001\u5B9E\u4F53\uFF09\u2026" }
  });
  const resetBtn = stripRight.createEl("button", { text: "\u6E05\u7A7A\u7B5B\u9009", cls: "wb-btn wb-btn-sm", type: "button" });
  resetBtn.style.display = "none";
  resetBtn.onclick = () => {
    Object.assign(state, createDefaultExplorerState());
    searchInput.value = "";
    refreshAllPanes();
  };
  const baseBtn = stripRight.createEl("button", { cls: "wb-link-muted", type: "button" });
  baseBtn.createSpan({ text: "\u5E95\u5C42\u5168\u8868" });
  appendWbIcon(baseBtn, "external-link", "wb-svg-icon wb-svg-xs");
  baseBtn.onclick = () => callbacks.onOpenBaseFallback();
  const filterCard = page.createDiv({ cls: "wb-exp-filters" });
  const shell = page.createDiv({ cls: "wb-triage-shell wb-exp-shell" });
  const leftPane = shell.createDiv({ cls: "wb-triage-left" });
  const listWrap = leftPane.createDiv({ cls: "wb-triage-list" });
  const rightPane = shell.createDiv({ cls: "wb-triage-right" });
  let isComposing = false;
  let searchTimer = null;
  const triggerSearch = () => {
    state.query = searchInput.value;
    if (searchTimer !== null) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      searchTimer = null;
      refreshListAndDetail();
    }, 100);
  };
  searchInput.addEventListener("compositionstart", () => {
    isComposing = true;
  });
  searchInput.addEventListener("compositionend", () => {
    isComposing = false;
    triggerSearch();
  });
  searchInput.addEventListener("input", () => {
    if (!isComposing) triggerSearch();
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.query) {
      state.query = "";
      searchInput.value = "";
      refreshListAndDetail();
    }
  });
  const hasActiveFilters = () => !!state.query.trim() || state.domain !== "all" || state.type !== "all" || state.selectedTags.length > 0 || state.timeRange !== "all";
  const renderFilterBar = () => {
    filterCard.empty();
    const row1 = filterCard.createDiv({ cls: "wb-exp-filter-row" });
    const domGroup = row1.createDiv({ cls: "wb-exp-pill-group" });
    for (const opt of buildDomainOptions(config)) {
      const btn = domGroup.createEl("button", {
        cls: `wb-filter-pill ${state.domain === opt.value ? "is-active" : ""}`,
        type: "button"
      });
      if (opt.tone) {
        btn.dataset.tone = opt.tone;
        btn.createSpan({ cls: "wb-ctx-dot" });
      }
      btn.createSpan({ text: opt.label });
      btn.onclick = () => {
        if (state.domain === opt.value) return;
        state.domain = opt.value;
        refreshAllPanes();
      };
    }
    row1.createSpan({ cls: "wb-exp-divider" });
    const typeGroup = row1.createDiv({ cls: "wb-exp-pill-group" });
    for (const opt of TYPE_OPTIONS) {
      const btn = typeGroup.createEl("button", {
        text: opt.label,
        cls: `wb-filter-pill ${state.type === opt.value ? "is-active" : ""}`,
        type: "button"
      });
      btn.onclick = () => {
        if (state.type === opt.value) return;
        state.type = opt.value;
        refreshAllPanes();
      };
    }
    const timeGroup = row1.createDiv({ cls: "wb-exp-time-group" });
    const fieldSel = timeGroup.createEl("select", { cls: "wb-inline-type-select", attr: { title: "\u65F6\u95F4\u7B5B\u9009\u4E0E\u6392\u5E8F\u5B57\u6BB5" } });
    for (const fo of [
      { value: "updated", label: "\u6309\u66F4\u65B0\u65F6\u95F4" },
      { value: "created", label: "\u6309\u521B\u5EFA\u65F6\u95F4" },
      { value: "verifiedAt", label: "\u6309\u6838\u9A8C\u65F6\u95F4" }
    ]) {
      const o = fieldSel.createEl("option", { value: fo.value, text: fo.label });
      if (fo.value === state.timeField) o.selected = true;
    }
    fieldSel.onchange = () => {
      state.timeField = fieldSel.value;
      refreshListAndDetail();
    };
    const rangeSel = timeGroup.createEl("select", { cls: "wb-inline-type-select", attr: { title: "\u65F6\u95F4\u8303\u56F4" } });
    for (const ro of [
      { value: "all", label: "\u5168\u90E8\u65F6\u95F4" },
      { value: "7d", label: "\u8FD1 7 \u5929" },
      { value: "30d", label: "\u8FD1 30 \u5929" },
      { value: "90d", label: "\u8FD1 90 \u5929" },
      { value: "overdue", label: "\u8D85\u671F\u672A\u6838\u9A8C" }
    ]) {
      const o = rangeSel.createEl("option", { value: ro.value, text: ro.label });
      if (ro.value === state.timeRange) o.selected = true;
    }
    rangeSel.onchange = () => {
      state.timeRange = rangeSel.value;
      refreshListAndDetail();
    };
    const sortSel = timeGroup.createEl("select", { cls: "wb-inline-type-select", attr: { title: "\u6392\u5E8F\u65B9\u5F0F" } });
    for (const so of [
      { value: "time_desc", label: "\u6700\u65B0\u4F18\u5148" },
      { value: "time_asc", label: "\u6700\u65E9\u4F18\u5148" },
      { value: "title_asc", label: "\u6807\u9898 A-Z" }
    ]) {
      const o = sortSel.createEl("option", { value: so.value, text: so.label });
      if (so.value === state.sort) o.selected = true;
    }
    sortSel.onchange = () => {
      state.sort = sortSel.value;
      refreshListAndDetail();
    };
    const domainScoped = state.domain === "all" ? formalDocs : formalDocs.filter((d) => d.domain === state.domain);
    const excludedTags = /* @__PURE__ */ new Set([...getConfiguredDomains(config), "\u7CFB\u7EDF", "project"]);
    const vocab = collectVaultTagVocabulary(domainScoped).filter((v) => !excludedTags.has(v.tag));
    if (vocab.length > 0 || state.selectedTags.length > 0) {
      const row2 = filterCard.createDiv({ cls: "wb-exp-tags-row" });
      const tagHead = row2.createDiv({ cls: "wb-exp-tags-head" });
      appendWbIcon(tagHead, "tag", "wb-svg-icon wb-svg-xs wb-inline-tag-ico");
      tagHead.createSpan({ text: "\u6807\u7B7E", cls: "wb-inline-label" });
      const modeBtn = tagHead.createEl("button", {
        text: state.tagMode === "AND" ? "AND \xB7 \u5168\u90E8\u6EE1\u8DB3" : "OR \xB7 \u4EFB\u4E00\u6EE1\u8DB3",
        cls: `wb-tag-mode-btn ${state.selectedTags.length >= 2 ? "is-highlight" : ""}`,
        type: "button",
        attr: { title: "\u70B9\u51FB\u5207\u6362\u591A\u6807\u7B7E\u7EC4\u5408\u903B\u8F91\uFF08AND / OR\uFF09" }
      });
      modeBtn.onclick = () => {
        state.tagMode = state.tagMode === "AND" ? "OR" : "AND";
        refreshAllPanes();
      };
      const tagListWrap = row2.createDiv({ cls: "wb-exp-tag-chips" });
      const visibleVocab = state.tagsExpanded ? vocab : vocab.slice(0, 14);
      const seen = /* @__PURE__ */ new Set();
      for (const selTag of state.selectedTags) {
        seen.add(selTag);
        const btn = tagListWrap.createEl("button", { cls: "wb-exp-tag-chip is-selected", type: "button" });
        btn.createSpan({ text: selTag });
        btn.createSpan({ text: "\xD7", cls: "wb-exp-tag-x" });
        btn.onclick = () => {
          state.selectedTags = state.selectedTags.filter((x) => x !== selTag);
          refreshAllPanes();
        };
      }
      for (const item of visibleVocab) {
        if (seen.has(item.tag)) continue;
        const btn = tagListWrap.createEl("button", { cls: "wb-exp-tag-chip", type: "button" });
        btn.createSpan({ text: item.tag });
        btn.createSpan({ text: String(item.count), cls: "wb-topic-cnt" });
        btn.onclick = () => {
          state.selectedTags = [...state.selectedTags, item.tag];
          refreshAllPanes();
        };
      }
      if (vocab.length > 14) {
        const moreBtn = tagListWrap.createEl("button", {
          text: state.tagsExpanded ? "\u6536\u8D77\u6807\u7B7E" : `+ \u5C55\u5F00\u5168\u90E8 (${vocab.length})`,
          cls: "wb-link-muted",
          type: "button"
        });
        moreBtn.onclick = () => {
          state.tagsExpanded = !state.tagsExpanded;
          renderFilterBar();
        };
      }
    }
  };
  const highlightActiveRow = () => {
    const rows = listWrap.querySelectorAll(".wb-triage-item");
    rows.forEach((el) => {
      el.toggleClass("is-active", el.dataset.path === state.selectedPath);
    });
  };
  const renderDetailPane = async (selected) => {
    const seq = ++detailSeq;
    rightPane.empty();
    if (!selected) {
      const zero = rightPane.createDiv({ cls: "wb-zero-state" });
      const iconCircle = zero.createDiv({ cls: "wb-zero-icon" });
      appendWbIcon(iconCircle, "search", "wb-svg-icon");
      zero.createEl("h3", { text: "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u77E5\u8BC6\u6587\u6863" });
      zero.createEl("p", { text: "\u53EF\u4EE5\u5C1D\u8BD5\u653E\u5BBD\u65F6\u95F4\u8303\u56F4\u3001\u5207\u6362\u4E3A OR \u6807\u7B7E\u5339\u914D\uFF0C\u6216\u6E05\u7A7A\u7B5B\u9009\u6761\u4EF6\u3002" });
      if (hasActiveFilters()) {
        const clearZeroBtn = zero.createEl("button", { text: "\u6E05\u7A7A\u5168\u90E8\u7B5B\u9009", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
        clearZeroBtn.onclick = () => {
          Object.assign(state, createDefaultExplorerState());
          searchInput.value = "";
          refreshAllPanes();
        };
      }
      return;
    }
    const metaBox = rightPane.createDiv({ cls: "wb-detail-meta" });
    metaBox.dataset.tone = selected.tone;
    metaBox.createDiv({ text: selected.path, cls: "wb-detail-path" });
    metaBox.createEl("h2", { text: selected.title, cls: "wb-detail-title" });
    const metaTagsRow = metaBox.createDiv({ cls: "wb-detail-tags" });
    const ctxPill = metaTagsRow.createSpan({ cls: "wb-ctx-pill" });
    ctxPill.createSpan({ cls: "wb-ctx-dot" });
    ctxPill.createSpan({ text: `${selected.domain} \xB7 ${selected.anchor}` });
    metaTagsRow.createSpan({ text: selected.reason, cls: `wb-reason-pill is-${selected.severity}` });
    metaTagsRow.createSpan({
      text: `\u66F4\u65B0\uFF1A${selected.updated} \xB7 \u521B\u5EFA\uFF1A${selected.created} \xB7 \u6838\u9A8C\uFF1A${selected.verifiedAt || "\u672A\u8BB0\u5F55"}`,
      cls: "wb-detail-meta-time"
    });
    renderInlineMetaEditor({
      app,
      metaBox,
      doc: selected,
      allDocs: docs,
      tagPickerOpen: state.tagPickerOpenPath === selected.path,
      onToggleTagPicker: () => {
        state.tagPickerOpenPath = state.tagPickerOpenPath === selected.path ? null : selected.path;
        renderDetailPane(selected);
      },
      onAfterMutate: () => {
        state.tagPickerOpenPath = null;
        callbacks.onMutated();
      }
    });
    const bodyEl = rightPane.createDiv({ cls: "wb-detail-body" });
    await renderDocMarkdownPreview({
      app,
      bodyEl,
      doc: selected,
      allDocs: docs,
      maxChars: 3200,
      getPreviewComponent: callbacks.getPreviewComponent,
      isStale: () => seq !== detailSeq,
      onSelectSibling: (r) => {
        if (currentMatched.some((m) => m.path === r.path)) {
          state.selectedPath = r.path;
          state.tagPickerOpenPath = null;
          highlightActiveRow();
          renderDetailPane(r);
        } else {
          app.workspace.getLeaf(false).openFile(r.file);
        }
      }
    });
    if (seq !== detailSeq) return;
    const sticky = rightPane.createDiv({ cls: "wb-sticky-action-bar" });
    const actLeft = sticky.createDiv({ cls: "wb-action-left" });
    const verifyBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-success", type: "button" });
    appendWbIcon(verifyBtn, "check-circle", "wb-svg-icon wb-svg-xs");
    verifyBtn.createSpan({ text: "\u786E\u8BA4\u4ECD\u6709\u6548" });
    verifyBtn.onclick = async () => {
      await verifyDocFreshness(app, selected.file);
      new import_obsidian5.Notice(`\u5DF2\u4FDD\u9C9C\u300C${selected.title}\u300D`);
      callbacks.onMutated();
    };
    const pinBtn = actLeft.createEl("button", {
      cls: `wb-btn wb-btn-sm ${selected.pinned ? "wb-btn-pinned" : ""}`,
      type: "button"
    });
    appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-xs");
    pinBtn.createSpan({ text: selected.pinned ? "\u5DF2\u7F6E\u9876" : "\u7F6E\u9876\u901F\u67E5" });
    pinBtn.onclick = async () => {
      await callbacks.onTogglePin(selected.file);
      callbacks.onMutated();
    };
    const copyBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
    appendWbIcon(copyBtn, "link", "wb-svg-icon wb-svg-xs");
    copyBtn.createSpan({ text: "\u590D\u5236\u53CC\u94FE" });
    copyBtn.onclick = async () => {
      const link = app.fileManager.generateMarkdownLink(selected.file, "");
      try {
        await navigator.clipboard.writeText(link);
        new import_obsidian5.Notice(`\u5DF2\u590D\u5236\u53CC\u94FE\uFF1A${link}`);
      } catch {
        new import_obsidian5.Notice(`\u53CC\u94FE\uFF1A${link}`);
      }
    };
    const openRawBtn = sticky.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
    appendWbIcon(openRawBtn, "edit", "wb-svg-icon wb-svg-xs");
    openRawBtn.createSpan({ text: "\u6253\u5F00\u5168\u6587" });
    openRawBtn.onclick = () => app.workspace.getLeaf(false).openFile(selected.file);
  };
  const refreshListAndDetail = () => {
    const prevScroll = listWrap.scrollTop;
    currentMatched = filterExplorerDocs(docs, state);
    countPill.setText(`${currentMatched.length} \u7BC7`);
    resetBtn.style.display = hasActiveFilters() ? "" : "none";
    const selected = currentMatched.find((d) => d.path === state.selectedPath) || currentMatched[0] || null;
    state.selectedPath = selected ? selected.path : null;
    listWrap.empty();
    if (!currentMatched.length) {
      listWrap.createDiv({ text: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6CA1\u6709\u5339\u914D\u7684\u6587\u6863", cls: "wb-triage-empty-col" });
    } else {
      const frag = document.createDocumentFragment();
      for (const d of currentMatched) {
        const row = createDiv({
          cls: `wb-triage-item ${selected?.path === d.path ? "is-active" : ""}`
        });
        row.dataset.tone = d.tone;
        row.dataset.path = d.path;
        row.onclick = () => {
          if (state.selectedPath === d.path) return;
          state.selectedPath = d.path;
          state.tagPickerOpenPath = null;
          highlightActiveRow();
          renderDetailPane(d);
        };
        const top = row.createDiv({ cls: "wb-triage-item-top" });
        const topLeft = top.createDiv({ cls: "wb-exp-item-badges" });
        topLeft.createSpan({ text: TYPE_LABEL[d.type] || d.type, cls: `wb-type-pill ${getTypePillModifier(d.type)}` });
        if (d.overdue) {
          topLeft.createSpan({ text: d.reason, cls: `wb-reason-pill is-${d.severity}` });
        }
        if (d.pinned) {
          const star = topLeft.createSpan({ cls: "wb-pin-star", attr: { title: "\u5DF2\u7F6E\u9876\u9AD8\u9891\u901F\u67E5" } });
          appendWbIcon(star, "star", "wb-svg-icon wb-svg-xs");
        }
        const tVal = getDocTimeValue(d, state.timeField);
        const tShort = tVal ? tVal.slice(5) : "\u672A\u8BB0\u5F55";
        top.createSpan({ text: `${TIME_FIELD_LABEL[state.timeField]} ${tShort}`, cls: "wb-recent-time" });
        row.createDiv({ text: d.title, cls: "wb-triage-item-title", attr: { title: d.title } });
        const metaLine = row.createDiv({ cls: "wb-exp-item-meta" });
        const ctx = metaLine.createSpan({ cls: "wb-ctx-pill is-bare" });
        ctx.createSpan({ cls: "wb-ctx-dot" });
        ctx.createSpan({ text: `${d.domain} \xB7 ${d.anchor}` });
        const subTags = d.tags.filter((t) => t !== d.domain && t !== "project").slice(0, 3);
        if (subTags.length) {
          const tagLine = row.createDiv({ cls: "wb-exp-item-tags" });
          for (const tg of subTags) {
            tagLine.createSpan({ text: `#${tg}`, cls: "wb-exp-mini-tag" });
          }
        }
        frag.appendChild(row);
      }
      listWrap.appendChild(frag);
    }
    if (prevScroll > 0) listWrap.scrollTop = prevScroll;
    renderDetailPane(selected);
  };
  const refreshAllPanes = () => {
    renderFilterBar();
    refreshListAndDetail();
  };
  refreshAllPanes();
}

// src/projectView.ts
var import_obsidian6 = require("obsidian");
function createDefaultProjectState(projectPath = "") {
  return {
    projectPath,
    typeFilter: "all",
    query: "",
    selectedDocPath: null,
    tagPickerOpenPath: null,
    showCompletedTodos: false
  };
}
function resolveCoverPath(app, config, domain, name, explicit) {
  if (explicit) {
    const norm = (0, import_obsidian6.normalizePath)(explicit);
    if (app.vault.getAbstractFileByPath(norm)) return norm;
  }
  const pool = config.projects.defaultCoversByDomain?.[domain] || [];
  if (!pool.length) return "";
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = hash * 31 + name.charCodeAt(i) >>> 0;
  return (0, import_obsidian6.normalizePath)(pool[hash % pool.length]);
}
function parseProjectTodos(filePath, label, content, heading) {
  const lines = content.split(/\r?\n/);
  const out = [];
  let inSection = false;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (/^##\s+/.test(ln)) {
      inSection = ln.replace(/^##\s+/, "").trim() === heading;
      continue;
    }
    if (!inSection) continue;
    const m = ln.match(/^\s*-\s+\[([ xX])\]\s+(.*)$/);
    if (m && m[2].trim()) {
      out.push({
        filePath,
        lineIndex: i,
        projectLabel: label,
        isWeekly: false,
        text: m[2].trim(),
        done: m[1].toLowerCase() === "x"
      });
    }
  }
  return out;
}
function extractProjectNarrativeMd(rawContent, todoHeading) {
  const body = stripFrontmatterBlock(rawContent);
  const lines = body.split(/\r?\n/);
  const kept = [];
  let skipping = false;
  for (const ln of lines) {
    if (/^#\s+/.test(ln)) {
      continue;
    }
    if (/^>\s*所属场景：/.test(ln.trim())) {
      continue;
    }
    if (/^##\s+/.test(ln)) {
      const h = ln.replace(/^##\s+/, "").trim();
      skipping = h === todoHeading || h.startsWith("\u5173\u8054\u6C89\u6DC0") || h === "\u672C\u5468\u5F85\u529E";
      if (!skipping) kept.push(ln);
      continue;
    }
    if (!skipping) {
      if (ln.includes(".base]]")) continue;
      kept.push(ln);
    }
  }
  return kept.join("\n").trim();
}
async function appendProjectProgressNote(app, file, text) {
  const today = formatToday();
  const bullet = `- **${today}**\uFF1A${text}`;
  await app.vault.process(file, (data) => {
    const candidates = ["## \u5F53\u524D\u8FDB\u5C55", "## \u5F53\u524D\u72B6\u6001"];
    for (const marker of candidates) {
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}

${bullet}`);
      }
    }
    const todoIdx = data.indexOf("## \u672C\u5468\u5F85\u529E");
    if (todoIdx >= 0) {
      return `${data.slice(0, todoIdx).trimEnd()}

## \u5F53\u524D\u8FDB\u5C55

${bullet}

${data.slice(todoIdx)}`;
    }
    return `${data.trimEnd()}

## \u5F53\u524D\u8FDB\u5C55

${bullet}
`;
  });
  await app.fileManager.processFrontMatter(file, (fm) => {
    fm.progress = text;
    fm.updated = today;
  });
}
function collectProjectRelatedDocs(app, projectFile, docs) {
  const projName = projectFile.basename;
  const resolved = app.metadataCache.resolvedLinks || {};
  const outgoingFromProject = resolved[projectFile.path] || {};
  return docs.filter((d) => d.path !== projectFile.path && d.status !== "archived").filter((d) => {
    if (d.anchor === projName) return true;
    const linksFromDoc = resolved[d.path] || {};
    if (linksFromDoc[projectFile.path] && linksFromDoc[projectFile.path] > 0) return true;
    if (outgoingFromProject[d.path] && outgoingFromProject[d.path] > 0) return true;
    return false;
  }).sort((a, b) => (b.updated || "").localeCompare(a.updated || "") || a.title.localeCompare(b.title));
}
function filterRelatedDocs(docs, state) {
  const q = state.query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  return docs.filter((d) => {
    if (state.typeFilter === "trouble") {
      if (d.type !== "troubleshoot" && d.type !== "pitfall") return false;
    } else if (state.typeFilter !== "all" && d.type !== state.typeFilter) {
      return false;
    }
    if (tokens.length) {
      const hay = [d.title, d.summary, TYPE_LABEL[d.type] || d.type, ...d.tags, ...d.entities].join(" ").toLowerCase();
      if (!tokens.every((tk) => hay.includes(tk))) return false;
    }
    return true;
  });
}
async function renderProjectSubView(ctx) {
  const { app, page, config, docs, state, callbacks } = ctx;
  const af = app.vault.getAbstractFileByPath(state.projectPath);
  if (!(af instanceof import_obsidian6.TFile)) {
    const emptyWrap = page.createDiv({ cls: "wb-zero-state" });
    emptyWrap.createEl("h3", { text: "\u672A\u627E\u5230\u5BF9\u5E94\u9879\u76EE\u4E13\u9898\u6587\u4EF6" });
    emptyWrap.createEl("p", { text: state.projectPath || "\u8DEF\u5F84\u4E3A\u7A7A" });
    const backBtn2 = emptyWrap.createEl("button", { text: "\u8FD4\u56DE\u5DE5\u4F5C\u53F0\u9996\u9875", cls: "wb-btn wb-btn-primary", type: "button" });
    backBtn2.onclick = () => callbacks.onBackHome();
    return;
  }
  const projectFile = af;
  const fm = app.metadataCache.getFileCache(projectFile)?.frontmatter || {};
  const domain = String(fm.domain || getPrimaryDomain(config));
  const tone = getDomainTone(domain, config);
  const priority = String(fm.priority || "P1");
  const status = String(fm.status || "active");
  const updated = String(fm.updated || formatToday()).slice(0, 10);
  const progress = String(fm.progress || fm.summary || "\u5F85\u8865\u5145\u5F53\u524D\u8FDB\u5C55").trim();
  const summary = String(fm.summary || "").trim();
  const staleDays = calcDaysAgo(updated) ?? 0;
  const staleLimit = config.projects.staleDaysThreshold || 14;
  const rawContent = await app.vault.cachedRead(projectFile);
  const todoHeading = config.todos.projectSectionHeading || "\u672C\u5468\u5F85\u529E";
  const todos = parseProjectTodos(projectFile.path, projectFile.basename, rawContent, todoHeading);
  const narrativeMd = extractProjectNarrativeMd(rawContent, todoHeading);
  const allRelated = collectProjectRelatedDocs(app, projectFile, docs);
  const strip = page.createDiv({ cls: "wb-sub-strip wb-proj-strip" });
  strip.dataset.tone = tone;
  const coverPath = resolveCoverPath(app, config, domain, projectFile.basename, String(fm.cover || ""));
  const coverFile = coverPath ? app.vault.getAbstractFileByPath(coverPath) : null;
  if (coverFile instanceof import_obsidian6.TFile) {
    const bgImg = strip.createEl("img", { cls: "wb-sub-strip-img" });
    bgImg.src = app.vault.getResourcePath(coverFile);
  }
  const stripInner = strip.createDiv({ cls: "wb-sub-strip-inner" });
  const stripLeft = stripInner.createDiv({ cls: "wb-sub-strip-left" });
  const backBtn = stripLeft.createEl("button", { cls: "wb-back-btn", type: "button" });
  appendWbIcon(backBtn, "arrow-left", "wb-svg-icon wb-svg-xs");
  backBtn.createSpan({ text: "\u5DE5\u4F5C\u53F0" });
  backBtn.onclick = () => callbacks.onBackHome();
  const titleWrap = stripLeft.createDiv({ cls: "wb-proj-title-wrap" });
  titleWrap.createSpan({ cls: "wb-ctx-dot" });
  titleWrap.createEl("h2", { text: projectFile.basename, cls: "wb-sub-title" });
  const domPill = stripLeft.createSpan({ cls: "wb-ctx-pill" });
  domPill.createSpan({ text: `${domain} \xB7 ${priority}` });
  const freshClass = staleDays >= staleLimit * 2 ? "is-urgent" : staleDays >= staleLimit ? "is-warn" : "is-ok";
  const freshText = status === "paused" ? "\u5DF2\u6682\u6302" : staleDays >= staleLimit ? `${staleDays}\u5929\u672A\u66F4` : `\u66F4\u65B0 ${updated.slice(5)}`;
  stripLeft.createSpan({ text: freshText, cls: `wb-reason-pill ${status === "paused" ? "is-muted" : freshClass}` });
  const stripRight = stripInner.createDiv({ cls: "wb-sub-strip-right" });
  const newNoteBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
  appendWbIcon(newNoteBtn, "plus", "wb-svg-icon wb-svg-xs");
  newNoteBtn.createSpan({ text: "\u65B0\u5EFA\u5173\u8054\u7B14\u8BB0" });
  newNoteBtn.onclick = () => callbacks.onNewProjectNote(domain, `[[20-Projects/${projectFile.basename}]]`);
  const editBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
  appendWbIcon(editBtn, "edit", "wb-svg-icon wb-svg-xs");
  editBtn.createSpan({ text: "\u6539\u8FDB\u5C55" });
  editBtn.onclick = () => callbacks.onEditProject(projectFile);
  const openSrcBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
  appendWbIcon(openSrcBtn, "external-link", "wb-svg-icon wb-svg-xs");
  openSrcBtn.createSpan({ text: "\u6253\u5F00\u539F\u6587" });
  openSrcBtn.onclick = () => app.workspace.getLeaf(false).openFile(projectFile);
  const overviewGrid = page.createDiv({ cls: "wb-proj-overview-grid" });
  const progCard = overviewGrid.createDiv({ cls: "wb-bento-card wb-proj-card" });
  progCard.dataset.tone = tone;
  const progHead = progCard.createDiv({ cls: "wb-bento-head" });
  const progTitle = progHead.createDiv({ cls: "wb-section-title is-primary" });
  appendWbIcon(progTitle, "layers", "wb-svg-icon wb-svg-sm wb-section-icon");
  progTitle.createSpan({ text: "\u5F53\u524D\u8FDB\u5C55\u4E0E\u6982\u89C8" });
  const quickProgToggle = progHead.createEl("button", { text: "+ \u8BB0\u4E00\u6761\u8FDB\u5C55", cls: "wb-link-action", type: "button" });
  const progCallout = progCard.createDiv({ cls: "wb-proj-progress-callout" });
  progCallout.createDiv({ text: progress, cls: "wb-proj-progress-main" });
  if (summary && summary !== progress) {
    progCallout.createDiv({ text: summary, cls: "wb-proj-progress-sub" });
  }
  const progFormHost = progCard.createDiv({ cls: "wb-proj-quick-form-host" });
  let progFormOpen = false;
  quickProgToggle.onclick = () => {
    progFormOpen = !progFormOpen;
    progFormHost.empty();
    if (!progFormOpen) return;
    const form = progFormHost.createEl("form", { cls: "wb-inline-todo-form" });
    const inp = form.createEl("input", {
      type: "text",
      cls: "wb-inline-input",
      attr: { placeholder: "\u8F93\u5165\u6700\u65B0\u8FDB\u5C55\uFF0C\u56DE\u8F66\u540C\u6B65\u5199\u5165\u300C\u5F53\u524D\u8FDB\u5C55\u300D\u4E0E YAML progress..." }
    });
    form.createEl("button", { text: "\u5199\u5165", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = inp.value.trim();
      if (!val) return;
      await appendProjectProgressNote(app, projectFile, val);
      new import_obsidian6.Notice(`\u5DF2\u8BB0\u5F55\u300C${projectFile.basename}\u300D\u6700\u65B0\u8FDB\u5C55`);
      callbacks.onMutated();
    };
    window.setTimeout(() => inp.focus(), 10);
  };
  const narrativeHost = progCard.createDiv({ cls: "wb-proj-narrative wb-detail-md markdown-rendered" });
  if (narrativeMd) {
    const narComp = callbacks.getNarrativeComponent();
    await import_obsidian6.MarkdownRenderer.render(app, narrativeMd, narrativeHost, projectFile.path, narComp);
  } else {
    narrativeHost.createDiv({ text: "\u6682\u65E0\u8BE6\u7EC6\u8FDB\u5C55\u8BB0\u5F55\uFF0C\u53EF\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C+ \u8BB0\u4E00\u6761\u8FDB\u5C55\u300D\u6216\u300C\u6253\u5F00\u539F\u6587\u300D\u8865\u5145\u3002", cls: "wb-muted-hint" });
  }
  const todoCard = overviewGrid.createDiv({ cls: "wb-bento-card wb-proj-card" });
  const openTodos = todos.filter((t) => !t.done);
  const doneTodos = todos.filter((t) => t.done);
  const todoHead = todoCard.createDiv({ cls: "wb-bento-head" });
  const todoTitle = todoHead.createDiv({ cls: "wb-section-title is-primary" });
  appendWbIcon(todoTitle, "check-circle", "wb-svg-icon wb-svg-sm wb-section-icon");
  todoTitle.createSpan({ text: "\u672C\u9879\u76EE\u5F85\u529E" });
  todoTitle.createSpan({ text: String(openTodos.length), cls: "wb-count-pill" });
  const todoFormHost = todoCard.createDiv({ cls: "wb-proj-quick-form-host" });
  let todoFormOpen = false;
  const addTodoBtn = todoHead.createEl("button", { text: "+ \u65B0\u589E\u5F85\u529E", cls: "wb-link-action", type: "button" });
  addTodoBtn.onclick = () => {
    todoFormOpen = !todoFormOpen;
    todoFormHost.empty();
    if (!todoFormOpen) return;
    const form = todoFormHost.createEl("form", { cls: "wb-inline-todo-form" });
    const inp = form.createEl("input", {
      type: "text",
      cls: "wb-inline-input",
      attr: { placeholder: "\u8F93\u5165\u672C\u9879\u76EE\u5F85\u529E\uFF0C\u56DE\u8F66\u5199\u5165 ## \u672C\u5468\u5F85\u529E..." }
    });
    form.createEl("button", { text: "\u6DFB\u52A0", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = inp.value.trim();
      if (!val) return;
      await callbacks.onAddTodo(projectFile.path, val);
      callbacks.onMutated();
    };
    window.setTimeout(() => inp.focus(), 10);
  };
  const todoList = todoCard.createDiv({ cls: "wb-todo-list wb-proj-todo-list" });
  const visibleTodos = state.showCompletedTodos ? [...openTodos, ...doneTodos] : openTodos;
  if (!visibleTodos.length) {
    todoList.createDiv({ text: "\u672C\u9879\u76EE\u5F53\u524D\u65E0\u672A\u5B8C\u6210\u5F85\u529E\u3002", cls: "wb-empty-state" });
  } else {
    for (const item of visibleTodos) {
      const row = todoList.createDiv({ cls: `wb-todo-item ${item.done ? "is-done" : ""}` });
      const checkBtn = row.createEl("button", {
        cls: "wb-todo-check",
        type: "button",
        attr: { title: "\u70B9\u51FB\u5207\u6362\u5B8C\u6210\u72B6\u6001" }
      });
      if (item.done) appendWbIcon(checkBtn, "check", "wb-svg-icon wb-svg-xs");
      checkBtn.onclick = async (e) => {
        e.stopPropagation();
        await callbacks.onToggleTodo(item);
        callbacks.onMutated();
      };
      const content = row.createDiv({ cls: "wb-todo-content" });
      content.createDiv({ cls: "wb-todo-desc", text: item.text, attr: { title: item.text } });
      const hoverActs = row.createDiv({ cls: "wb-row-hover-actions" });
      const logBtn = hoverActs.createEl("button", {
        cls: "wb-micro-btn",
        type: "button",
        attr: { title: "\u5E26 HH:MM \u8BB0\u5165\u4ECA\u65E5\u65E5\u8BB0\u5DE5\u4F5C\u6D41\u6C34" }
      });
      appendWbIcon(logBtn, "zap", "wb-svg-icon wb-svg-xs");
      logBtn.createSpan({ text: "\u8BB0\u6D41\u6C34" });
      logBtn.onclick = async (e) => {
        e.stopPropagation();
        await callbacks.onQuickLog(`[${projectFile.basename}] ${item.text}`);
      };
    }
  }
  if (doneTodos.length > 0) {
    const foot = todoCard.createDiv({ cls: "wb-todo-done-toggle" });
    const toggleBtn = foot.createEl("button", {
      text: state.showCompletedTodos ? `\u6536\u8D77\u5DF2\u5B8C\u6210 (${doneTodos.length})` : `\u67E5\u770B\u5DF2\u5B8C\u6210 (${doneTodos.length})`,
      cls: "wb-link-muted",
      type: "button"
    });
    toggleBtn.onclick = () => {
      state.showCompletedTodos = !state.showCompletedTodos;
      callbacks.onMutated();
    };
  }
  const relSec = page.createEl("section", { cls: "wb-section wb-section-last" });
  const relHead = relSec.createDiv({ cls: "wb-section-head wb-proj-rel-head" });
  const relTitle = relHead.createDiv({ cls: "wb-section-title is-primary" });
  appendWbIcon(relTitle, "book-open", "wb-svg-icon wb-svg-sm wb-section-icon");
  relTitle.createSpan({ text: "\u672C\u4E13\u9898\u5173\u8054\u6C89\u6DC0" });
  const relCountPill = relTitle.createSpan({ text: String(allRelated.length), cls: "wb-count-pill" });
  const relToolbar = relHead.createDiv({ cls: "wb-section-actions wb-proj-rel-toolbar" });
  const typePillsHost = relToolbar.createDiv({ cls: "wb-exp-pill-group" });
  const searchBox = relToolbar.createDiv({ cls: "wb-inline-search wb-proj-search" });
  appendWbIcon(searchBox, "search", "wb-svg-icon wb-svg-xs wb-inline-search-icon");
  const searchInput = searchBox.createEl("input", {
    type: "search",
    cls: "wb-inline-search-input",
    value: state.query,
    attr: { placeholder: "\u5728\u672C\u4E13\u9898\u6C89\u6DC0\u4E2D\u7B5B\u9009..." }
  });
  const clearBtn = searchBox.createEl("button", {
    cls: "wb-inline-search-clear",
    type: "button",
    attr: { "aria-label": "\u6E05\u7A7A" }
  });
  appendWbIcon(clearBtn, "x", "wb-svg-icon wb-svg-xs");
  clearBtn.style.display = state.query ? "inline-flex" : "none";
  const expLink = relToolbar.createEl("button", { text: "\u9AD8\u7EA7\u901F\u67E5\u53F0 \u203A", cls: "wb-link-muted", type: "button" });
  expLink.onclick = () => callbacks.onOpenExplorer(domain, projectFile.basename);
  const shell = relSec.createDiv({ cls: "wb-triage-shell wb-proj-md-shell" });
  const leftCol = shell.createDiv({ cls: "wb-triage-left" });
  const listEl = leftCol.createDiv({ cls: "wb-triage-list" });
  const rightCol = shell.createDiv({ cls: "wb-triage-right" });
  let detailRenderSeq = 0;
  const renderTypePills = () => {
    typePillsHost.empty();
    const troubleCnt = allRelated.filter((d) => d.type === "troubleshoot" || d.type === "pitfall").length;
    const archCnt = allRelated.filter((d) => d.type === "knowledge").length;
    const sopCnt = allRelated.filter((d) => d.type === "reference").length;
    const decCnt = allRelated.filter((d) => d.type === "decision").length;
    const defs = [
      ["all", "\u5168\u90E8", allRelated.length],
      ["trouble", "\u6392\u969C/\u8E29\u5751", troubleCnt],
      ["knowledge", "\u67B6\u6784", archCnt],
      ["reference", "SOP", sopCnt],
      ["decision", "\u51B3\u7B56", decCnt]
    ];
    for (const [val, label, cnt] of defs) {
      if (val !== "all" && cnt === 0) continue;
      const btn = typePillsHost.createEl("button", {
        cls: `wb-filter-pill ${state.typeFilter === val ? "is-active" : ""}`,
        type: "button"
      });
      btn.createSpan({ text: `${label} ${cnt}` });
      btn.onclick = () => {
        state.typeFilter = val;
        renderTypePills();
        refreshListAndDetail();
      };
    }
  };
  const renderDetail = async (selected) => {
    const seq = ++detailRenderSeq;
    rightCol.empty();
    if (!selected) {
      const zero = rightCol.createDiv({ cls: "wb-zero-state" });
      const iconBox = zero.createDiv({ cls: "wb-zero-icon" });
      appendWbIcon(iconBox, "book-open", "wb-svg-icon");
      zero.createEl("h3", { text: allRelated.length ? "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u5339\u914D\u6587\u6863" : "\u672C\u4E13\u9898\u6682\u65E0\u5173\u8054\u6C89\u6DC0" });
      zero.createEl("p", {
        text: allRelated.length ? "\u53EF\u4EE5\u5207\u6362\u4E0A\u65B9\u4F53\u88C1\u80F6\u56CA\u6216\u6E05\u7A7A\u641C\u7D22\u8BCD\u3002" : "\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C+ \u65B0\u5EFA\u5173\u8054\u7B14\u8BB0\u300D\uFF0C\u6216\u5728\u4EFB\u610F\u77E5\u8BC6\u6587\u6863\u7684 Frontmatter \u4E2D\u5173\u8054\u672C\u4E13\u9898\u5373\u53EF\u81EA\u52A8\u6C47\u805A\u4E8E\u6B64\u3002"
      });
      if (!allRelated.length) {
        const createBtn = zero.createEl("button", { text: "+ \u65B0\u5EFA\u5173\u8054\u7B14\u8BB0", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
        createBtn.onclick = () => callbacks.onNewProjectNote(domain, `[[20-Projects/${projectFile.basename}]]`);
      }
      return;
    }
    const metaBox = rightCol.createDiv({ cls: "wb-detail-meta" });
    metaBox.dataset.tone = selected.tone;
    metaBox.createDiv({ text: selected.path, cls: "wb-detail-path" });
    metaBox.createEl("h3", { text: selected.title, cls: "wb-detail-title" });
    const tagsRow = metaBox.createDiv({ cls: "wb-detail-tags" });
    tagsRow.createSpan({ text: TYPE_LABEL[selected.type] || selected.type, cls: `wb-type-pill ${getTypePillModifier(selected.type)}` });
    tagsRow.createSpan({ text: selected.reason, cls: `wb-reason-pill is-${selected.severity}` });
    tagsRow.createSpan({ text: `\u66F4\u65B0 ${selected.updated}`, cls: "wb-detail-meta-time" });
    if (selected.verifiedAt) {
      tagsRow.createSpan({ text: `\xB7 \u6838\u9A8C ${selected.verifiedAt}`, cls: "wb-detail-meta-time" });
    }
    renderInlineMetaEditor({
      app,
      metaBox,
      doc: selected,
      allDocs: docs,
      tagPickerOpen: state.tagPickerOpenPath === selected.path,
      onToggleTagPicker: () => {
        state.tagPickerOpenPath = state.tagPickerOpenPath === selected.path ? null : selected.path;
        renderDetail(selected);
      },
      onAfterMutate: () => {
        state.tagPickerOpenPath = null;
        callbacks.onMutated();
      }
    });
    const bodyEl = rightCol.createDiv({ cls: "wb-detail-body" });
    await renderDocMarkdownPreview({
      app,
      bodyEl,
      doc: selected,
      allDocs: docs,
      maxChars: 4200,
      getPreviewComponent: callbacks.getPreviewComponent,
      isStale: () => seq !== detailRenderSeq,
      onSelectSibling: (r) => {
        if (allRelated.some((x) => x.path === r.path)) {
          state.selectedDocPath = r.path;
          state.tagPickerOpenPath = null;
          updateActiveListRow(r.path);
          renderDetail(r);
        } else {
          app.workspace.getLeaf(false).openFile(r.file);
        }
      }
    });
    if (seq !== detailRenderSeq) return;
    const actionBar = rightCol.createDiv({ cls: "wb-sticky-action-bar" });
    const leftActs = actionBar.createDiv({ cls: "wb-action-left" });
    if (selected.zone === "formal" && selected.status !== "superseded" && selected.status !== "archived") {
      const verifyBtn = leftActs.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-success", type: "button" });
      appendWbIcon(verifyBtn, "check-circle", "wb-svg-icon wb-svg-xs");
      verifyBtn.createSpan({ text: "\u786E\u8BA4\u4ECD\u6709\u6548" });
      verifyBtn.onclick = async () => {
        await verifyDocFreshness(app, selected.file);
        new import_obsidian6.Notice(`\u5DF2\u4FDD\u9C9C\u300C${selected.title}\u300D`);
        callbacks.onMutated();
      };
    }
    const pinBtn = leftActs.createEl("button", {
      cls: `wb-btn wb-btn-sm ${selected.pinned ? "wb-btn-pinned" : ""}`,
      type: "button"
    });
    appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-xs");
    pinBtn.createSpan({ text: selected.pinned ? "\u5DF2\u7F6E\u9876\u901F\u67E5" : "\u7F6E\u9876\u901F\u67E5" });
    pinBtn.onclick = async () => {
      await callbacks.onTogglePin(selected.file);
      callbacks.onMutated();
    };
    const copyBtn = leftActs.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
    appendWbIcon(copyBtn, "link", "wb-svg-icon wb-svg-xs");
    copyBtn.createSpan({ text: "\u590D\u5236\u53CC\u94FE" });
    copyBtn.onclick = async () => {
      const link = app.fileManager.generateMarkdownLink(selected.file, "");
      try {
        await navigator.clipboard.writeText(link);
        new import_obsidian6.Notice(`\u5DF2\u590D\u5236\u53CC\u94FE\uFF1A${link}`);
      } catch {
        new import_obsidian6.Notice(`\u53CC\u94FE\uFF1A${link}`);
      }
    };
    const openBtn = actionBar.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
    appendWbIcon(openBtn, "external-link", "wb-svg-icon wb-svg-xs");
    openBtn.createSpan({ text: "\u6253\u5F00\u5168\u6587" });
    openBtn.onclick = () => app.workspace.getLeaf(false).openFile(selected.file);
  };
  const updateActiveListRow = (activePath) => {
    const prev = listEl.querySelector(".wb-triage-item.is-active");
    if (prev) prev.removeClass("is-active");
    const items = listEl.querySelectorAll(".wb-triage-item");
    items.forEach((el) => {
      if (el.dataset.path === activePath) {
        el.addClass("is-active");
      }
    });
  };
  const refreshListAndDetail = () => {
    const filtered = filterRelatedDocs(allRelated, state);
    relCountPill.setText(filtered.length === allRelated.length ? String(allRelated.length) : `${filtered.length}/${allRelated.length}`);
    if (!filtered.length) {
      state.selectedDocPath = null;
    } else if (!state.selectedDocPath || !filtered.some((d) => d.path === state.selectedDocPath)) {
      state.selectedDocPath = filtered[0].path;
    }
    const selected = filtered.find((d) => d.path === state.selectedDocPath) || null;
    listEl.empty();
    if (!filtered.length) {
      listEl.createDiv({ text: "\u6682\u65E0\u5339\u914D\u6587\u6863", cls: "wb-triage-empty-col" });
    } else {
      const frag = document.createDocumentFragment();
      for (const doc of filtered) {
        const item = document.createElement("div");
        item.className = `wb-triage-item ${doc.path === selected?.path ? "is-active" : ""}`;
        item.dataset.tone = doc.tone;
        item.dataset.path = doc.path;
        const top = item.createDiv({ cls: "wb-triage-item-top" });
        const badges = top.createDiv({ cls: "wb-exp-item-badges" });
        badges.createSpan({ text: TYPE_LABEL[doc.type] || doc.type, cls: `wb-type-pill ${getTypePillModifier(doc.type)}` });
        if (doc.overdue) {
          badges.createSpan({ text: doc.reason, cls: `wb-reason-pill is-${doc.severity}` });
        }
        top.createSpan({ text: doc.updated.slice(5), cls: "wb-recent-time" });
        item.createDiv({ text: doc.title, cls: "wb-triage-item-title", attr: { title: doc.title } });
        if (doc.tags.length) {
          const tagsMini = item.createDiv({ cls: "wb-exp-item-tags" });
          doc.tags.slice(0, 3).forEach((tg) => tagsMini.createSpan({ text: `#${tg}`, cls: "wb-exp-mini-tag" }));
        }
        item.onclick = () => {
          if (state.selectedDocPath === doc.path) return;
          state.selectedDocPath = doc.path;
          state.tagPickerOpenPath = null;
          updateActiveListRow(doc.path);
          renderDetail(doc);
        };
        frag.appendChild(item);
      }
      listEl.appendChild(frag);
    }
    renderDetail(selected);
  };
  let composing = false;
  let searchTimer = null;
  const scheduleSearch = () => {
    clearBtn.style.display = searchInput.value ? "inline-flex" : "none";
    if (searchTimer !== null) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      searchTimer = null;
      state.query = searchInput.value;
      refreshListAndDetail();
    }, 80);
  };
  searchInput.addEventListener("compositionstart", () => {
    composing = true;
  });
  searchInput.addEventListener("compositionend", () => {
    composing = false;
    scheduleSearch();
  });
  searchInput.addEventListener("input", () => {
    if (!composing) scheduleSearch();
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchInput.value = "";
      state.query = "";
      clearBtn.style.display = "none";
      refreshListAndDetail();
      searchInput.blur();
    }
  });
  clearBtn.onclick = () => {
    searchInput.value = "";
    state.query = "";
    clearBtn.style.display = "none";
    refreshListAndDetail();
    searchInput.focus();
  };
  renderTypePills();
  refreshListAndDetail();
}

// src/view.ts
var WORKBENCH_VIEW_TYPE = "workbench-home-view";
var WorkbenchHomeView = class extends import_obsidian7.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.route = "home";
    this.showCompletedTodos = false;
    this.inlineTodoOpen = false;
    this.renderSeq = 0;
    this.triageState = {
      tab: "focus",
      expanded: false,
      selectedPath: null,
      reviewedCount: 0,
      goal: 3,
      supersedeOpenPath: null,
      tagPickerOpenPath: null
    };
    this.explorerState = createDefaultExplorerState();
    this.projectState = createDefaultProjectState();
    this.docsCache = null;
    this.lastGovernedDocs = [];
    this.previewComp = null;
    this.narrativeComp = null;
    this.keydownHandler = null;
    this.plugin = plugin;
  }
  getViewType() {
    return WORKBENCH_VIEW_TYPE;
  }
  getDisplayText() {
    if (this.route === "triage") return "\u5DE5\u4F5C\u53F0 \xB7 \u664B\u5347\u4E0E\u4FDD\u9C9C";
    if (this.route === "explorer") return "\u5DE5\u4F5C\u53F0 \xB7 \u77E5\u8BC6\u901F\u67E5\u53F0";
    if (this.route === "project") {
      const name = this.projectState.projectPath.split("/").pop()?.replace(/\.md$/i, "") || "\u9879\u76EE\u4E13\u9898";
      return `\u5DE5\u4F5C\u53F0 \xB7 ${name}`;
    }
    return "\u5DE5\u4F5C\u53F0";
  }
  getIcon() {
    return "home";
  }
  async onOpen() {
    this.keydownHandler = (e) => this.handleKeydown(e);
    document.addEventListener("keydown", this.keydownHandler);
    await this.render();
  }
  async onClose() {
    if (this.keydownHandler) {
      document.removeEventListener("keydown", this.keydownHandler);
      this.keydownHandler = null;
    }
    this.resetPreviewComponent();
    this.resetNarrativeComponent();
    this.docsCache = null;
  }
  invalidateCache() {
    this.docsCache = null;
  }
  resetPreviewComponent() {
    if (this.previewComp) {
      this.previewComp.unload();
      this.previewComp = null;
    }
  }
  resetNarrativeComponent() {
    if (this.narrativeComp) {
      this.narrativeComp.unload();
      this.narrativeComp = null;
    }
  }
  getFreshPreviewComponent() {
    this.resetPreviewComponent();
    const comp = new import_obsidian7.Component();
    comp.load();
    this.previewComp = comp;
    return comp;
  }
  getFreshNarrativeComponent() {
    this.resetNarrativeComponent();
    const comp = new import_obsidian7.Component();
    comp.load();
    this.narrativeComp = comp;
    return comp;
  }
  getGovernedDocs(config, allMdFiles) {
    if (this.docsCache) return this.docsCache;
    const files = allMdFiles || this.app.vault.getMarkdownFiles();
    this.docsCache = collectAllGovernedDocs(this.app, files, config);
    return this.docsCache;
  }
  async openTriageRoute(tab = "focus") {
    this.route = "triage";
    this.triageState.tab = tab;
    this.triageState.expanded = false;
    this.triageState.supersedeOpenPath = null;
    this.triageState.tagPickerOpenPath = null;
    this.triageState.selectedPath = null;
    await this.render();
  }
  async openHomeRoute() {
    this.route = "home";
    await this.render();
  }
  async openExplorerRoute(preset) {
    this.route = "explorer";
    this.explorerState = { ...createDefaultExplorerState(), ...preset || {} };
    await this.render();
  }
  async openProjectRoute(projectPath) {
    this.route = "project";
    this.projectState = createDefaultProjectState(projectPath);
    await this.render();
  }
  async handleKeydown(e) {
    if (this.route !== "triage") return;
    if (this.app.workspace.activeLeaf !== this.leaf) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
      return;
    }
    if (e.key.toLowerCase() === "v" && this.triageState.selectedPath) {
      const doc = this.lastGovernedDocs.find((d) => d.path === this.triageState.selectedPath);
      if (doc && doc.zone === "formal" && doc.status !== "superseded" && doc.status !== "archived") {
        e.preventDefault();
        await verifyDocFreshness(this.app, doc.file);
        this.triageState.reviewedCount += 1;
        new import_obsidian7.Notice(`\u5DF2\u4FDD\u9C9C\u300C${doc.title}\u300D\uFF08${this.triageState.reviewedCount}/${this.triageState.goal}\uFF09`);
        this.invalidateCache();
        await this.render();
      }
    }
  }
  async safeRender() {
    const root = this.containerEl.children[1];
    const activeEl = document.activeElement;
    if (root && activeEl instanceof HTMLElement && root.contains(activeEl) && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT")) {
      return;
    }
    await this.render();
  }
  async render() {
    const seq = ++this.renderSeq;
    const config = this.plugin.config;
    const root = this.containerEl.children[1];
    const allMdFiles = this.route === "home" || !this.docsCache ? this.app.vault.getMarkdownFiles() : void 0;
    const governedDocs = this.getGovernedDocs(config, allMdFiles);
    this.lastGovernedDocs = governedDocs;
    if (this.route === "triage") {
      if (seq !== this.renderSeq) return;
      root.empty();
      root.addClass("wb-root");
      const shell2 = root.createDiv({ cls: "wb-shell" });
      const page2 = shell2.createDiv({ cls: "wb-page wb-page-compact" });
      await renderTriageSubView({
        app: this.app,
        page: page2,
        config,
        docs: governedDocs,
        state: this.triageState,
        callbacks: {
          onBackHome: () => {
            this.resetPreviewComponent();
            this.route = "home";
            this.render();
          },
          onOpenIngestModal: () => {
            new IngestModal(this.app, config, () => {
              this.invalidateCache();
              this.render();
            }).open();
          },
          onOpenBaseFallback: () => {
            this.openTarget(config.quickActions.promotionBase || "00-Meta/Bases/\u664B\u5347\u4E0E\u4FDD\u9C9C\u603B\u89C8.base");
          },
          onMutated: () => {
            this.invalidateCache();
            this.render();
          },
          getPreviewComponent: () => this.getFreshPreviewComponent()
        }
      });
      return;
    }
    if (this.route === "explorer") {
      if (seq !== this.renderSeq) return;
      root.empty();
      root.addClass("wb-root");
      const shell2 = root.createDiv({ cls: "wb-shell" });
      const page2 = shell2.createDiv({ cls: "wb-page wb-page-compact" });
      await renderExplorerSubView({
        app: this.app,
        page: page2,
        config,
        docs: governedDocs,
        state: this.explorerState,
        callbacks: {
          onBackHome: () => {
            this.resetPreviewComponent();
            this.route = "home";
            this.render();
          },
          onOpenBaseFallback: () => {
            this.openTarget(config.recentEdits.moreTarget);
          },
          onTogglePin: async (file) => {
            await this.plugin.togglePinFile(file);
          },
          onMutated: () => {
            this.invalidateCache();
            this.render();
          },
          getPreviewComponent: () => this.getFreshPreviewComponent()
        }
      });
      return;
    }
    if (this.route === "project") {
      if (seq !== this.renderSeq) return;
      root.empty();
      root.addClass("wb-root");
      const shell2 = root.createDiv({ cls: "wb-shell" });
      const page2 = shell2.createDiv({ cls: "wb-page wb-page-compact" });
      await renderProjectSubView({
        app: this.app,
        page: page2,
        config,
        docs: governedDocs,
        state: this.projectState,
        callbacks: {
          onBackHome: () => {
            this.resetPreviewComponent();
            this.resetNarrativeComponent();
            this.route = "home";
            this.render();
          },
          onOpenExplorer: (domain, query) => {
            this.resetPreviewComponent();
            this.resetNarrativeComponent();
            this.openExplorerRoute({ domain, query });
          },
          onEditProject: (file) => {
            new EditProjectModal(this.app, file, config, () => {
              this.invalidateCache();
              this.render();
            }).open();
          },
          onNewProjectNote: (domain, projectLink) => {
            new NewNoteModal(
              this.app,
              config,
              () => {
                this.invalidateCache();
                this.render();
              },
              domain,
              projectLink
            ).open();
          },
          onTogglePin: async (file) => {
            await this.plugin.togglePinFile(file);
          },
          onToggleTodo: async (item) => {
            await this.toggleTodoItem(item);
          },
          onAddTodo: async (projectPath, text) => {
            await this.addTodoItem(config, projectPath, text);
          },
          onQuickLog: async (text) => {
            await this.plugin.appendDailyQuickLog(text);
          },
          onMutated: () => {
            this.invalidateCache();
            this.render();
          },
          getPreviewComponent: () => this.getFreshPreviewComponent(),
          getNarrativeComponent: () => this.getFreshNarrativeComponent()
        }
      });
      return;
    }
    this.resetPreviewComponent();
    this.resetNarrativeComponent();
    const mdFiles = allMdFiles || this.app.vault.getMarkdownFiles();
    const activeProjects = this.getActiveProjects(config, mdFiles);
    const [allTodos, prevWeekPending] = await Promise.all([
      this.collectTodos(config, activeProjects),
      this.findPrevWeekPendingTodos(config)
    ]);
    if (seq !== this.renderSeq) return;
    const prevScrollTop = root.scrollTop;
    root.empty();
    root.addClass("wb-root");
    const shell = root.createDiv({ cls: "wb-shell" });
    const page = shell.createDiv({ cls: "wb-page wb-page-compact" });
    const pendingDocs = getTriageQueue(governedDocs, "focus");
    const urgentPending = pendingDocs.some((d) => d.severity === "urgent");
    this.renderHeader(page, config, pendingDocs.length, urgentPending);
    this.renderProjectsSection(page, config, activeProjects);
    const twoCol = page.createDiv({ cls: "wb-two-col" });
    this.renderTodosColumn(twoCol, config, activeProjects, allTodos, prevWeekPending);
    this.renderRecentColumn(twoCol, config, mdFiles);
    this.renderEntriesSection(page, config, governedDocs);
    if (config.shelf.enabled) {
      this.renderShelfStrip(page, config, mdFiles);
    }
    if (prevScrollTop > 0) {
      root.scrollTop = prevScrollTop;
    }
  }
  renderHeader(page, config, pendingCount, urgentPending) {
    const header = page.createDiv({ cls: "wb-header" });
    const left = header.createDiv({ cls: "wb-header-left" });
    const hour = (/* @__PURE__ */ new Date()).getHours();
    const greetWord = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    left.createEl("h1", { text: `${greetWord}, ${config.userName}.`, cls: "wb-greeting" });
    if (config.showDateBadge) {
      const now = /* @__PURE__ */ new Date();
      const weekdays = ["\u661F\u671F\u65E5", "\u661F\u671F\u4E00", "\u661F\u671F\u4E8C", "\u661F\u671F\u4E09", "\u661F\u671F\u56DB", "\u661F\u671F\u4E94", "\u661F\u671F\u516D"];
      const badge = left.createDiv({ cls: "wb-date-badge" });
      badge.createSpan({ cls: "wb-date-dot" });
      badge.createSpan({ text: `${now.getMonth() + 1}\u6708${now.getDate()}\u65E5 ${weekdays[now.getDay()]}` });
    }
    const actions = header.createDiv({ cls: "wb-header-actions" });
    const dailyBtn = actions.createEl("button", { cls: "wb-btn wb-btn-primary", type: "button" });
    appendWbIcon(dailyBtn, "calendar", "wb-svg-icon wb-svg-sm");
    dailyBtn.createSpan({ text: "\u4ECA\u65E5\u65E5\u8BB0" });
    dailyBtn.onclick = () => this.openOrCreateDailyNote();
    const newBtn = actions.createEl("button", { cls: "wb-btn", type: "button" });
    appendWbIcon(newBtn, "plus", "wb-svg-icon wb-svg-sm");
    newBtn.createSpan({ text: "\u65B0\u5EFA\u7B14\u8BB0" });
    newBtn.onclick = () => new NewNoteModal(this.app, config, () => this.render()).open();
    const triageBtn = actions.createEl("button", {
      cls: `wb-btn ${pendingCount > 0 ? "wb-btn-attention" : ""}`,
      type: "button",
      attr: { title: "\u8FDB\u5165\u664B\u5347\u4E0E\u4FDD\u9C9C\u5DE5\u4F5C\u53F0\uFF08\u5904\u7406\u5F85\u664B\u5347\u8349\u7A3F\u4E0E\u8D85\u671F\u6587\u6863\uFF09" }
    });
    appendWbIcon(triageBtn, "shield", "wb-svg-icon wb-svg-sm");
    triageBtn.createSpan({ text: "\u664B\u5347\u4E0E\u4FDD\u9C9C" });
    triageBtn.createSpan({
      text: String(pendingCount),
      cls: `wb-badge-count ${pendingCount === 0 ? "is-zero" : urgentPending ? "is-urgent" : ""}`
    });
    triageBtn.onclick = () => this.openTriageRoute("focus");
    const toolBtn = actions.createEl("button", {
      cls: "wb-btn wb-btn-ghost",
      type: "button",
      attr: { title: "\u6253\u5F00\u53F3\u4FA7\u5DE5\u5177\u62BD\u5C49" }
    });
    appendWbIcon(toolBtn, "sliders", "wb-svg-icon wb-svg-sm");
    toolBtn.createSpan({ text: "\u5DE5\u5177" });
    toolBtn.onclick = () => this.plugin.openDrawer();
  }
  renderProjectsSection(page, config, activeProjects) {
    const sec = page.createEl("section", { cls: "wb-section" });
    const head = sec.createDiv({ cls: "wb-section-head" });
    const titleWrap = head.createDiv({ cls: "wb-section-title is-primary" });
    appendWbIcon(titleWrap, "layers", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleWrap.createSpan({ text: "\u9879\u76EE\u52A8\u6001" });
    titleWrap.createSpan({ text: String(activeProjects.length), cls: "wb-count-pill" });
    const acts = head.createDiv({ cls: "wb-section-actions" });
    const newProjBtn = acts.createEl("button", { text: "+ \u65B0\u5EFA\u4E13\u9898", cls: "wb-link-action", type: "button" });
    newProjBtn.onclick = () => new NewProjectModal(this.app, config, () => this.render()).open();
    const allBtn = acts.createEl("button", { text: "\u67E5\u770B\u5168\u90E8 \u203A", cls: "wb-link-muted", type: "button" });
    allBtn.onclick = () => this.openTarget(config.projects.viewAllTarget);
    const grid = sec.createDiv({ cls: "wb-projects-grid" });
    const displayList = activeProjects.slice(0, config.projects.limit);
    if (!displayList.length) {
      grid.createDiv({ text: "\u6682\u65E0\u5728\u63A8\u4E13\u9898\uFF0C\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C+ \u65B0\u5EFA\u4E13\u9898\u300D\u521B\u5EFA\u3002", cls: "wb-empty-state" });
      return;
    }
    const staleDaysLimit = config.projects.staleDaysThreshold || 14;
    for (const file of displayList) {
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter || {};
      const domain = String(fm.domain || getPrimaryDomain(config));
      const rawUpdated = String(fm.updated || formatToday());
      const shortDate = rawUpdated.length >= 10 ? rawUpdated.slice(5, 10).replace(/-/g, "/") : rawUpdated.replace(/-/g, "/");
      const progress = String(fm.progress || fm.summary || "\u5F85\u8865\u5145\u5F53\u524D\u8FDB\u5C55");
      const staleDays = calcDaysAgo(rawUpdated) ?? 0;
      const tone = getDomainTone(domain, config);
      const card = grid.createDiv({ cls: "wb-project-card" });
      card.dataset.tone = tone;
      card.onclick = () => this.openProjectRoute(file.path);
      const coverWrap = card.createDiv({ cls: "wb-project-cover" });
      const coverPath = this.resolveProjectCoverPath(config, domain, file.basename, String(fm.cover || ""));
      const normalized = coverPath ? (0, import_obsidian7.normalizePath)(coverPath) : "";
      const coverFile = normalized ? this.app.vault.getAbstractFileByPath(normalized) : null;
      if (coverFile instanceof import_obsidian7.TFile) {
        const img = coverWrap.createEl("img", { cls: "wb-cover-img", attr: { loading: "lazy", decoding: "async" } });
        img.src = this.app.vault.getResourcePath(coverFile);
        img.alt = file.basename;
      } else {
        coverWrap.addClass(`wb-cover-fallback-${tone}`);
      }
      if (staleDays >= staleDaysLimit) {
        coverWrap.createSpan({
          text: `${staleDays}\u5929\u672A\u66F4`,
          cls: `wb-stale-chip ${staleDays >= staleDaysLimit * 2 ? "is-urgent" : ""}`
        });
      }
      const editBtn = coverWrap.createEl("button", { cls: "wb-project-edit-btn", type: "button" });
      appendWbIcon(editBtn, "edit", "wb-svg-icon wb-svg-xs");
      editBtn.createSpan({ text: "\u6539\u8FDB\u5C55" });
      editBtn.onclick = (e) => {
        e.stopPropagation();
        new EditProjectModal(this.app, file, config, () => this.render()).open();
      };
      const body = card.createDiv({ cls: "wb-project-body" });
      const topRow = body.createDiv({ cls: "wb-project-top-row" });
      const nameWrap = topRow.createDiv({ cls: "wb-project-name-wrap" });
      nameWrap.createSpan({ cls: "wb-ctx-dot", attr: { title: domain } });
      nameWrap.createDiv({ text: file.basename, cls: "wb-project-name", attr: { title: file.basename } });
      topRow.createDiv({ text: shortDate, cls: "wb-project-date" });
      body.createDiv({ text: progress, cls: "wb-project-progress", attr: { title: progress } });
    }
  }
  renderTodosColumn(container, config, activeProjects, allTodos, prevWeekPending) {
    const card = container.createDiv({ cls: "wb-bento-card" });
    const openTodos = allTodos.filter((t) => !t.done);
    const doneTodos = allTodos.filter((t) => t.done);
    const head = card.createDiv({ cls: "wb-bento-head" });
    const titleEl = head.createDiv({ cls: "wb-section-title is-primary" });
    appendWbIcon(titleEl, "check-circle", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleEl.createSpan({ text: "\u672C\u5468\u5F85\u529E" });
    titleEl.createSpan({ text: `${openTodos.length}`, cls: "wb-count-pill" });
    const acts = head.createDiv({ cls: "wb-section-actions" });
    if (prevWeekPending.length > 0) {
      const rollBtn = acts.createEl("button", { cls: "wb-link-action wb-rollover-btn", type: "button" });
      appendWbIcon(rollBtn, "rotate-cw", "wb-svg-icon wb-svg-xs");
      rollBtn.createSpan({ text: `\u6EDA\u5B58\u4E0A\u5468 (${prevWeekPending.length})` });
      rollBtn.onclick = async () => {
        await this.rolloverPrevWeekTodos(config, prevWeekPending);
        await this.render();
      };
    }
    if (config.todos.allowInlineCreate) {
      const addBtn = acts.createEl("button", { text: "+ \u65B0\u589E", cls: "wb-link-action", type: "button" });
      addBtn.onclick = () => {
        this.inlineTodoOpen = !this.inlineTodoOpen;
        this.render();
      };
    }
    const weeklyBtn = acts.createEl("button", { text: "\u5468\u8BB0 \u203A", cls: "wb-link-muted", type: "button" });
    weeklyBtn.onclick = () => this.openOrCreateWeeklyNote(config);
    if (this.inlineTodoOpen) {
      const form = card.createEl("form", { cls: "wb-inline-todo-form" });
      const sel = form.createEl("select", { cls: "wb-inline-select" });
      activeProjects.forEach((p) => sel.createEl("option", { value: p.path, text: p.basename }));
      sel.createEl("option", { value: "__weekly__", text: "\u672C\u5468\u6742\u9879\uFF08\u5468\u8BB0\uFF09" });
      const inp = form.createEl("input", {
        type: "text",
        cls: "wb-inline-input",
        attr: { placeholder: "\u8F93\u5165\u5F85\u529E\uFF0C\u56DE\u8F66\u539F\u5B50\u5199\u5165\u5BF9\u5E94\u4E13\u9898\u6216\u5468\u8BB0\u6742\u9879..." }
      });
      form.createEl("button", { text: "\u6DFB\u52A0", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
      form.onsubmit = async (e) => {
        e.preventDefault();
        const text = inp.value.trim();
        if (!text) return;
        await this.addTodoItem(config, sel.value, text);
        this.inlineTodoOpen = false;
        await this.render();
      };
      window.setTimeout(() => inp.focus(), 10);
    }
    const listEl = card.createDiv({ cls: "wb-todo-list" });
    const visible = this.showCompletedTodos ? [...openTodos, ...doneTodos] : openTodos.slice(0, config.todos.visibleLimit || 5);
    if (!visible.length) {
      listEl.createDiv({ text: "\u672C\u5468\u672A\u5B8C\u6210\u5F85\u529E\u5DF2\u5168\u90E8\u6E05\u96F6\u3002", cls: "wb-empty-state" });
    } else {
      for (const item of visible) {
        const row = listEl.createDiv({ cls: `wb-todo-item ${item.done ? "is-done" : ""}` });
        const checkBtn = row.createEl("button", {
          cls: "wb-todo-check",
          type: "button",
          attr: { title: "\u70B9\u51FB\u5706\u5708\u5207\u6362\u5B8C\u6210\u72B6\u6001", "aria-label": "\u52FE\u9009\u5F85\u529E" }
        });
        if (item.done) {
          appendWbIcon(checkBtn, "check", "wb-svg-icon wb-svg-xs");
        }
        checkBtn.onclick = async (e) => {
          e.stopPropagation();
          await this.toggleTodoItem(item);
          await this.render();
        };
        const content = row.createDiv({ cls: "wb-todo-content" });
        const descEl = content.createDiv({
          cls: "wb-todo-desc",
          text: item.text,
          attr: { title: "\u70B9\u51FB\u6253\u5F00\u6E90\u6587\u4EF6\u67E5\u770B\u6216\u7F16\u8F91" }
        });
        descEl.onclick = async () => {
          const f = this.app.vault.getAbstractFileByPath(item.filePath);
          if (f instanceof import_obsidian7.TFile) await this.app.workspace.getLeaf(false).openFile(f);
        };
        const projEl = content.createDiv({ cls: "wb-todo-project", text: item.projectLabel });
        projEl.onclick = async () => {
          const f = this.app.vault.getAbstractFileByPath(item.filePath);
          if (f instanceof import_obsidian7.TFile) await this.app.workspace.getLeaf(false).openFile(f);
        };
        const hoverActions = row.createDiv({ cls: "wb-row-hover-actions" });
        const logBtn = hoverActions.createEl("button", {
          cls: "wb-micro-btn",
          type: "button",
          attr: { title: "\u5E26 HH:MM \u8BB0\u5165\u4ECA\u65E5\u65E5\u8BB0\u5DE5\u4F5C\u6D41\u6C34" }
        });
        appendWbIcon(logBtn, "zap", "wb-svg-icon wb-svg-xs");
        logBtn.createSpan({ text: "\u8BB0\u6D41\u6C34" });
        logBtn.onclick = async (e) => {
          e.stopPropagation();
          await this.plugin.appendDailyQuickLog(`[${item.projectLabel}] ${item.text}`);
        };
      }
    }
    if (doneTodos.length > 0) {
      const foot = card.createDiv({ cls: "wb-todo-done-toggle" });
      const toggleBtn = foot.createEl("button", {
        text: this.showCompletedTodos ? `\u6536\u8D77\u5DF2\u5B8C\u6210 (${doneTodos.length})` : `\u5DF2\u5B8C\u6210\u6C89\u5E95\u9879 (${doneTodos.length})`,
        cls: "wb-link-muted",
        type: "button"
      });
      toggleBtn.onclick = () => {
        this.showCompletedTodos = !this.showCompletedTodos;
        this.render();
      };
    }
  }
  renderRecentColumn(container, config, allMdFiles) {
    const card = container.createDiv({ cls: "wb-bento-card" });
    const head = card.createDiv({ cls: "wb-bento-head" });
    const titleEl = head.createDiv({ cls: "wb-section-title is-primary" });
    appendWbIcon(titleEl, "clock", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleEl.createSpan({ text: "\u6700\u8FD1\u7F16\u8F91" });
    const moreBtn = head.createEl("button", { text: "\u901F\u67E5\u53F0 \u203A", cls: "wb-link-muted", type: "button" });
    moreBtn.onclick = () => this.openExplorerRoute();
    const excludes = config.recentEdits.excludes || [];
    const recentFiles = allMdFiles.filter((f) => !excludes.some((ex) => f.path.startsWith(ex))).filter((f) => f.name !== "README.md" && f.path !== "00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md").sort((a, b) => b.stat.mtime - a.stat.mtime).slice(0, Math.min(config.recentEdits.limit || 4, 5));
    const listEl = card.createDiv({ cls: "wb-recent-list" });
    for (const f of recentFiles) {
      const meta = evaluateDocMeta(this.app, f, config);
      const row = listEl.createDiv({ cls: "wb-recent-item" });
      row.dataset.tone = meta.tone;
      row.onclick = () => this.app.workspace.getLeaf(false).openFile(f);
      const main = row.createDiv({ cls: "wb-recent-main" });
      main.createDiv({ text: f.basename, cls: "wb-recent-title", attr: { title: f.path } });
      const ctxRow = main.createDiv({ cls: "wb-recent-ctx" });
      const ctxPill = ctxRow.createSpan({ cls: "wb-ctx-pill" });
      ctxPill.createSpan({ cls: "wb-ctx-dot" });
      ctxPill.createSpan({ text: `${meta.domain} \xB7 ${meta.anchor}` });
      const typeLabel = TYPE_LABEL[meta.type] || meta.type;
      ctxRow.createSpan({ text: typeLabel, cls: `wb-type-pill ${getTypePillModifier(meta.type)}` });
      const right = row.createDiv({ cls: "wb-recent-right" });
      const hoverActions = right.createDiv({ cls: "wb-row-hover-actions" });
      const copyBtn = hoverActions.createEl("button", {
        cls: "wb-micro-btn",
        type: "button",
        attr: { title: "\u590D\u5236\u6807\u51C6\u53CC\u94FE\u5230\u526A\u8D34\u677F" }
      });
      appendWbIcon(copyBtn, "link", "wb-svg-icon wb-svg-xs");
      copyBtn.onclick = async (e) => {
        e.stopPropagation();
        const link = this.app.fileManager.generateMarkdownLink(f, "");
        try {
          await navigator.clipboard.writeText(link);
          new import_obsidian7.Notice(`\u5DF2\u590D\u5236\u53CC\u94FE\uFF1A${link}`);
        } catch {
          new import_obsidian7.Notice(`\u53CC\u94FE\uFF1A${link}`);
        }
      };
      const pinBtn = hoverActions.createEl("button", {
        cls: `wb-micro-btn wb-micro-pin ${meta.pinned ? "is-pinned" : ""}`,
        type: "button",
        attr: { title: meta.pinned ? "\u5DF2\u7F6E\u9876\u9AD8\u9891\u901F\u67E5\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : "\u7F6E\u9876\u5230\u9AD8\u9891\u901F\u67E5" }
      });
      appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-xs");
      pinBtn.onclick = async (e) => {
        e.stopPropagation();
        await this.plugin.togglePinFile(f);
      };
      right.createSpan({ text: this.formatRelativeTime(f.stat.mtime), cls: "wb-recent-time" });
    }
  }
  renderEntriesSection(page, config, governedDocs) {
    const sec = page.createEl("section", { cls: "wb-section" });
    const head = sec.createDiv({ cls: "wb-section-head wb-entries-head" });
    const titleWrap = head.createDiv({ cls: "wb-section-title" });
    appendWbIcon(titleWrap, "compass", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleWrap.createSpan({ text: "\u6309\u57DF\u4E0E\u4E3B\u9898\u68C0\u7D22" });
    const rightActs = head.createDiv({ cls: "wb-section-actions wb-entries-actions" });
    const searchBox = rightActs.createDiv({ cls: "wb-inline-search" });
    appendWbIcon(searchBox, "search", "wb-svg-icon wb-svg-xs wb-inline-search-icon");
    const searchInput = searchBox.createEl("input", {
      type: "search",
      cls: "wb-inline-search-input",
      attr: { placeholder: "\u641C\u6807\u9898\u3001\u6807\u7B7E\u3001\u4E3B\u9898\u6216\u6392\u969C\u2026" }
    });
    const clearBtn = searchBox.createEl("button", {
      cls: "wb-inline-search-clear",
      type: "button",
      attr: { "aria-label": "\u6E05\u7A7A\u68C0\u7D22" }
    });
    appendWbIcon(clearBtn, "x", "wb-svg-icon wb-svg-xs");
    clearBtn.style.display = "none";
    const idxBtn = rightActs.createEl("button", { text: "\u9AD8\u7EA7\u901F\u67E5\u53F0 \u203A", cls: "wb-link-action", type: "button" });
    idxBtn.onclick = () => this.openExplorerRoute({ query: searchInput.value.trim() });
    const resultsEl = sec.createDiv({ cls: "wb-search-results" });
    resultsEl.style.display = "none";
    const grid = sec.createDiv({ cls: "wb-entries-grid" });
    const formalDocs = governedDocs.filter((d) => d.zone === "formal" && d.status !== "archived");
    const renderSearchResults = (raw) => {
      const q = raw.trim().toLowerCase();
      clearBtn.style.display = q ? "inline-flex" : "none";
      if (!q) {
        resultsEl.empty();
        resultsEl.style.display = "none";
        grid.style.display = "";
        return;
      }
      const tokens = q.split(/\s+/).filter(Boolean);
      const matched = formalDocs.filter((d) => {
        const hay = [d.title, d.domain, d.anchor, TYPE_LABEL[d.type] || d.type, d.summary, ...d.tags, ...d.entities].join(" ").toLowerCase();
        return tokens.every((tk) => hay.includes(tk));
      }).sort((a, b) => (b.updated || "").localeCompare(a.updated || "")).slice(0, 8);
      resultsEl.empty();
      resultsEl.style.display = "flex";
      grid.style.display = "none";
      if (!matched.length) {
        resultsEl.createDiv({ text: `\u672A\u627E\u5230\u5339\u914D\u300C${raw.trim()}\u300D\u7684\u77E5\u8BC6\u6587\u6863`, cls: "wb-empty-state" });
        return;
      }
      for (const doc of matched) {
        const row = resultsEl.createDiv({ cls: "wb-search-result-row" });
        row.dataset.tone = doc.tone;
        row.onclick = () => this.app.workspace.getLeaf(false).openFile(doc.file);
        const left = row.createDiv({ cls: "wb-search-result-left" });
        left.createSpan({ cls: "wb-ctx-dot" });
        left.createSpan({ text: doc.title, cls: "wb-search-result-title" });
        const ctxPill = left.createSpan({ cls: "wb-ctx-pill" });
        ctxPill.createSpan({ text: `${doc.domain} \xB7 ${doc.anchor}` });
        left.createSpan({ text: TYPE_LABEL[doc.type] || doc.type, cls: `wb-type-pill ${getTypePillModifier(doc.type)}` });
        row.createSpan({ text: doc.updated.slice(5), cls: "wb-recent-time" });
      }
    };
    let homeComposing = false;
    let homeSearchTimer = null;
    const scheduleHomeSearch = () => {
      if (homeSearchTimer !== null) window.clearTimeout(homeSearchTimer);
      homeSearchTimer = window.setTimeout(() => {
        homeSearchTimer = null;
        renderSearchResults(searchInput.value);
      }, 80);
    };
    searchInput.addEventListener("compositionstart", () => {
      homeComposing = true;
    });
    searchInput.addEventListener("compositionend", () => {
      homeComposing = false;
      scheduleHomeSearch();
    });
    searchInput.addEventListener("input", () => {
      if (!homeComposing) scheduleHomeSearch();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchInput.value = "";
        renderSearchResults("");
        searchInput.blur();
      } else if (e.key === "Enter") {
        const first = resultsEl.querySelector(".wb-search-result-row");
        if (first) first.click();
      }
    });
    clearBtn.onclick = () => {
      searchInput.value = "";
      renderSearchResults("");
      searchInput.focus();
    };
    const groups = config.entryGroups || [];
    for (const grp of groups) {
      const tone = getDomainTone(grp.domain, config);
      const iconName = grp.icon || getDomainIcon(grp.domain, config);
      const domDocs = governedDocs.filter((d) => d.domain === grp.domain && d.zone === "formal" && d.status === "active");
      const anchorCounts = /* @__PURE__ */ new Map();
      for (const d of domDocs) {
        if (!d.anchor || d.anchor === "\u672A\u5F52\u7C7B") continue;
        anchorCounts.set(d.anchor, (anchorCounts.get(d.anchor) || 0) + 1);
      }
      const topAnchors = Array.from(anchorCounts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4);
      const card = grid.createDiv({ cls: "wb-entry-card" });
      card.dataset.tone = tone;
      const gHead = card.createDiv({ cls: "wb-entry-head" });
      const headLeft = gHead.createDiv({ cls: "wb-entry-head-left" });
      const badge = headLeft.createSpan({ cls: "wb-entry-icon-badge" });
      appendWbIcon(badge, iconName, "wb-svg-icon wb-svg-xs");
      headLeft.createSpan({ text: grp.title, cls: "wb-entry-title" });
      if (grp.hubTarget) {
        const hubBtn = gHead.createEl("button", {
          text: "\u603B\u89C8 \u203A",
          cls: "wb-link-muted",
          type: "button",
          attr: { title: grp.hubTarget }
        });
        hubBtn.onclick = () => this.openTarget(grp.hubTarget);
      }
      const topicsWrap = card.createDiv({ cls: "wb-entry-topics" });
      if (topAnchors.length) {
        for (const [anc, cnt] of topAnchors) {
          const chip = topicsWrap.createEl("button", { cls: "wb-topic-chip", type: "button" });
          chip.createSpan({ text: anc });
          chip.createSpan({ text: String(cnt), cls: "wb-topic-cnt" });
          chip.onclick = () => {
            const projFile = this.app.vault.getAbstractFileByPath((0, import_obsidian7.normalizePath)(`${config.projects.folder}/${anc}.md`));
            if (projFile instanceof import_obsidian7.TFile) {
              this.openProjectRoute(projFile.path);
            } else {
              this.openExplorerRoute({ domain: grp.domain, query: anc });
            }
          };
        }
      } else {
        topicsWrap.createSpan({ text: "\u6682\u65E0\u5F52\u5C5E\u4E13\u9898", cls: "wb-muted-hint" });
      }
      const foot = card.createDiv({ cls: "wb-entry-foot" });
      const troubleBtn = foot.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
      appendWbIcon(troubleBtn, "search", "wb-svg-icon wb-svg-xs");
      troubleBtn.createSpan({ text: "\u6392\u969C\u4E0E\u8E29\u5751" });
      troubleBtn.onclick = () => this.openExplorerRoute({ domain: grp.domain, type: "trouble" });
      const sopBtn = foot.createEl("button", { text: "SOP \u203A", cls: "wb-link-muted", type: "button" });
      sopBtn.onclick = () => this.openExplorerRoute({ domain: grp.domain, type: "reference" });
    }
  }
  renderShelfStrip(page, config, allMdFiles) {
    const excludes = config.recentEdits.excludes || ["50-Agent-Context/", "00-Meta/Assets/", "70-Templates/", "60-Runtime/"];
    const pinnedFiles = allMdFiles.filter((f) => !excludes.some((ex) => f.path.startsWith(ex))).filter((f) => this.app.metadataCache.getFileCache(f)?.frontmatter?.pinned === true).sort((a, b) => b.stat.mtime - a.stat.mtime).slice(0, config.shelf.limit || 6);
    const sec = page.createEl("section", { cls: "wb-section wb-section-last" });
    const wrap = sec.createDiv({ cls: "wb-shelf-wrap" });
    const label = wrap.createDiv({ cls: "wb-shelf-label" });
    const starWrap = label.createSpan({ cls: "wb-pin-star" });
    appendWbIcon(starWrap, "star", "wb-svg-icon wb-svg-xs");
    label.createSpan({ text: config.shelf.title || "\u9AD8\u9891\u901F\u67E5" });
    const bar = wrap.createDiv({ cls: "wb-shelf-bar" });
    if (!pinnedFiles.length) {
      bar.createSpan({ text: "\u5728\u4EFB\u610F\u7B14\u8BB0\u53F3\u4E0A\u89D2\u70B9\u661F\u6807\u5373\u53EF\u7F6E\u9876\u5230\u6B64\u5904", cls: "wb-muted-hint" });
    } else {
      for (const f of pinnedFiles) {
        const fm = this.app.metadataCache.getFileCache(f)?.frontmatter || {};
        const domain = String(fm.domain || "\u7CFB\u7EDF");
        const tone = getDomainTone(domain, config);
        const chip = bar.createEl("button", { cls: "wb-shelf-chip", type: "button", attr: { title: f.path } });
        chip.dataset.tone = tone;
        chip.createSpan({ cls: "wb-ctx-dot" });
        chip.createSpan({ text: f.basename, cls: "wb-shelf-chip-text" });
        chip.onclick = () => this.app.workspace.getLeaf(false).openFile(f);
      }
    }
    const allBtn = wrap.createEl("button", { text: "\u5168\u90E8 \u203A", cls: "wb-link-muted", type: "button" });
    allBtn.onclick = () => this.openTarget(config.shelf.viewAllTarget);
  }
  // =========================================================
  // Data Helpers & Atomic File Writers
  // =========================================================
  getActiveProjects(config, allMdFiles) {
    const prefix = `${config.projects.folder}/`;
    const statuses = new Set(config.projects.statusFilter || ["active"]);
    return allMdFiles.filter((f) => f.path.startsWith(prefix)).filter((f) => {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      return fm?.type === "project" && statuses.has(String(fm?.status || ""));
    }).sort((a, b) => {
      const ua = String(this.app.metadataCache.getFileCache(a)?.frontmatter?.updated || "");
      const ub = String(this.app.metadataCache.getFileCache(b)?.frontmatter?.updated || "");
      return ub.localeCompare(ua) || b.stat.mtime - a.stat.mtime;
    });
  }
  resolveProjectCoverPath(config, domain, name, explicit) {
    if (explicit) {
      const norm = (0, import_obsidian7.normalizePath)(explicit);
      if (this.app.vault.getAbstractFileByPath(norm)) return norm;
    }
    const pool = config.projects.defaultCoversByDomain?.[domain] || [];
    if (!pool.length) return "";
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = hash * 31 + name.charCodeAt(i) >>> 0;
    return (0, import_obsidian7.normalizePath)(pool[hash % pool.length]);
  }
  async collectTodos(config, activeProjects) {
    const projHeading = config.todos.projectSectionHeading || "\u672C\u5468\u5F85\u529E";
    const projResults = await Promise.all(
      activeProjects.map(async (pf) => {
        const content = await this.app.vault.cachedRead(pf);
        return this.parseSectionTodos(pf.path, pf.basename, false, content, projHeading);
      })
    );
    const items = projResults.flat();
    const weekPath = `${config.todos.weeklyFolder}/${getISOWeekString()}.md`;
    const wf = this.app.vault.getAbstractFileByPath(weekPath);
    if (wf instanceof import_obsidian7.TFile) {
      const content = await this.app.vault.cachedRead(wf);
      items.push(...this.parseSectionTodos(wf.path, "\u672C\u5468\u6742\u9879\uFF08\u5468\u8BB0\uFF09", true, content, config.todos.weeklySectionHeading || "\u672C\u5468\u6742\u9879\u5F85\u529E"));
    }
    return items;
  }
  parseSectionTodos(filePath, label, isWeekly, content, heading) {
    const lines = content.split(/\r?\n/);
    const out = [];
    let inSection = false;
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (/^##\s+/.test(ln)) {
        inSection = ln.replace(/^##\s+/, "").trim() === heading;
        continue;
      }
      if (!inSection) continue;
      const m = ln.match(/^\s*-\s+\[([ xX])\]\s+(.*)$/);
      if (m && m[2].trim()) {
        out.push({
          filePath,
          lineIndex: i,
          projectLabel: label,
          isWeekly,
          text: m[2].trim(),
          done: m[1].toLowerCase() === "x"
        });
      }
    }
    return out;
  }
  async findPrevWeekPendingTodos(config) {
    const prevDate = new Date(Date.now() - 7 * 864e5);
    const prevPath = `${config.todos.weeklyFolder}/${getISOWeekString(prevDate)}.md`;
    const pf = this.app.vault.getAbstractFileByPath(prevPath);
    if (!(pf instanceof import_obsidian7.TFile)) return [];
    const content = await this.app.vault.cachedRead(pf);
    return this.parseSectionTodos(pf.path, "\u4E0A\u5468\u6742\u9879", true, content, config.todos.weeklySectionHeading || "\u672C\u5468\u6742\u9879\u5F85\u529E").filter((t) => !t.done).map((t) => t.text);
  }
  async rolloverPrevWeekTodos(config, texts) {
    const wf = await this.ensureWeeklyNote(config);
    const heading = config.todos.weeklySectionHeading || "\u672C\u5468\u6742\u9879\u5F85\u529E";
    await this.app.vault.process(wf, (data) => {
      const existing = new Set(this.parseSectionTodos(wf.path, "", true, data, heading).map((t) => t.text));
      const toAdd = texts.filter((t) => !existing.has(t));
      if (!toAdd.length) return data;
      const block = toAdd.map((t) => `- [ ] ${t}`).join("\n");
      const marker = `## ${heading}`;
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}

${block}`);
      }
      return `${data.trimEnd()}

${marker}

${block}
`;
    });
    new import_obsidian7.Notice(`\u5DF2\u6EDA\u5B58 ${texts.length} \u6761\u4E0A\u5468\u672A\u5B8C\u6742\u9879\u5F85\u529E\u5230\u672C\u5468\u5468\u8BB0`);
  }
  async toggleTodoItem(item) {
    const f = this.app.vault.getAbstractFileByPath(item.filePath);
    if (!(f instanceof import_obsidian7.TFile)) return;
    let toggled = false;
    await this.app.vault.process(f, (data) => {
      const lines = data.split(/\r?\n/);
      const isExpectedLine = (ln) => {
        const m = ln.match(/^\s*-\s+\[([ xX])\]\s+(.*)$/);
        return !!m && m[2].trim() === item.text;
      };
      let idx = item.lineIndex;
      if (idx < 0 || idx >= lines.length || !isExpectedLine(lines[idx])) {
        idx = lines.findIndex((ln) => isExpectedLine(ln));
      }
      if (idx >= 0) {
        lines[idx] = item.done ? lines[idx].replace(/-\s+\[[xX]\]/, "- [ ]") : lines[idx].replace(/-\s+\[ \]/, "- [x]");
        toggled = true;
      }
      return lines.join("\n");
    });
    if (toggled) {
      new import_obsidian7.Notice(item.done ? `\u5DF2\u8FD8\u539F\u4E3A\u672A\u5B8C\u6210\uFF1A${item.projectLabel}` : `\u5DF2\u5B8C\u6210\u5E76\u6C89\u5E95\uFF1A${item.projectLabel}`);
    } else {
      new import_obsidian7.Notice("\u672A\u5728\u6E90\u6587\u4EF6\u4E2D\u5B9A\u4F4D\u5230\u8BE5\u5F85\u529E\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5");
    }
  }
  async addTodoItem(config, targetKey, text) {
    let file;
    let heading;
    if (targetKey === "__weekly__") {
      file = await this.ensureWeeklyNote(config);
      heading = config.todos.weeklySectionHeading || "\u672C\u5468\u6742\u9879\u5F85\u529E";
    } else {
      const f = this.app.vault.getAbstractFileByPath(targetKey);
      if (!(f instanceof import_obsidian7.TFile)) return;
      file = f;
      heading = config.todos.projectSectionHeading || "\u672C\u5468\u5F85\u529E";
    }
    await this.app.vault.process(file, (data) => {
      const marker = `## ${heading}`;
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}

- [ ] ${text}`);
      }
      return `${data.trimEnd()}

${marker}

- [ ] ${text}
`;
    });
    new import_obsidian7.Notice(`\u5DF2\u539F\u5B50\u5199\u5165\u300C${file.basename}\u300D## ${heading}`);
  }
  async openOrCreateDailyNote() {
    const f = await this.plugin.ensureDailyNote();
    await this.app.workspace.getLeaf(false).openFile(f);
  }
  async ensureWeeklyNote(config) {
    const wk = getISOWeekString();
    const folder = config.todos.weeklyFolder;
    const path = `${folder}/${wk}.md`;
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian7.TFile) return existing;
    await ensureFolder(this.app, folder);
    const content = `---
type: weekly
updated: "${formatToday()}"
tags:
  - weekly
---

# ${wk} \u6BCF\u5468\u5468\u8BB0

## \u672C\u5468\u4E13\u9898\u8FDB\u5C55\u5FEB\u7167

## ${config.todos.weeklySectionHeading || "\u672C\u5468\u6742\u9879\u5F85\u529E"}

`;
    return await this.app.vault.create(path, content);
  }
  async openOrCreateWeeklyNote(config) {
    const f = await this.ensureWeeklyNote(config);
    await this.app.workspace.getLeaf(false).openFile(f);
  }
  async openTarget(target) {
    if (!target) return;
    if (target === "action:open-ingest-modal") {
      new IngestModal(this.app, this.plugin.config, () => this.render()).open();
      return;
    }
    await this.plugin.openVaultTarget(target);
  }
  formatRelativeTime(mtime) {
    const diffMin = Math.max(0, Math.floor((Date.now() - mtime) / 6e4));
    if (diffMin < 1) return "\u521A\u521A";
    if (diffMin < 60) return `${diffMin}\u5206\u949F\u524D`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}\u5C0F\u65F6\u524D`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay === 1) return "\u6628\u5929";
    return `${diffDay}\u5929\u524D`;
  }
};

// src/main.ts
var CONFIG_PATH = "00-Meta/workbench-config.json";
var WorkbenchHomePlugin = class extends import_obsidian8.Plugin {
  constructor() {
    super(...arguments);
    this.config = DEFAULT_CONFIG;
    this.pluginData = { viewCounts: {}, shelfCollapsed: false };
    this.refreshTimer = null;
    this.saveDataTimer = null;
    this.injectedByView = /* @__PURE__ */ new WeakMap();
    this.injectedButtons = /* @__PURE__ */ new Set();
    // 全局单例右侧工具抽屉（挂载于 document.body）
    this.drawerOverlayEl = null;
    this.drawerInputEl = null;
    this.drawerEscHandler = null;
    this.drawerOpen = false;
  }
  async onload() {
    await Promise.all([this.loadPluginState(), this.reloadConfig()]);
    this.registerView(WORKBENCH_VIEW_TYPE, (leaf) => new WorkbenchHomeView(leaf, this));
    this.addRibbonIcon("home", "\u6253\u5F00\u5DE5\u7A0B\u5DE5\u4F5C\u53F0", () => {
      this.activateWorkbench();
    });
    this.addCommand({
      id: "open-workbench-home",
      name: "\u6253\u5F00\u5DE5\u7A0B\u5DE5\u4F5C\u53F0",
      callback: () => this.activateWorkbench()
    });
    this.addCommand({
      id: "open-workbench-drawer",
      name: "\u6253\u5F00\u5DE5\u4F5C\u53F0\u53F3\u4FA7\u5DE5\u5177\u62BD\u5C49",
      callback: () => this.openDrawer()
    });
    this.addCommand({
      id: "open-workbench-triage",
      name: "\u6253\u5F00\u664B\u5347\u4E0E\u4FDD\u9C9C\u5DE5\u4F5C\u53F0",
      callback: async () => {
        this.closeDrawer();
        await this.activateWorkbench();
        const leaf = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE)[0];
        if (leaf?.view instanceof WorkbenchHomeView) {
          await leaf.view.openTriageRoute("focus");
        }
      }
    });
    this.addCommand({
      id: "open-workbench-explorer",
      name: "\u6253\u5F00\u77E5\u8BC6\u4E0E\u6392\u969C\u901F\u67E5\u53F0",
      callback: async () => {
        this.closeDrawer();
        await this.activateWorkbench();
        const leaf = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE)[0];
        if (leaf?.view instanceof WorkbenchHomeView) {
          await leaf.view.openExplorerRoute();
        }
      }
    });
    this.addCommand({
      id: "open-workbench-ingest",
      name: "\u6253\u5F00\u6807\u51C6\u5BFC\u5165\u4E0E\u6536\u4EF6\u7BB1\u8F6C\u6B63",
      callback: () => {
        this.closeDrawer();
        new IngestModal(this.app, this.config, () => this.scheduleRefresh()).open();
      }
    });
    this.addCommand({
      id: "toggle-pin-to-shelf",
      name: "\u7F6E\u9876/\u53D6\u6D88\u7F6E\u9876\u5F53\u524D\u7B14\u8BB0\u5230\u9AD8\u9891\u901F\u67E5",
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(import_obsidian8.MarkdownView);
        if (!view?.file) return false;
        if (!checking) this.togglePinFile(view.file);
        return true;
      }
    });
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        if (leaf) this.attachHeaderActions(leaf);
      })
    );
    this.registerEvent(
      this.app.workspace.on("file-open", (file) => {
        const active = this.app.workspace.activeLeaf;
        if (active) this.attachHeaderActions(active);
        if (file instanceof import_obsidian8.TFile) {
          this.recordLocalFileView(file);
        }
      })
    );
    this.initGlobalDrawer();
    this.app.workspace.onLayoutReady(async () => {
      await this.reloadConfig();
      this.registerEvent(
        this.app.vault.on("modify", async (file) => {
          if (file.path === CONFIG_PATH) {
            await this.reloadConfig();
            this.scheduleRefresh();
            return;
          }
          if (this.isRelevantVaultPath(file.path)) this.scheduleRefresh();
        })
      );
      this.registerEvent(
        this.app.vault.on("create", (file) => {
          if (this.isRelevantVaultPath(file.path)) this.scheduleRefresh();
        })
      );
      this.registerEvent(
        this.app.vault.on("delete", (file) => {
          if (this.isRelevantVaultPath(file.path)) this.scheduleRefresh();
        })
      );
      this.registerEvent(
        this.app.vault.on("rename", (file, oldPath) => {
          if (this.isRelevantVaultPath(file.path) || this.isRelevantVaultPath(oldPath)) {
            this.scheduleRefresh();
          }
        })
      );
      this.registerEvent(
        this.app.metadataCache.on("changed", (file) => {
          if (!this.isRelevantVaultPath(file.path)) return;
          const activeView = this.app.workspace.getActiveViewOfType(import_obsidian8.MarkdownView);
          if (activeView?.file?.path === file.path) {
            this.attachHeaderActions();
          }
          this.scheduleRefresh();
        })
      );
      this.attachHeaderActions();
      if (this.config.pinWorkbenchTab) {
        const hadExisting = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE).length > 0;
        await this.activateWorkbench(true);
        if (hadExisting) this.scheduleRefresh();
      }
    });
  }
  isRelevantVaultPath(path) {
    if (!path) return false;
    if (path === CONFIG_PATH) return true;
    if (!path.endsWith(".md")) return false;
    if (path.startsWith("50-Agent-Context/") || path.startsWith("60-Runtime/") || path.startsWith("70-Templates/") || path.startsWith("90-Archive/") || path.startsWith("00-Meta/Bases/") || path.startsWith(".obsidian/")) {
      return false;
    }
    return true;
  }
  onunload() {
    for (const btn of this.injectedButtons) {
      btn.remove();
    }
    this.injectedButtons.clear();
    if (this.refreshTimer !== null) {
      window.clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    if (this.saveDataTimer !== null) {
      window.clearTimeout(this.saveDataTimer);
      this.saveDataTimer = null;
    }
    if (this.drawerEscHandler) {
      document.removeEventListener("keydown", this.drawerEscHandler);
      this.drawerEscHandler = null;
    }
    if (this.drawerOverlayEl) {
      this.drawerOverlayEl.remove();
      this.drawerOverlayEl = null;
    }
    this.drawerInputEl = null;
    this.drawerOpen = false;
  }
  async loadPluginState() {
    try {
      const raw = await this.loadData();
      this.pluginData = {
        viewCounts: raw?.viewCounts && typeof raw.viewCounts === "object" ? { ...raw.viewCounts } : {},
        shelfCollapsed: typeof raw?.shelfCollapsed === "boolean" ? raw.shelfCollapsed : void 0
      };
    } catch {
      this.pluginData = { viewCounts: {} };
    }
  }
  scheduleSavePluginState() {
    if (this.saveDataTimer !== null) window.clearTimeout(this.saveDataTimer);
    this.saveDataTimer = window.setTimeout(async () => {
      this.saveDataTimer = null;
      try {
        await this.saveData(this.pluginData);
      } catch {
      }
    }, 800);
  }
  recordLocalFileView(file) {
    if (file.extension !== "md") return;
    const excludes = this.config.recentEdits.excludes || [];
    if (excludes.some((ex) => file.path.startsWith(ex))) return;
    if (file.name === "README.md" || file.path === "00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md") return;
    this.pluginData.viewCounts[file.path] = (this.pluginData.viewCounts[file.path] || 0) + 1;
    this.scheduleSavePluginState();
  }
  async reloadConfig() {
    try {
      let raw = null;
      const f = this.app.vault.getAbstractFileByPath(CONFIG_PATH);
      if (f instanceof import_obsidian8.TFile) {
        raw = await this.app.vault.read(f);
      } else if (await this.app.vault.adapter.exists(CONFIG_PATH)) {
        raw = await this.app.vault.adapter.read(CONFIG_PATH);
      }
      if (!raw) return;
      const parsed = JSON.parse(raw);
      this.config = {
        ...DEFAULT_CONFIG,
        ...parsed,
        quickActions: { ...DEFAULT_CONFIG.quickActions, ...parsed.quickActions || {} },
        projects: { ...DEFAULT_CONFIG.projects, ...parsed.projects || {} },
        todos: { ...DEFAULT_CONFIG.todos, ...parsed.todos || {} },
        recentEdits: { ...DEFAULT_CONFIG.recentEdits, ...parsed.recentEdits || {} },
        entryGroups: Array.isArray(parsed.entryGroups) && parsed.entryGroups.length > 0 ? parsed.entryGroups : DEFAULT_CONFIG.entryGroups,
        shelf: { ...DEFAULT_CONFIG.shelf, ...parsed.shelf || {} }
      };
    } catch {
      this.config = DEFAULT_CONFIG;
    }
  }
  async activateWorkbench(pin = false) {
    const existing = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE);
    let leaf;
    if (existing.length > 0) {
      leaf = existing[0];
    } else {
      leaf = this.app.workspace.getLeaf("tab");
      await leaf.setViewState({ type: WORKBENCH_VIEW_TYPE, active: true });
    }
    if (pin && !leaf.getViewState().pinned) {
      leaf.setPinned(true);
    }
    this.app.workspace.revealLeaf(leaf);
  }
  attachHeaderActions(targetLeaf) {
    const today = formatToday();
    const processLeaf = (leaf) => {
      const view = leaf.view;
      if (!(view instanceof import_obsidian8.MarkdownView) || !view.file) return;
      let pair = this.injectedByView.get(view);
      if (!pair) {
        const verifyBtn = view.addAction("check-circle", "\u786E\u8BA4\u6587\u6863\u4ECD\u6709\u6548\uFF08\u4E00\u952E\u4FDD\u9C9C\uFF09", async () => {
          if (!view.file) return;
          await verifyDocFreshness(this.app, view.file);
          new import_obsidian8.Notice(`\u5DF2\u4FDD\u9C9C\u300C${view.file.basename}\u300D\uFF08verified_at = ${formatToday()}\uFF09`);
          this.attachHeaderActions();
          this.scheduleRefresh();
        });
        const pinBtn = view.addAction("star", "\u7F6E\u9876\u5230\u9996\u9875\u9AD8\u9891\u901F\u67E5", () => {
          if (view.file) this.togglePinFile(view.file);
        });
        const drawerBtn = view.addAction("sliders", "\u6253\u5F00\u5DE5\u4F5C\u53F0\u5DE5\u5177\u62BD\u5C49", () => {
          this.openDrawer();
        });
        pair = { verifyBtn, pinBtn, drawerBtn };
        this.injectedByView.set(view, pair);
        this.injectedButtons.add(verifyBtn);
        this.injectedButtons.add(pinBtn);
        this.injectedButtons.add(drawerBtn);
      }
      const fm = this.app.metadataCache.getFileCache(view.file)?.frontmatter;
      const isPinned = fm?.pinned === true;
      pair.pinBtn.toggleClass("wb-header-pin-active", isPinned);
      pair.pinBtn.setAttr("aria-label", isPinned ? "\u5DF2\u7F6E\u9876\u9AD8\u9891\u901F\u67E5\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : "\u7F6E\u9876\u5230\u9996\u9875\u9AD8\u9891\u901F\u67E5");
      const isFormal = isGovernedDocFile(view.file, this.config) && !view.file.path.startsWith(`${this.config.quickActions.inboxFolder}/`);
      pair.verifyBtn.style.display = isFormal ? "" : "none";
      const verifiedToday = String(fm?.verified_at || "").slice(0, 10) === today;
      pair.verifyBtn.toggleClass("wb-header-verified-active", verifiedToday);
      pair.verifyBtn.setAttr("aria-label", verifiedToday ? `\u4ECA\u65E5\u5DF2\u4FDD\u9C9C\uFF08${today}\uFF09` : "\u786E\u8BA4\u6587\u6863\u4ECD\u6709\u6548\uFF08\u4E00\u952E\u4FDD\u9C9C\uFF09");
    };
    if (targetLeaf) {
      processLeaf(targetLeaf);
    } else {
      this.app.workspace.iterateAllLeaves(processLeaf);
    }
  }
  async togglePinFile(file) {
    let nextPinned = false;
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      nextPinned = fm.pinned !== true;
      fm.pinned = nextPinned;
      if (nextPinned && !fm.anchor) {
        fm.anchor = file.basename.replace(/^\d+-/, "").slice(0, 4);
      }
    });
    new import_obsidian8.Notice(nextPinned ? `\u5DF2\u7F6E\u9876\u300C${file.basename}\u300D\u5230\u9996\u9875\u9AD8\u9891\u901F\u67E5` : `\u5DF2\u4ECE\u9AD8\u9891\u901F\u67E5\u53D6\u6D88\u7F6E\u9876\u300C${file.basename}\u300D`);
    this.attachHeaderActions();
    this.scheduleRefresh();
  }
  async ensureDailyNote() {
    const today = formatToday();
    const year = today.slice(0, 4);
    const folder = `${this.config.quickActions.dailyFolder}/${year}`;
    const path = `${folder}/${today}.md`;
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian8.TFile) return existing;
    await ensureFolder(this.app, folder);
    const heading = this.config.quickActions.dailyLogHeading || "\u5DE5\u4F5C\u6D41\u6C34";
    const content = `---
type: daily
updated: "${today}"
tags:
  - daily
---

# ${today} \u6BCF\u65E5\u65E5\u8BB0

## ${heading}

## \u4ECA\u65E5\u5173\u952E\u7ED3\u8BBA\u4E0E\u6C89\u6DC0

`;
    return await this.app.vault.create(path, content);
  }
  async appendDailyQuickLog(text) {
    const clean = text.trim();
    if (!clean) return;
    const f = await this.ensureDailyNote();
    const now = /* @__PURE__ */ new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const heading = this.config.quickActions.dailyLogHeading || "\u5DE5\u4F5C\u6D41\u6C34";
    await this.app.vault.process(f, (data) => {
      const marker = `## ${heading}`;
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}

- ${hhmm} ${clean}`);
      }
      return `${data.trimEnd()}

${marker}

- ${hhmm} ${clean}
`;
    });
    new import_obsidian8.Notice(`\u5DF2\u5E26\u65F6\u95F4\u6233 ${hhmm} \u5199\u5165\u4ECA\u65E5\u65E5\u8BB0`);
  }
  // =========================================================
  // 全局单例右侧滑出工具抽屉（挂载于 document.body）
  // =========================================================
  initGlobalDrawer() {
    const overlay = createDiv({ cls: "wb-drawer-overlay" });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.closeDrawer();
    });
    const panel = overlay.createDiv({ cls: "wb-drawer-panel", attr: { role: "dialog", "aria-label": "\u5DE5\u4F5C\u53F0\u5DE5\u5177\u62BD\u5C49" } });
    const header = panel.createDiv({ cls: "wb-drawer-head" });
    const titleWrap = header.createDiv({ cls: "wb-drawer-title-wrap" });
    appendWbIcon(titleWrap, "sliders", "wb-svg-icon wb-svg-sm");
    titleWrap.createSpan({ text: "\u5DE5\u4F5C\u53F0\u5DE5\u5177\u62BD\u5C49", cls: "wb-drawer-title" });
    const closeBtn = header.createEl("button", { cls: "wb-icon-btn", attr: { "aria-label": "\u5173\u95ED\u62BD\u5C49" } });
    appendWbIcon(closeBtn, "x", "wb-svg-icon wb-svg-sm");
    closeBtn.onclick = () => this.closeDrawer();
    const logForm = panel.createEl("form", { cls: "wb-drawer-log-form" });
    const logLabel = logForm.createDiv({ cls: "wb-drawer-group-label" });
    logLabel.setText("\u968F\u624B\u8BB0\u6D41\u6C34\uFF08\u56DE\u8F66\u5E26 HH:MM \u5199\u5165\u4ECA\u65E5\u65E5\u8BB0\uFF09");
    const logRow = logForm.createDiv({ cls: "wb-drawer-log-row" });
    const input = logRow.createEl("input", {
      type: "text",
      cls: "wb-input wb-drawer-log-input",
      attr: { placeholder: "\u8BB0\u5F55\u6392\u969C\u7EBF\u7D22\u3001\u8FDB\u5C55\u6216\u5F85\u8DDF\u8FDB\u4E8B\u9879..." }
    });
    const submitBtn = logRow.createEl("button", { type: "submit", text: "\u8BB0\u5165", cls: "wb-btn wb-btn-primary wb-btn-sm" });
    submitBtn.setAttr("aria-label", "\u8BB0\u5165\u4ECA\u65E5\u65E5\u8BB0");
    logForm.onsubmit = async (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      await this.appendDailyQuickLog(val);
      input.value = "";
    };
    this.drawerInputEl = input;
    const body = panel.createDiv({ cls: "wb-drawer-body" });
    this.renderDrawerGroup(body, "\u4F4E\u9891\u6CBB\u7406\u4E0E\u901F\u67E5", [
      {
        icon: "search",
        title: "\u5168\u5C40\u901F\u641C",
        desc: "\u8C03\u7528 Obsidian \u539F\u751F\u5FEB\u901F\u5207\u6362\u5668\u76F4\u8FBE\u4EFB\u610F\u6587\u6863",
        kbd: "\u2318O",
        action: () => {
          this.closeDrawer();
          const appWithCmd = this.app;
          appWithCmd.commands?.executeCommandById("switcher:open");
        }
      },
      {
        icon: "flame",
        title: "\u9AD8\u9891\u5E38\u770B\u699C",
        desc: "\u672C\u673A\u7AEF\u4FA7 Top 10 \u5E38\u770B\u7B14\u8BB0\uFF0C\u4E00\u952E\u661F\u6807\u5165\u9AD8\u9891\u901F\u67E5",
        action: () => {
          this.closeDrawer();
          new TopViewsModal(
            this.app,
            this.pluginData.viewCounts,
            this.config.recentEdits.excludes || [],
            (file) => this.togglePinFile(file)
          ).open();
        }
      },
      {
        icon: "shield",
        title: "\u5168\u5E93\u5065\u5EB7\u4F53\u68C0\u62A5\u544A",
        desc: "\u67E5\u770B 00-Meta/\u6DF1\u5EA6\u4F53\u68C0\u62A5\u544A.md \u7ED3\u6784\u5408\u89C4\u4E0E\u65AD\u94FE\u68C0\u67E5",
        action: async () => {
          this.closeDrawer();
          await this.openVaultTarget(this.config.quickActions.healthReportPath);
        }
      },
      {
        icon: "database",
        title: "Agent \u8BB0\u5FC6\u7D22\u5F15",
        desc: "\u53EA\u8BFB\u67E5\u9605 50-Agent-Context/\u4E0A\u4E0B\u6587\u7D22\u5F15.md",
        action: async () => {
          this.closeDrawer();
          await this.openVaultTarget(this.config.quickActions.memoryIndexPath);
        }
      }
    ]);
    this.drawerEscHandler = (e) => {
      if (this.drawerOpen && e.key === "Escape") {
        e.preventDefault();
        this.closeDrawer();
      }
    };
    document.addEventListener("keydown", this.drawerEscHandler);
    this.drawerOverlayEl = overlay;
  }
  renderDrawerGroup(parent, title, items) {
    const group = parent.createDiv({ cls: "wb-drawer-group" });
    group.createDiv({ text: title, cls: "wb-drawer-group-label" });
    const list = group.createDiv({ cls: "wb-drawer-list" });
    for (const item of items) {
      const btn = list.createEl("button", { cls: "wb-drawer-item", type: "button" });
      const iconBox = btn.createSpan({ cls: "wb-drawer-item-icon" });
      appendWbIcon(iconBox, item.icon, "wb-svg-icon wb-svg-sm");
      const textWrap = btn.createDiv({ cls: "wb-drawer-item-text" });
      textWrap.createDiv({ text: item.title, cls: "wb-drawer-item-title" });
      textWrap.createDiv({ text: item.desc, cls: "wb-drawer-item-desc" });
      if (item.kbd) {
        btn.createSpan({ text: item.kbd, cls: "wb-kbd-pill" });
      } else {
        const chev = btn.createSpan({ cls: "wb-drawer-item-chev" });
        appendWbIcon(chev, "chevron-right", "wb-svg-icon wb-svg-xs");
      }
      btn.onclick = () => item.action();
    }
  }
  openDrawer() {
    if (!this.drawerOverlayEl) return;
    if (!this.drawerOverlayEl.isConnected) {
      document.body.appendChild(this.drawerOverlayEl);
    }
    this.drawerOpen = true;
    this.drawerOverlayEl.addClass("is-open");
    window.setTimeout(() => {
      this.drawerInputEl?.focus();
    }, 60);
  }
  closeDrawer() {
    if (!this.drawerOverlayEl) return;
    this.drawerOpen = false;
    this.drawerOverlayEl.removeClass("is-open");
    if (this.drawerOverlayEl.isConnected) {
      this.drawerOverlayEl.remove();
    }
  }
  async openVaultTarget(target) {
    if (!target) return;
    const hashIdx = target.indexOf("#");
    const filePart = hashIdx >= 0 ? target.slice(0, hashIdx).trim() : target.trim();
    const subview = hashIdx >= 0 ? target.slice(hashIdx + 1).trim() : "";
    if (filePart.endsWith(".base")) {
      const af = this.app.vault.getAbstractFileByPath((0, import_obsidian8.normalizePath)(filePart));
      if (af instanceof import_obsidian8.TFile) {
        const leaf = this.app.workspace.getLeaf(false);
        await leaf.openFile(af, subview ? { eState: { subpath: `#${subview}` } } : void 0);
        if (subview) {
          const applyBaseSubview = () => {
            const v = leaf.view;
            if (typeof v?.controller?.selectView === "function") {
              v.controller.selectView(subview);
              return true;
            }
            if (typeof v?.controller?.setView === "function") {
              v.controller.setView(subview);
              return true;
            }
            if (typeof v?.setState === "function" && typeof v?.getState === "function") {
              const cur = v.getState() || {};
              v.setState({ ...cur, viewName: subview, view: subview }, { history: false });
              return true;
            }
            return false;
          };
          if (!applyBaseSubview()) {
            window.setTimeout(() => applyBaseSubview(), 120);
          }
        }
        return;
      }
    }
    await this.app.workspace.openLinkText(target, "", false);
  }
  scheduleRefresh() {
    if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
    this.refreshTimer = window.setTimeout(() => {
      this.refreshTimer = null;
      for (const leaf of this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE)) {
        if (leaf.view instanceof WorkbenchHomeView) {
          leaf.view.invalidateCache();
          leaf.view.safeRender();
        }
      }
    }, 450);
  }
};
