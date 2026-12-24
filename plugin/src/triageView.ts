import { App, Component, normalizePath, Notice, TFile } from "obsidian";
import { WorkbenchConfig } from "./types";
import { appendWbIcon } from "./icons";
import {
  DocItemMeta,
  getTypePillModifier,
  supersedeDocFile,
  TYPE_LABEL,
  verifyDocFreshness,
  getFallbackCoverPool,
} from "./freshness";
import { renderDocMarkdownPreview, renderInlineMetaEditor } from "./docDetailHelper";

export type TriageTab = "focus" | "inbox" | "all" | "archived";

export interface TriageState {
  tab: TriageTab;
  expanded: boolean;
  selectedPath: string | null;
  reviewedCount: number;
  goal: number;
  supersedeOpenPath: string | null;
  tagPickerOpenPath: string | null;
}

export interface TriageCallbacks {
  onBackHome: () => void;
  onOpenIngestModal: () => void;
  onOpenBaseFallback: () => void;
  onMutated: () => void;
  getPreviewComponent: () => Component;
}

export function getTriageQueue(docs: DocItemMeta[], tab: TriageTab): DocItemMeta[] {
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
  const rank = (d: DocItemMeta) => (d.severity === "urgent" ? 0 : d.zone === "inbox" ? 1 : 2);
  return notArchived.filter((d) => d.overdue).sort((a, b) => rank(a) - rank(b) || b.ageDays - a.ageDays);
}

/**
 * 局部增量渲染版晋升与保鲜工作台：
 * - 顶栏磨砂轻条常驻不重建；切标签仅更新队列与详情；切换文档仅高亮行 + 局部刷新右侧详情区
 */
export async function renderTriageSubView(params: {
  app: App;
  page: HTMLElement;
  config: WorkbenchConfig;
  docs: DocItemMeta[];
  state: TriageState;
  callbacks: TriageCallbacks;
}): Promise<void> {
  const { app, page, config, docs, state, callbacks } = params;
  let detailSeq = 0;

  const focusCnt = getTriageQueue(docs, "focus").length;
  const inboxCnt = getTriageQueue(docs, "inbox").length;
  const archCnt = getTriageQueue(docs, "archived").length;
  const pct = Math.min(100, Math.round((state.reviewedCount / Math.max(1, state.goal)) * 100));

  // 1. 顶部磨砂轻条（常驻）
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

  stripLeft.createEl("h1", { text: "晋升与保鲜", cls: "wb-sub-title" });

  const seg = stripLeft.createDiv({ cls: "wb-seg-group" });
  const tabs: Array<{ key: TriageTab; label: string }> = [
    { key: "focus", label: `焦点 (${focusCnt})` },
    { key: "inbox", label: `待晋升 (${inboxCnt})` },
    { key: "all", label: "全览" },
    { key: "archived", label: `已废止 (${archCnt})` },
  ];
  const segButtons = new Map<TriageTab, HTMLElement>();
  for (const t of tabs) {
    const btn = seg.createEl("button", {
      text: t.label,
      cls: `wb-seg-btn ${state.tab === t.key ? "is-active" : ""}`,
      type: "button",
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
  extImportBtn.createSpan({ text: "外部导入" });
  extImportBtn.onclick = () => callbacks.onOpenIngestModal();

  const baseBtn = stripRight.createEl("button", { cls: "wb-link-muted", type: "button" });
  baseBtn.createSpan({ text: "底层全表" });
  appendWbIcon(baseBtn, "external-link", "wb-svg-icon wb-svg-xs");
  baseBtn.onclick = () => callbacks.onOpenBaseFallback();

  // 2. 主从分栏容器
  const shell = page.createDiv({ cls: "wb-triage-shell" });
  const leftPane = shell.createDiv({ cls: "wb-triage-left" });

  const prog = leftPane.createDiv({ cls: "wb-triage-progress" });
  const progRow = prog.createDiv({ cls: "wb-triage-progress-row" });
  progRow.createSpan({ text: "本次轻量目标" });
  progRow.createEl("strong", { text: `${state.reviewedCount} / ${state.goal}` });
  const track = prog.createDiv({ cls: "wb-progress-track" });
  const fill = track.createDiv({ cls: "wb-progress-fill" });
  fill.style.width = `${pct}%`;

  const listWrap = leftPane.createDiv({ cls: "wb-triage-list" });
  const expandSlot = leftPane.createDiv();
  const rightPane = shell.createDiv({ cls: "wb-triage-right" });

  const highlightActiveRow = () => {
    const rows = listWrap.querySelectorAll<HTMLElement>(".wb-triage-item");
    rows.forEach((el) => {
      el.toggleClass("is-active", el.dataset.path === state.selectedPath);
    });
  };

  const renderDetailPane = async (selected: DocItemMeta | null, fullList: DocItemMeta[]) => {
    const seq = ++detailSeq;
    rightPane.empty();

    if (!selected) {
      const zero = rightPane.createDiv({ cls: "wb-zero-state" });
      const iconCircle = zero.createDiv({ cls: "wb-zero-icon" });
      appendWbIcon(iconCircle, "check-circle", "wb-svg-icon");
      zero.createEl("h3", { text: "待处理焦点已清零" });
      zero.createEl("p", { text: "所有待晋升草稿与超期文档均已处理完毕，知识库处于健康态。" });
      const backZeroBtn = zero.createEl("button", { text: "返回工作台", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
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
    ctxPill.createSpan({ text: `${selected.domain} · ${selected.anchor}` });
    if (selected.status === "draft") {
      metaTagsRow.createSpan({ text: "草稿", cls: "wb-status-pill is-draft" });
    } else if (selected.status === "superseded") {
      metaTagsRow.createSpan({ text: "已替代", cls: "wb-status-pill is-superseded" });
    }
    metaTagsRow.createSpan({
      text: `上次核验：${selected.verifiedAt || "未记录"} · 更新：${selected.updated}`,
      cls: "wb-detail-meta-time",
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
        },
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
      isStale: () => seq !== detailSeq,
    });
    if (seq !== detailSeq) return;

    if (state.supersedeOpenPath === selected.path) {
      const supBar = rightPane.createDiv({ cls: "wb-inline-supersede" });
      supBar.createSpan({ text: "替代文档：" });
      const candidates = docs
        .filter((d) => d.path !== selected.path && d.status === "active" && d.zone === "formal")
        .sort((a, b) => (a.anchor === selected.anchor ? 0 : 1) - (b.anchor === selected.anchor ? 0 : 1) || b.updated.localeCompare(a.updated));
      const sel = supBar.createEl("select", { cls: "wb-sup-select" });
      for (const c of candidates) {
        sel.createEl("option", { value: c.path, text: `[${c.domain}] ${c.title}` });
      }
      const confirmBtn = supBar.createEl("button", { text: "确认废止", cls: "wb-btn wb-btn-sm wb-btn-primary", type: "button" });
      confirmBtn.onclick = async () => {
        const targetDoc = candidates.find((c) => c.path === sel.value);
        if (!targetDoc) return;
        await supersedeDocFile(app, selected.file, targetDoc.file);
        state.supersedeOpenPath = null;
        state.reviewedCount += 1;
        new Notice(`已标记废止 → 替代：${targetDoc.title}`);
        callbacks.onMutated();
      };
      const cancelBtn = supBar.createEl("button", { text: "取消", cls: "wb-btn wb-btn-sm", type: "button" });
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
      promoteBtn.createSpan({ text: "转正入库" });
      promoteBtn.onclick = () => callbacks.onOpenIngestModal();

      const dropBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-danger", type: "button" });
      appendWbIcon(dropBtn, "trash", "wb-svg-icon wb-svg-xs");
      dropBtn.createSpan({ text: "移入回收站" });
      dropBtn.onclick = async () => {
        const name = selected.title;
        await app.vault.trash(selected.file, true);
        state.reviewedCount += 1;
        state.selectedPath = null;
        new Notice(`已移入系统回收站：${name}`);
        callbacks.onMutated();
      };
    } else if (selected.status === "superseded" || selected.status === "archived") {
      actLeft.createSpan({
        text: selected.supersededBy ? `替代文档：${selected.supersededBy}` : "已归档文档",
        cls: "wb-muted-hint",
      });
    } else {
      const verifyBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm wb-btn-success", type: "button" });
      appendWbIcon(verifyBtn, "check-circle", "wb-svg-icon wb-svg-xs");
      verifyBtn.createSpan({ text: "确认仍有效" });
      verifyBtn.createSpan({ text: "V", cls: "wb-kbd-hint" });
      verifyBtn.onclick = async () => {
        await verifyDocFreshness(app, selected.file);
        state.reviewedCount += 1;
        new Notice(`已保鲜「${selected.title}」（${state.reviewedCount}/${state.goal}）`);
        callbacks.onMutated();
      };

      const supBtn = actLeft.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
      appendWbIcon(supBtn, "rotate-cw", "wb-svg-icon wb-svg-xs");
      supBtn.createSpan({ text: "标记废止" });
      supBtn.onclick = () => {
        state.supersedeOpenPath = state.supersedeOpenPath === selected.path ? null : selected.path;
        renderDetailPane(selected, fullList);
      };

      const skipBtn = actLeft.createEl("button", { text: "跳过", cls: "wb-btn wb-btn-sm wb-btn-ghost", type: "button" });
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
    openRawBtn.createSpan({ text: "打开全文" });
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
      listWrap.createDiv({ text: "当前队列已清零", cls: "wb-triage-empty-col" });
    } else {
      const frag = document.createDocumentFragment();
      for (const d of visibleList) {
        const row = createDiv({
          cls: `wb-triage-item ${selected?.path === d.path ? "is-active" : ""} ${d.status === "draft" ? "is-draft" : ""} ${d.status === "superseded" || d.status === "archived" ? "is-superseded" : ""}`,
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
        ctx.createSpan({ text: `${d.domain} · ${d.anchor}` });

        frag.appendChild(row);
      }
      listWrap.appendChild(frag);
    }

    if (hiddenCount > 0) {
      const expBtn = expandSlot.createEl("button", {
        text: `展开其余 ${hiddenCount} 条`,
        cls: "wb-link-muted wb-triage-expand-btn",
        type: "button",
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
