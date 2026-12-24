import { App, Component, MarkdownRenderer, Notice } from "obsidian";
import { appendWbIcon } from "./icons";
import { stripFrontmatterBlock } from "./ingest";
import {
  collectVaultTagVocabulary,
  DocItemMeta,
  EDITABLE_DOC_TYPES,
  getTypePillModifier,
  TYPE_LABEL,
  updateDocMetadataInline,
} from "./freshness";

export interface InlineMetaEditorOptions {
  app: App;
  metaBox: HTMLElement;
  doc: DocItemMeta;
  allDocs: DocItemMeta[];
  tagPickerOpen: boolean;
  onToggleTagPicker: () => void;
  onAfterMutate: () => void;
}

/**
 * 共享的内联元数据快改条（体裁下拉 + 商品式多标签增删 + 库内受控词表弹窗）
 * 同时复用于「晋升与保鲜工作台」与「知识与排障速查台」
 */
export function renderInlineMetaEditor(opts: InlineMetaEditorOptions): void {
  const { app, metaBox, doc, allDocs, tagPickerOpen, onToggleTagPicker, onAfterMutate } = opts;

  const inlineBar = metaBox.createDiv({ cls: "wb-inline-meta-bar" });

  // 1. 主体裁下拉
  const typeWrap = inlineBar.createDiv({ cls: "wb-inline-type-wrap" });
  typeWrap.createSpan({ text: "体裁", cls: "wb-inline-label" });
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
    new Notice(`已将体裁更新为「${TYPE_LABEL[nextType] || nextType}」`);
    onAfterMutate();
  };

  // 2. 多标签胶囊区
  const tagsWrap = inlineBar.createDiv({ cls: "wb-inline-tags-wrap" });
  appendWbIcon(tagsWrap, "tag", "wb-svg-icon wb-svg-xs wb-inline-tag-ico");
  for (const tg of doc.tags) {
    const pill = tagsWrap.createSpan({ cls: "wb-edit-tag-pill" });
    pill.createSpan({ text: tg });
    const rmBtn = pill.createEl("button", {
      text: "×",
      cls: "wb-edit-tag-rm",
      type: "button",
      attr: { title: `移除标签 ${tg}` },
    });
    rmBtn.onclick = async () => {
      const nextTags = doc.tags.filter((x) => x !== tg);
      await updateDocMetadataInline(app, doc.file, { tags: nextTags });
      new Notice(`已移除标签 #${tg}`);
      onAfterMutate();
    };
  }

  const addTagBtn = tagsWrap.createEl("button", { text: "+ 标签", cls: "wb-add-tag-btn", type: "button" });
  addTagBtn.onclick = () => onToggleTagPicker();

  if (tagPickerOpen) {
    const vocab = collectVaultTagVocabulary(allDocs)
      .filter((v) => !doc.tags.includes(v.tag))
      .slice(0, 12);
    const picker = metaBox.createDiv({ cls: "wb-tag-picker-pop" });
    const form = picker.createEl("form", { cls: "wb-tag-picker-form" });
    const input = form.createEl("input", {
      type: "text",
      cls: "wb-tag-picker-input",
      attr: { placeholder: "输入新标签后回车，或点选下方库内常用标签..." },
    });
    form.createEl("button", { text: "添加", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = input.value.trim().replace(/^#/, "");
      if (!val) return;
      const nextTags = Array.from(new Set([...doc.tags, val]));
      await updateDocMetadataInline(app, doc.file, { tags: nextTags });
      new Notice(`已添加标签 #${val}`);
      onAfterMutate();
    };

    if (vocab.length) {
      const sugRow = picker.createDiv({ cls: "wb-tag-sug-row" });
      for (const item of vocab) {
        const chip = sugRow.createEl("button", {
          text: `${item.tag} (${item.count})`,
          cls: "wb-tag-sug-chip",
          type: "button",
        });
        chip.onclick = async () => {
          const nextTags = Array.from(new Set([...doc.tags, item.tag]));
          await updateDocMetadataInline(app, doc.file, { tags: nextTags });
          new Notice(`已添加标签 #${item.tag}`);
          onAfterMutate();
        };
      }
    }
    window.setTimeout(() => input.focus(), 16);
  }
}

export interface DocPreviewOptions {
  app: App;
  bodyEl: HTMLElement;
  doc: DocItemMeta;
  allDocs: DocItemMeta[];
  maxChars: number;
  getPreviewComponent: () => Component;
  isStale: () => boolean;
  onSelectSibling?: (sibling: DocItemMeta) => void;
}

/**
 * 共享的正文 Markdown 预览 + 同归属关联文档渲染
 * 使用独立生命周期的预览 Component，切换文档时自动卸载旧子组件，杜绝内存泄漏
 */
export async function renderDocMarkdownPreview(opts: DocPreviewOptions): Promise<void> {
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
    previewMd = `${slice}\n\n> *（预览已截断，点击右下角「打开全文」查看完整内容）*`;
  }

  const mdContainer = bodyEl.createDiv({ cls: "wb-detail-md markdown-rendered" });
  if (previewMd) {
    const comp = getPreviewComponent();
    await MarkdownRenderer.render(app, previewMd, mdContainer, doc.path, comp);
  } else {
    mdContainer.createDiv({ text: "（文档暂无正文内容）", cls: "wb-muted-hint" });
  }
  if (isStale()) return;

  const siblings = allDocs
    .filter((d) => d.path !== doc.path && d.status === "active" && d.anchor === doc.anchor)
    .slice(0, 6);

  if (siblings.length) {
    const relBox = bodyEl.createDiv({ cls: "wb-related-box" });
    const relTitle = relBox.createDiv({ cls: "wb-related-title" });
    appendWbIcon(relTitle, "link", "wb-svg-icon wb-svg-xs");
    relTitle.createSpan({ text: `同${doc.anchorType === "project" ? "专题" : "主题"}关联文档（${siblings.length}）` });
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
