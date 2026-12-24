import { App, Component, MarkdownRenderer, normalizePath, Notice, TFile } from "obsidian";
import { TodoRecord, WorkbenchConfig } from "./types";
import { appendWbIcon } from "./icons";
import { formatToday, stripFrontmatterBlock } from "./ingest";
import {
  calcDaysAgo,
  DocItemMeta,
  getDomainTone,
  getPrimaryDomain,
  getTypePillModifier,
  TYPE_LABEL,
  verifyDocFreshness,
} from "./freshness";
import { renderDocMarkdownPreview, renderInlineMetaEditor } from "./docDetailHelper";

export type ProjectTypeFilter = "all" | "trouble" | "knowledge" | "reference" | "decision";

export interface ProjectViewState {
  projectPath: string;
  typeFilter: ProjectTypeFilter;
  query: string;
  selectedDocPath: string | null;
  tagPickerOpenPath: string | null;
  showCompletedTodos: boolean;
}

export function createDefaultProjectState(projectPath = ""): ProjectViewState {
  return {
    projectPath,
    typeFilter: "all",
    query: "",
    selectedDocPath: null,
    tagPickerOpenPath: null,
    showCompletedTodos: false,
  };
}

export interface ProjectViewCallbacks {
  onBackHome: () => void;
  onOpenExplorer: (domain: string, query: string) => void;
  onEditProject: (file: TFile) => void;
  onNewProjectNote: (domain: string, projectLink: string) => void;
  onTogglePin: (file: TFile) => Promise<void>;
  onToggleTodo: (item: TodoRecord) => Promise<void>;
  onAddTodo: (projectPath: string, text: string) => Promise<void>;
  onQuickLog: (text: string) => Promise<void>;
  onMutated: () => void;
  getPreviewComponent: () => Component;
  getNarrativeComponent: () => Component;
}

export interface ProjectViewContext {
  app: App;
  page: HTMLElement;
  config: WorkbenchConfig;
  docs: DocItemMeta[];
  state: ProjectViewState;
  callbacks: ProjectViewCallbacks;
}

function resolveCoverPath(app: App, config: WorkbenchConfig, domain: string, name: string, explicit: string): string {
  if (explicit) {
    const norm = normalizePath(explicit);
    if (app.vault.getAbstractFileByPath(norm)) return norm;
  }
  const pool = config.projects.defaultCoversByDomain?.[domain] || [];
  if (!pool.length) return "";
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return normalizePath(pool[hash % pool.length]);
}

function parseProjectTodos(filePath: string, label: string, content: string, heading: string): TodoRecord[] {
  const lines = content.split(/\r?\n/);
  const out: TodoRecord[] = [];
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
        done: m[1].toLowerCase() === "x",
      });
    }
  }
  return out;
}

/**
 * 提取项目笔记中除「本周待办」「关联沉淀」与一级标题外的正文区块（当前进展、目标、已确认决策、待决问题等）
 */
function extractProjectNarrativeMd(rawContent: string, todoHeading: string): string {
  const body = stripFrontmatterBlock(rawContent);
  const lines = body.split(/\r?\n/);
  const kept: string[] = [];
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
      skipping =
        h === todoHeading ||
        h.startsWith("关联沉淀") ||
        h === "本周待办";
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

async function appendProjectProgressNote(app: App, file: TFile, text: string): Promise<void> {
  const today = formatToday();
  const bullet = `- **${today}**：${text}`;
  await app.vault.process(file, (data) => {
    const candidates = ["## 当前进展", "## 当前状态"];
    for (const marker of candidates) {
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}\n\n${bullet}`);
      }
    }
    const todoIdx = data.indexOf("## 本周待办");
    if (todoIdx >= 0) {
      return `${data.slice(0, todoIdx).trimEnd()}\n\n## 当前进展\n\n${bullet}\n\n${data.slice(todoIdx)}`;
    }
    return `${data.trimEnd()}\n\n## 当前进展\n\n${bullet}\n`;
  });
  await app.fileManager.processFrontMatter(file, (fm) => {
    fm.progress = text;
    fm.updated = today;
  });
}

function collectProjectRelatedDocs(app: App, projectFile: TFile, docs: DocItemMeta[]): DocItemMeta[] {
  const projName = projectFile.basename;
  const resolved = app.metadataCache.resolvedLinks || {};
  const outgoingFromProject = resolved[projectFile.path] || {};

  return docs
    .filter((d) => d.path !== projectFile.path && d.status !== "archived")
    .filter((d) => {
      if (d.anchor === projName) return true;
      const linksFromDoc = resolved[d.path] || {};
      if (linksFromDoc[projectFile.path] && linksFromDoc[projectFile.path] > 0) return true;
      if (outgoingFromProject[d.path] && outgoingFromProject[d.path] > 0) return true;
      return false;
    })
    .sort((a, b) => (b.updated || "").localeCompare(a.updated || "") || a.title.localeCompare(b.title));
}

function filterRelatedDocs(docs: DocItemMeta[], state: ProjectViewState): DocItemMeta[] {
  const q = state.query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  return docs.filter((d) => {
    if (state.typeFilter === "trouble") {
      if (d.type !== "troubleshoot" && d.type !== "pitfall") return false;
    } else if (state.typeFilter !== "all" && d.type !== state.typeFilter) {
      return false;
    }
    if (tokens.length) {
      const hay = [d.title, d.summary, TYPE_LABEL[d.type] || d.type, ...d.tags, ...d.entities]
        .join(" ")
        .toLowerCase();
      if (!tokens.every((tk) => hay.includes(tk))) return false;
    }
    return true;
  });
}

export async function renderProjectSubView(ctx: ProjectViewContext): Promise<void> {
  const { app, page, config, docs, state, callbacks } = ctx;
  const af = app.vault.getAbstractFileByPath(state.projectPath);
  if (!(af instanceof TFile)) {
    const emptyWrap = page.createDiv({ cls: "wb-zero-state" });
    emptyWrap.createEl("h3", { text: "未找到对应项目专题文件" });
    emptyWrap.createEl("p", { text: state.projectPath || "路径为空" });
    const backBtn = emptyWrap.createEl("button", { text: "返回工作台首页", cls: "wb-btn wb-btn-primary", type: "button" });
    backBtn.onclick = () => callbacks.onBackHome();
    return;
  }

  const projectFile = af;
  const fm = (app.metadataCache.getFileCache(projectFile)?.frontmatter || {}) as Record<string, unknown>;
  const domain = String(fm.domain || getPrimaryDomain(config));
  const tone = getDomainTone(domain, config);
  const priority = String(fm.priority || "P1");
  const status = String(fm.status || "active");
  const updated = String(fm.updated || formatToday()).slice(0, 10);
  const progress = String(fm.progress || fm.summary || "待补充当前进展").trim();
  const summary = String(fm.summary || "").trim();
  const staleDays = calcDaysAgo(updated) ?? 0;
  const staleLimit = config.projects.staleDaysThreshold || 14;

  const rawContent = await app.vault.cachedRead(projectFile);
  const todoHeading = config.todos.projectSectionHeading || "本周待办";
  const todos = parseProjectTodos(projectFile.path, projectFile.basename, rawContent, todoHeading);
  const narrativeMd = extractProjectNarrativeMd(rawContent, todoHeading);
  const allRelated = collectProjectRelatedDocs(app, projectFile, docs);

  // =========================================================
  // 1. Top Project Banner Strip (with actual project cover image)
  // =========================================================
  const strip = page.createDiv({ cls: "wb-sub-strip wb-proj-strip" });
  strip.dataset.tone = tone;
  const coverPath = resolveCoverPath(app, config, domain, projectFile.basename, String(fm.cover || ""));
  const coverFile = coverPath ? app.vault.getAbstractFileByPath(coverPath) : null;
  if (coverFile instanceof TFile) {
    const bgImg = strip.createEl("img", { cls: "wb-sub-strip-img" });
    bgImg.src = app.vault.getResourcePath(coverFile);
  }

  const stripInner = strip.createDiv({ cls: "wb-sub-strip-inner" });
  const stripLeft = stripInner.createDiv({ cls: "wb-sub-strip-left" });

  const backBtn = stripLeft.createEl("button", { cls: "wb-back-btn", type: "button" });
  appendWbIcon(backBtn, "arrow-left", "wb-svg-icon wb-svg-xs");
  backBtn.createSpan({ text: "工作台" });
  backBtn.onclick = () => callbacks.onBackHome();

  const titleWrap = stripLeft.createDiv({ cls: "wb-proj-title-wrap" });
  titleWrap.createSpan({ cls: "wb-ctx-dot" });
  titleWrap.createEl("h2", { text: projectFile.basename, cls: "wb-sub-title" });

  const domPill = stripLeft.createSpan({ cls: "wb-ctx-pill" });
  domPill.createSpan({ text: `${domain} · ${priority}` });

  const freshClass = staleDays >= staleLimit * 2 ? "is-urgent" : staleDays >= staleLimit ? "is-warn" : "is-ok";
  const freshText =
    status === "paused"
      ? "已暂挂"
      : staleDays >= staleLimit
        ? `${staleDays}天未更`
        : `更新 ${updated.slice(5)}`;
  stripLeft.createSpan({ text: freshText, cls: `wb-reason-pill ${status === "paused" ? "is-muted" : freshClass}` });

  const stripRight = stripInner.createDiv({ cls: "wb-sub-strip-right" });

  const newNoteBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
  appendWbIcon(newNoteBtn, "plus", "wb-svg-icon wb-svg-xs");
  newNoteBtn.createSpan({ text: "新建关联笔记" });
  newNoteBtn.onclick = () => callbacks.onNewProjectNote(domain, `[[20-Projects/${projectFile.basename}]]`);

  const editBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
  appendWbIcon(editBtn, "edit", "wb-svg-icon wb-svg-xs");
  editBtn.createSpan({ text: "改进展" });
  editBtn.onclick = () => callbacks.onEditProject(projectFile);

  const openSrcBtn = stripRight.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
  appendWbIcon(openSrcBtn, "external-link", "wb-svg-icon wb-svg-xs");
  openSrcBtn.createSpan({ text: "打开原文" });
  openSrcBtn.onclick = () => app.workspace.getLeaf(false).openFile(projectFile);

  // =========================================================
  // 2. Upper Bento Grid: Progress & Narrative (Left) + Project Todos (Right)
  // =========================================================
  const overviewGrid = page.createDiv({ cls: "wb-proj-overview-grid" });

  // 2A. Left Card: Progress & Narrative
  const progCard = overviewGrid.createDiv({ cls: "wb-bento-card wb-proj-card" });
  progCard.dataset.tone = tone;
  const progHead = progCard.createDiv({ cls: "wb-bento-head" });
  const progTitle = progHead.createDiv({ cls: "wb-section-title is-primary" });
  appendWbIcon(progTitle, "layers", "wb-svg-icon wb-svg-sm wb-section-icon");
  progTitle.createSpan({ text: "当前进展与概览" });

  const quickProgToggle = progHead.createEl("button", { text: "+ 记一条进展", cls: "wb-link-action", type: "button" });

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
      attr: { placeholder: "输入最新进展，回车同步写入「当前进展」与 YAML progress..." },
    });
    form.createEl("button", { text: "写入", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = inp.value.trim();
      if (!val) return;
      await appendProjectProgressNote(app, projectFile, val);
      new Notice(`已记录「${projectFile.basename}」最新进展`);
      callbacks.onMutated();
    };
    window.setTimeout(() => inp.focus(), 10);
  };

  const narrativeHost = progCard.createDiv({ cls: "wb-proj-narrative wb-detail-md markdown-rendered" });
  if (narrativeMd) {
    const narComp = callbacks.getNarrativeComponent();
    await MarkdownRenderer.render(app, narrativeMd, narrativeHost, projectFile.path, narComp);
  } else {
    narrativeHost.createDiv({ text: "暂无详细进展记录，可点击右上角「+ 记一条进展」或「打开原文」补充。", cls: "wb-muted-hint" });
  }

  // 2B. Right Card: Project Todos
  const todoCard = overviewGrid.createDiv({ cls: "wb-bento-card wb-proj-card" });
  const openTodos = todos.filter((t) => !t.done);
  const doneTodos = todos.filter((t) => t.done);

  const todoHead = todoCard.createDiv({ cls: "wb-bento-head" });
  const todoTitle = todoHead.createDiv({ cls: "wb-section-title is-primary" });
  appendWbIcon(todoTitle, "check-circle", "wb-svg-icon wb-svg-sm wb-section-icon");
  todoTitle.createSpan({ text: "本项目待办" });
  todoTitle.createSpan({ text: String(openTodos.length), cls: "wb-count-pill" });

  const todoFormHost = todoCard.createDiv({ cls: "wb-proj-quick-form-host" });
  let todoFormOpen = false;
  const addTodoBtn = todoHead.createEl("button", { text: "+ 新增待办", cls: "wb-link-action", type: "button" });
  addTodoBtn.onclick = () => {
    todoFormOpen = !todoFormOpen;
    todoFormHost.empty();
    if (!todoFormOpen) return;
    const form = todoFormHost.createEl("form", { cls: "wb-inline-todo-form" });
    const inp = form.createEl("input", {
      type: "text",
      cls: "wb-inline-input",
      attr: { placeholder: "输入本项目待办，回车写入 ## 本周待办..." },
    });
    form.createEl("button", { text: "添加", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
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
    todoList.createDiv({ text: "本项目当前无未完成待办。", cls: "wb-empty-state" });
  } else {
    for (const item of visibleTodos) {
      const row = todoList.createDiv({ cls: `wb-todo-item ${item.done ? "is-done" : ""}` });
      const checkBtn = row.createEl("button", {
        cls: "wb-todo-check",
        type: "button",
        attr: { title: "点击切换完成状态" },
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
        attr: { title: "带 HH:MM 记入今日日记工作流水" },
      });
      appendWbIcon(logBtn, "zap", "wb-svg-icon wb-svg-xs");
      logBtn.createSpan({ text: "记流水" });
      logBtn.onclick = async (e) => {
        e.stopPropagation();
        await callbacks.onQuickLog(`[${projectFile.basename}] ${item.text}`);
      };
    }
  }

  if (doneTodos.length > 0) {
    const foot = todoCard.createDiv({ cls: "wb-todo-done-toggle" });
    const toggleBtn = foot.createEl("button", {
      text: state.showCompletedTodos ? `收起已完成 (${doneTodos.length})` : `查看已完成 (${doneTodos.length})`,
      cls: "wb-link-muted",
      type: "button",
    });
    toggleBtn.onclick = () => {
      state.showCompletedTodos = !state.showCompletedTodos;
      callbacks.onMutated();
    };
  }

  // =========================================================
  // 3. Related Knowledge Section (Incremental Master-Detail)
  // =========================================================
  const relSec = page.createEl("section", { cls: "wb-section wb-section-last" });
  const relHead = relSec.createDiv({ cls: "wb-section-head wb-proj-rel-head" });

  const relTitle = relHead.createDiv({ cls: "wb-section-title is-primary" });
  appendWbIcon(relTitle, "book-open", "wb-svg-icon wb-svg-sm wb-section-icon");
  relTitle.createSpan({ text: "本专题关联沉淀" });
  const relCountPill = relTitle.createSpan({ text: String(allRelated.length), cls: "wb-count-pill" });

  const relToolbar = relHead.createDiv({ cls: "wb-section-actions wb-proj-rel-toolbar" });
  const typePillsHost = relToolbar.createDiv({ cls: "wb-exp-pill-group" });

  const searchBox = relToolbar.createDiv({ cls: "wb-inline-search wb-proj-search" });
  appendWbIcon(searchBox, "search", "wb-svg-icon wb-svg-xs wb-inline-search-icon");
  const searchInput = searchBox.createEl("input", {
    type: "search",
    cls: "wb-inline-search-input",
    value: state.query,
    attr: { placeholder: "在本专题沉淀中筛选..." },
  });
  const clearBtn = searchBox.createEl("button", {
    cls: "wb-inline-search-clear",
    type: "button",
    attr: { "aria-label": "清空" },
  });
  appendWbIcon(clearBtn, "x", "wb-svg-icon wb-svg-xs");
  clearBtn.style.display = state.query ? "inline-flex" : "none";

  const expLink = relToolbar.createEl("button", { text: "高级速查台 ›", cls: "wb-link-muted", type: "button" });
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

    const defs: Array<[ProjectTypeFilter, string, number]> = [
      ["all", "全部", allRelated.length],
      ["trouble", "排障/踩坑", troubleCnt],
      ["knowledge", "架构", archCnt],
      ["reference", "SOP", sopCnt],
      ["decision", "决策", decCnt],
    ];
    for (const [val, label, cnt] of defs) {
      if (val !== "all" && cnt === 0) continue;
      const btn = typePillsHost.createEl("button", {
        cls: `wb-filter-pill ${state.typeFilter === val ? "is-active" : ""}`,
        type: "button",
      });
      btn.createSpan({ text: `${label} ${cnt}` });
      btn.onclick = () => {
        state.typeFilter = val;
        renderTypePills();
        refreshListAndDetail();
      };
    }
  };

  const renderDetail = async (selected: DocItemMeta | null) => {
    const seq = ++detailRenderSeq;
    rightCol.empty();

    if (!selected) {
      const zero = rightCol.createDiv({ cls: "wb-zero-state" });
      const iconBox = zero.createDiv({ cls: "wb-zero-icon" });
      appendWbIcon(iconBox, "book-open", "wb-svg-icon");
      zero.createEl("h3", { text: allRelated.length ? "当前筛选条件下暂无匹配文档" : "本专题暂无关联沉淀" });
      zero.createEl("p", {
        text: allRelated.length
          ? "可以切换上方体裁胶囊或清空搜索词。"
          : "点击右上角「+ 新建关联笔记」，或在任意知识文档的 Frontmatter 中关联本专题即可自动汇聚于此。",
      });
      if (!allRelated.length) {
        const createBtn = zero.createEl("button", { text: "+ 新建关联笔记", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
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
    tagsRow.createSpan({ text: `更新 ${selected.updated}`, cls: "wb-detail-meta-time" });
    if (selected.verifiedAt) {
      tagsRow.createSpan({ text: `· 核验 ${selected.verifiedAt}`, cls: "wb-detail-meta-time" });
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
      },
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
      },
    });
    if (seq !== detailRenderSeq) return;

    const actionBar = rightCol.createDiv({ cls: "wb-sticky-action-bar" });
    const leftActs = actionBar.createDiv({ cls: "wb-action-left" });

    if (selected.zone === "formal" && selected.status !== "superseded" && selected.status !== "archived") {
      const verifyBtn = leftActs.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-success", type: "button" });
      appendWbIcon(verifyBtn, "check-circle", "wb-svg-icon wb-svg-xs");
      verifyBtn.createSpan({ text: "确认仍有效" });
      verifyBtn.onclick = async () => {
        await verifyDocFreshness(app, selected.file);
        new Notice(`已保鲜「${selected.title}」`);
        callbacks.onMutated();
      };
    }

    const pinBtn = leftActs.createEl("button", {
      cls: `wb-btn wb-btn-sm ${selected.pinned ? "wb-btn-pinned" : ""}`,
      type: "button",
    });
    appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-xs");
    pinBtn.createSpan({ text: selected.pinned ? "已置顶速查" : "置顶速查" });
    pinBtn.onclick = async () => {
      await callbacks.onTogglePin(selected.file);
      callbacks.onMutated();
    };

    const copyBtn = leftActs.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
    appendWbIcon(copyBtn, "link", "wb-svg-icon wb-svg-xs");
    copyBtn.createSpan({ text: "复制双链" });
    copyBtn.onclick = async () => {
      const link = app.fileManager.generateMarkdownLink(selected.file, "");
      try {
        await navigator.clipboard.writeText(link);
        new Notice(`已复制双链：${link}`);
      } catch {
        new Notice(`双链：${link}`);
      }
    };

    const openBtn = actionBar.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
    appendWbIcon(openBtn, "external-link", "wb-svg-icon wb-svg-xs");
    openBtn.createSpan({ text: "打开全文" });
    openBtn.onclick = () => app.workspace.getLeaf(false).openFile(selected.file);
  };

  const updateActiveListRow = (activePath: string) => {
    const prev = listEl.querySelector(".wb-triage-item.is-active");
    if (prev) prev.removeClass("is-active");
    const items = listEl.querySelectorAll(".wb-triage-item");
    items.forEach((el) => {
      if ((el as HTMLElement).dataset.path === activePath) {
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
      listEl.createDiv({ text: "暂无匹配文档", cls: "wb-triage-empty-col" });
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
  let searchTimer: number | null = null;
  const scheduleSearch = () => {
    clearBtn.style.display = searchInput.value ? "inline-flex" : "none";
    if (searchTimer !== null) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      searchTimer = null;
      state.query = searchInput.value;
      refreshListAndDetail();
    }, 80);
  };

  searchInput.addEventListener("compositionstart", () => { composing = true; });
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
