import { App, Component, normalizePath, Notice, TFile } from "obsidian";
import { WorkbenchConfig } from "./types";
import { appendWbIcon } from "./icons";
import {
  calcDaysAgo,
  collectVaultTagVocabulary,
  DocItemMeta,
  getConfiguredDomains,
  getDomainTone,
  getFallbackCoverPool,
  getTypePillModifier,
  TYPE_LABEL,
  verifyDocFreshness,
} from "./freshness";
import { renderDocMarkdownPreview, renderInlineMetaEditor } from "./docDetailHelper";

export type ExplorerTimeField = "updated" | "created" | "verifiedAt";
export type ExplorerTimeRange = "all" | "7d" | "30d" | "90d" | "overdue";
export type ExplorerSort = "time_desc" | "time_asc" | "title_asc";
export type ExplorerTagMode = "AND" | "OR";

export interface ExplorerState {
  query: string;
  domain: string;
  type: string;
  selectedTags: string[];
  tagMode: ExplorerTagMode;
  tagsExpanded: boolean;
  timeField: ExplorerTimeField;
  timeRange: ExplorerTimeRange;
  sort: ExplorerSort;
  selectedPath: string | null;
  tagPickerOpenPath: string | null;
}

export interface ExplorerCallbacks {
  onBackHome: () => void;
  onOpenBaseFallback: () => void;
  onTogglePin: (file: TFile) => Promise<void>;
  onMutated: () => void;
  getPreviewComponent: () => Component;
}

export function createDefaultExplorerState(): ExplorerState {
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
    tagPickerOpenPath: null,
  };
}

function buildDomainOptions(config: WorkbenchConfig): Array<{ value: string; label: string; tone?: string }> {
  const domains = getConfiguredDomains(config);
  return [
    { value: "all", label: "全部域" },
    ...domains.map((d) => ({ value: d, label: d, tone: getDomainTone(d, config) })),
    { value: "系统", label: "系统", tone: "slate" },
  ];
}

const TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "全部体裁" },
  { value: "trouble", label: "排障/踩坑" },
  { value: "knowledge", label: "架构" },
  { value: "reference", label: "SOP" },
  { value: "decision", label: "决策" },
  { value: "project", label: "专题" },
];

const TIME_FIELD_LABEL: Record<ExplorerTimeField, string> = {
  updated: "更新",
  created: "创建",
  verifiedAt: "核验",
};

function getDocTimeValue(d: DocItemMeta, field: ExplorerTimeField): string {
  if (field === "created") return d.created || "";
  if (field === "verifiedAt") return d.verifiedAt || "";
  return d.updated || "";
}

export function filterExplorerDocs(docs: DocItemMeta[], state: ExplorerState): DocItemMeta[] {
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
        ...d.entities,
      ]
        .join(" ")
        .toLowerCase();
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

/**
 * 增量局部渲染架构：
 * - 顶部磨砂轻条与搜索框仅挂载一次，打字/筛选/切换文档永不重建、永不丢焦点、支持中文输入法防抖
 * - 切换左侧文档时仅高亮目标行并局部重绘右侧预览区，左侧列表零闪动、滚动条位置 100% 保留
 */
export async function renderExplorerSubView(params: {
  app: App;
  page: HTMLElement;
  config: WorkbenchConfig;
  docs: DocItemMeta[];
  state: ExplorerState;
  callbacks: ExplorerCallbacks;
}): Promise<void> {
  const { app, page, config, docs, state, callbacks } = params;

  const formalDocs = docs.filter((d) => d.zone === "formal" && d.status !== "archived" && d.status !== "superseded");
  let detailSeq = 0;
  let currentMatched: DocItemMeta[] = [];

  // 1. 固定顶栏磨砂轻条（不随筛选/选行重建）
  const strip = page.createDiv({ cls: "wb-sub-strip" });
  const coverPool = getFallbackCoverPool(config);
  const stripCoverPath = coverPool[0] ? normalizePath(coverPool[0]) : "";
  const stripCoverFile = stripCoverPath ? app.vault.getAbstractFileByPath(stripCoverPath) : null;
  if (stripCoverFile instanceof TFile) {
    const bgImg = strip.createEl("img", { cls: "wb-sub-strip-img", attr: { alt: "" } });
    bgImg.src = app.vault.getResourcePath(stripCoverFile);
  }

  const stripInner = strip.createDiv({ cls: "wb-sub-strip-inner" });
  const stripLeft = stripInner.createDiv({ cls: "wb-sub-strip-left" });

  const backBtn = stripLeft.createEl("button", { cls: "wb-back-btn", type: "button" });
  appendWbIcon(backBtn, "arrow-left", "wb-svg-icon wb-svg-xs");
  backBtn.createSpan({ text: "工作台" });
  backBtn.onclick = () => callbacks.onBackHome();

  stripLeft.createEl("h1", { text: "知识与排障速查台", cls: "wb-sub-title" });
  const countPill = stripLeft.createSpan({ text: "0 篇", cls: "wb-count-pill" });

  const stripRight = stripInner.createDiv({ cls: "wb-sub-strip-right" });
  const searchBox = stripRight.createDiv({ cls: "wb-inline-search wb-exp-search" });
  appendWbIcon(searchBox, "search", "wb-svg-icon wb-svg-xs wb-inline-search-icon");
  const searchInput = searchBox.createEl("input", {
    type: "search",
    cls: "wb-inline-search-input",
    value: state.query,
    attr: { placeholder: "关键词检索（标题、摘要、标签、实体）…" },
  });

  const resetBtn = stripRight.createEl("button", { text: "清空筛选", cls: "wb-btn wb-btn-sm", type: "button" });
  resetBtn.style.display = "none";
  resetBtn.onclick = () => {
    Object.assign(state, createDefaultExplorerState());
    searchInput.value = "";
    refreshAllPanes();
  };

  const baseBtn = stripRight.createEl("button", { cls: "wb-link-muted", type: "button" });
  baseBtn.createSpan({ text: "底层全表" });
  appendWbIcon(baseBtn, "external-link", "wb-svg-icon wb-svg-xs");
  baseBtn.onclick = () => callbacks.onOpenBaseFallback();

  // 2. 筛选容器 & 主从容器（外壳常驻，内容按需局部更新）
  const filterCard = page.createDiv({ cls: "wb-exp-filters" });
  const shell = page.createDiv({ cls: "wb-triage-shell wb-exp-shell" });
  const leftPane = shell.createDiv({ cls: "wb-triage-left" });
  const listWrap = leftPane.createDiv({ cls: "wb-triage-list" });
  const rightPane = shell.createDiv({ cls: "wb-triage-right" });

  // 中文输入法防抖与防中断
  let isComposing = false;
  let searchTimer: number | null = null;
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

  const hasActiveFilters = (): boolean =>
    !!state.query.trim() ||
    state.domain !== "all" ||
    state.type !== "all" ||
    state.selectedTags.length > 0 ||
    state.timeRange !== "all";

  const renderFilterBar = () => {
    filterCard.empty();
    const row1 = filterCard.createDiv({ cls: "wb-exp-filter-row" });

    const domGroup = row1.createDiv({ cls: "wb-exp-pill-group" });
    for (const opt of buildDomainOptions(config)) {
      const btn = domGroup.createEl("button", {
        cls: `wb-filter-pill ${state.domain === opt.value ? "is-active" : ""}`,
        type: "button",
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
        type: "button",
      });
      btn.onclick = () => {
        if (state.type === opt.value) return;
        state.type = opt.value;
        refreshAllPanes();
      };
    }

    const timeGroup = row1.createDiv({ cls: "wb-exp-time-group" });

    const fieldSel = timeGroup.createEl("select", { cls: "wb-inline-type-select", attr: { title: "时间筛选与排序字段" } });
    for (const fo of [
      { value: "updated", label: "按更新时间" },
      { value: "created", label: "按创建时间" },
      { value: "verifiedAt", label: "按核验时间" },
    ]) {
      const o = fieldSel.createEl("option", { value: fo.value, text: fo.label });
      if (fo.value === state.timeField) o.selected = true;
    }
    fieldSel.onchange = () => {
      state.timeField = fieldSel.value as ExplorerTimeField;
      refreshListAndDetail();
    };

    const rangeSel = timeGroup.createEl("select", { cls: "wb-inline-type-select", attr: { title: "时间范围" } });
    for (const ro of [
      { value: "all", label: "全部时间" },
      { value: "7d", label: "近 7 天" },
      { value: "30d", label: "近 30 天" },
      { value: "90d", label: "近 90 天" },
      { value: "overdue", label: "超期未核验" },
    ]) {
      const o = rangeSel.createEl("option", { value: ro.value, text: ro.label });
      if (ro.value === state.timeRange) o.selected = true;
    }
    rangeSel.onchange = () => {
      state.timeRange = rangeSel.value as ExplorerTimeRange;
      refreshListAndDetail();
    };

    const sortSel = timeGroup.createEl("select", { cls: "wb-inline-type-select", attr: { title: "排序方式" } });
    for (const so of [
      { value: "time_desc", label: "最新优先" },
      { value: "time_asc", label: "最早优先" },
      { value: "title_asc", label: "标题 A-Z" },
    ]) {
      const o = sortSel.createEl("option", { value: so.value, text: so.label });
      if (so.value === state.sort) o.selected = true;
    }
    sortSel.onchange = () => {
      state.sort = sortSel.value as ExplorerSort;
      refreshListAndDetail();
    };

    // Row 2: 商品式多标签筛选 + AND/OR
    const domainScoped = state.domain === "all" ? formalDocs : formalDocs.filter((d) => d.domain === state.domain);
    const excludedTags = new Set([...getConfiguredDomains(config), "系统", "project"]);
    const vocab = collectVaultTagVocabulary(domainScoped).filter((v) => !excludedTags.has(v.tag));

    if (vocab.length > 0 || state.selectedTags.length > 0) {
      const row2 = filterCard.createDiv({ cls: "wb-exp-tags-row" });
      const tagHead = row2.createDiv({ cls: "wb-exp-tags-head" });
      appendWbIcon(tagHead, "tag", "wb-svg-icon wb-svg-xs wb-inline-tag-ico");
      tagHead.createSpan({ text: "标签", cls: "wb-inline-label" });

      const modeBtn = tagHead.createEl("button", {
        text: state.tagMode === "AND" ? "AND · 全部满足" : "OR · 任一满足",
        cls: `wb-tag-mode-btn ${state.selectedTags.length >= 2 ? "is-highlight" : ""}`,
        type: "button",
        attr: { title: "点击切换多标签组合逻辑（AND / OR）" },
      });
      modeBtn.onclick = () => {
        state.tagMode = state.tagMode === "AND" ? "OR" : "AND";
        refreshAllPanes();
      };

      const tagListWrap = row2.createDiv({ cls: "wb-exp-tag-chips" });
      const visibleVocab = state.tagsExpanded ? vocab : vocab.slice(0, 14);
      const seen = new Set<string>();

      for (const selTag of state.selectedTags) {
        seen.add(selTag);
        const btn = tagListWrap.createEl("button", { cls: "wb-exp-tag-chip is-selected", type: "button" });
        btn.createSpan({ text: selTag });
        btn.createSpan({ text: "×", cls: "wb-exp-tag-x" });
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
          text: state.tagsExpanded ? "收起标签" : `+ 展开全部 (${vocab.length})`,
          cls: "wb-link-muted",
          type: "button",
        });
        moreBtn.onclick = () => {
          state.tagsExpanded = !state.tagsExpanded;
          renderFilterBar();
        };
      }
    }
  };

  const highlightActiveRow = () => {
    const rows = listWrap.querySelectorAll<HTMLElement>(".wb-triage-item");
    rows.forEach((el) => {
      el.toggleClass("is-active", el.dataset.path === state.selectedPath);
    });
  };

  const renderDetailPane = async (selected: DocItemMeta | null) => {
    const seq = ++detailSeq;
    rightPane.empty();

    if (!selected) {
      const zero = rightPane.createDiv({ cls: "wb-zero-state" });
      const iconCircle = zero.createDiv({ cls: "wb-zero-icon" });
      appendWbIcon(iconCircle, "search", "wb-svg-icon");
      zero.createEl("h3", { text: "没有符合条件的知识文档" });
      zero.createEl("p", { text: "可以尝试放宽时间范围、切换为 OR 标签匹配，或清空筛选条件。" });
      if (hasActiveFilters()) {
        const clearZeroBtn = zero.createEl("button", { text: "清空全部筛选", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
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
    ctxPill.createSpan({ text: `${selected.domain} · ${selected.anchor}` });
    metaTagsRow.createSpan({ text: selected.reason, cls: `wb-reason-pill is-${selected.severity}` });
    metaTagsRow.createSpan({
      text: `更新：${selected.updated} · 创建：${selected.created} · 核验：${selected.verifiedAt || "未记录"}`,
      cls: "wb-detail-meta-time",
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
      },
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
      },
    });
    if (seq !== detailSeq) return;

    const sticky = rightPane.createDiv({ cls: "wb-sticky-action-bar" });
    const actLeft = sticky.createDiv({ cls: "wb-action-left" });

    const verifyBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-success", type: "button" });
    appendWbIcon(verifyBtn, "check-circle", "wb-svg-icon wb-svg-xs");
    verifyBtn.createSpan({ text: "确认仍有效" });
    verifyBtn.onclick = async () => {
      await verifyDocFreshness(app, selected.file);
      new Notice(`已保鲜「${selected.title}」`);
      callbacks.onMutated();
    };

    const pinBtn = actLeft.createEl("button", {
      cls: `wb-btn wb-btn-sm ${selected.pinned ? "wb-btn-pinned" : ""}`,
      type: "button",
    });
    appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-xs");
    pinBtn.createSpan({ text: selected.pinned ? "已置顶" : "置顶速查" });
    pinBtn.onclick = async () => {
      await callbacks.onTogglePin(selected.file);
      callbacks.onMutated();
    };

    const copyBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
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

    const openRawBtn = sticky.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
    appendWbIcon(openRawBtn, "edit", "wb-svg-icon wb-svg-xs");
    openRawBtn.createSpan({ text: "打开全文" });
    openRawBtn.onclick = () => app.workspace.getLeaf(false).openFile(selected.file);
  };

  const refreshListAndDetail = () => {
    const prevScroll = listWrap.scrollTop;
    currentMatched = filterExplorerDocs(docs, state);
    countPill.setText(`${currentMatched.length} 篇`);
    resetBtn.style.display = hasActiveFilters() ? "" : "none";

    const selected = currentMatched.find((d) => d.path === state.selectedPath) || currentMatched[0] || null;
    state.selectedPath = selected ? selected.path : null;

    listWrap.empty();
    if (!currentMatched.length) {
      listWrap.createDiv({ text: "当前筛选条件下没有匹配的文档", cls: "wb-triage-empty-col" });
    } else {
      const frag = document.createDocumentFragment();
      for (const d of currentMatched) {
        const row = createDiv({
          cls: `wb-triage-item ${selected?.path === d.path ? "is-active" : ""}`,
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
          const star = topLeft.createSpan({ cls: "wb-pin-star", attr: { title: "已置顶高频速查" } });
          appendWbIcon(star, "star", "wb-svg-icon wb-svg-xs");
        }

        const tVal = getDocTimeValue(d, state.timeField);
        const tShort = tVal ? tVal.slice(5) : "未记录";
        top.createSpan({ text: `${TIME_FIELD_LABEL[state.timeField]} ${tShort}`, cls: "wb-recent-time" });

        row.createDiv({ text: d.title, cls: "wb-triage-item-title", attr: { title: d.title } });

        const metaLine = row.createDiv({ cls: "wb-exp-item-meta" });
        const ctx = metaLine.createSpan({ cls: "wb-ctx-pill is-bare" });
        ctx.createSpan({ cls: "wb-ctx-dot" });
        ctx.createSpan({ text: `${d.domain} · ${d.anchor}` });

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
