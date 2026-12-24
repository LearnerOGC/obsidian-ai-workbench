import { getConfiguredDomains, getPrimaryDomain } from "./freshness";
import { App, Modal, Notice, TFile } from "obsidian";
import { IngestRules, WorkbenchConfig } from "./types";
import { appendWbIcon } from "./icons";
import {
  buildStandardMarkdown,
  computeRelatedCandidates,
  ensureFolder,
  extractEntities,
  formatToday,
  inferClassification,
  loadIngestRules,
  RelatedCandidate,
  sanitizeContent,
  sanitizeFilename,
  syncBidirectionalRelated,
} from "./ingest";

export class NewNoteModal extends Modal {
  private config: WorkbenchConfig;
  private defaultDomain: string;
  private defaultProject: string;
  private onCreated: () => void;

  constructor(app: App, config: WorkbenchConfig, onCreated: () => void, defaultDomain = "", defaultProject = "") {
    super(app);
    this.config = config;
    this.onCreated = onCreated;
    this.defaultDomain = defaultDomain || getPrimaryDomain(config);
    this.defaultProject = defaultProject;
  }

  async onOpen(): Promise<void> {
    const rules = await loadIngestRules(this.app, this.config.quickActions.ingestRulesPath);
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "新建标准化笔记", cls: "wb-modal-title" });

    const titleInput = this.addInput(contentEl, "笔记标题", "例如：Redis 连接池耗尽排查复盘");
    const grid = contentEl.createDiv({ cls: "wb-form-grid-2" });
    const domainSel = this.addSelect(grid, "常驻场景域（domain）", getConfiguredDomains(this.config).map((d): [string, string] => [d, d]), this.defaultDomain);
    const typeSel = this.addSelect(grid, "体裁模板（type）", [
      ["knowledge", "架构与功能梳理 (knowledge)"],
      ["decision", "架构/方案决策记录 (decision)"],
      ["troubleshoot", "问题排查复盘 (troubleshoot)"],
      ["pitfall", "踩坑速查卡 (pitfall)"],
      ["reference", "参考规范与 SOP (reference)"],
    ], "knowledge");

    const upInput = this.addInput(contentEl, "纵向主干（up · 自动联动）", "");
    upInput.readOnly = true;
    const syncUp = () => {
      upInput.value = `[[30-Knowledge/00-场景枢纽/${domainSel.value}总览]]`;
    };
    syncUp();
    domainSel.addEventListener("change", syncUp);

    const activeProjects = this.getActiveProjects();
    const projSel = this.addSelect(contentEl, "关联在推专题（project · 可选）", [
      ["", "（不挂具体专题，仅挂场景主干）"],
      ...activeProjects.map((p): [string, string] => [`[[20-Projects/${p.basename}]]`, p.basename]),
    ], this.defaultProject);

    const sourceInput = this.addInput(contentEl, "原始信源 / 依据（source · 选填，决策与排障建议留痕）", "例如：PR #128 / 评审纪要 / 线上日志 / 原文链接");
    const entitiesInput = this.addInput(contentEl, "核心工程实体（逗号分隔，自动结合标题识别并双向织网）", "如：Redis, Kafka, PostgreSQL, Docker");

    const relPreviewRow = contentEl.createDiv({ cls: "wb-form-row" });
    const relPreviewLabel = relPreviewRow.createEl("label", { text: "自动横向双向织网候选（实时计算）" });
    const relPreviewHost = relPreviewRow.createDiv({ cls: "wb-rel-list" });
    let checkboxes: Array<{ cb: HTMLInputElement; cand: RelatedCandidate }> = [];

    const collectMergedEntities = (): string[] => {
      const manual = entitiesInput.value
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const auto = extractEntities(`${titleInput.value}\n${entitiesInput.value}`, rules);
      return Array.from(new Set([...manual, ...auto]));
    };

    const refreshCandidates = () => {
      relPreviewHost.empty();
      checkboxes = [];
      const ents = collectMergedEntities();
      relPreviewLabel.setText(`自动横向双向织网候选（命中实体：${ents.join(", ") || "无"}）`);
      const cands = computeRelatedCandidates(this.app, rules, "", ents, projSel.value);
      if (!cands.length) {
        relPreviewHost.createDiv({ text: "输入标题/实体或选择专题后将自动匹配高置信度关联文档", cls: "wb-muted-hint" });
        return;
      }
      for (const c of cands) {
        const lbl = relPreviewHost.createEl("label", { cls: "wb-rel-item" });
        const cb = lbl.createEl("input", { type: "checkbox" });
        cb.checked = true;
        lbl.createSpan({ text: `${c.title}（${c.reasons.join("、")}，得分 ${c.score}）` });
        checkboxes.push({ cb, cand: c });
      }
    };
    refreshCandidates();
    titleInput.addEventListener("input", refreshCandidates);
    entitiesInput.addEventListener("input", refreshCandidates);
    projSel.addEventListener("change", refreshCandidates);

    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const cancelBtn = foot.createEl("button", { text: "取消", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const okBtn = foot.createEl("button", { text: "创建并双向织网", cls: "wb-btn wb-btn-primary" });
    okBtn.onclick = async () => {
      const rawTitle = titleInput.value.trim();
      if (!rawTitle) {
        new Notice("请先输入笔记标题");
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
        new Notice(`文件已存在：${targetPath}`);
        return;
      }
      const entities = collectMergedEntities();
      const chosenRelated = checkboxes
        .filter((x) => x.cb.checked)
        .map((x) => ({ pathNoExt: x.cand.pathNoExt, title: x.cand.title, reasons: x.cand.reasons }));
      const upNoExt = `30-Knowledge/00-场景枢纽/${domain}总览`;
      const today = formatToday();
      const sourceText = sourceInput.value.trim();
      const bodyTemplate =
        type === "decision"
          ? `# ${title}\n\n## 1. 当前唯一生效结论\n\n- \n\n## 2. 拍板原因与适用前提\n\n- **原因**：\n- **适用范围 / 版本 / 环境**：\n\n## 3. 原始出处与原话\n\n- **原始信源**：${sourceText || "（补充 PR / Commit / 评审纪要 / 原文）"}\n- **关键原话 / 依据**：\n\n## 4. 历史决策与废止记录\n\n- （被推翻的旧方案下沉至此；若拆篇替代旧文档，请把旧文档标为 \`status: superseded\` 并填写 \`superseded_by\`）\n`
          : type === "troubleshoot"
          ? `# ${title}\n\n## 1. 现象与适用范围\n\n## 2. 根因定位\n\n## 3. 已验证解法与止血步骤\n\n## 4. 防再发检验\n`
          : type === "pitfall"
          ? `# ${title}\n\n- **现象**：\n- **根因**：\n- **已验证唯一正确做法**：\n- **适用范围 / 版本**：\n`
          : type === "reference"
          ? `# ${title}\n\n## 1. 适用范围与前置检查\n\n## 2. 标准操作步骤\n\n## 3. 回滚与异常处理\n`
          : `# ${title}\n\n## 1. 背景与边界\n\n## 2. 核心架构与数据流\n\n## 3. 关键约束与结论\n\n## 4. 历史决策与废止记录\n`;

      const content = buildStandardMarkdown({
        title,
        domain,
        type,
        upPathNoExt: upNoExt,
        projectLink: projSel.value,
        entities,
        related: chosenRelated,
        sourceRef: "Vault 原生新建",
        source: sourceText || undefined,
        sourceDate: sourceText || type === "decision" ? today : undefined,
        verifiedAt: type === "decision" ? today : undefined,
        body: bodyTemplate,
      });
      const created = await this.app.vault.create(targetPath, content);
      const targetNoExt = targetPath.replace(/\.md$/i, "");
      const backlinked = chosenRelated.length
        ? await syncBidirectionalRelated(this.app, targetNoExt, title, chosenRelated)
        : 0;
      this.close();
      this.onCreated();
      await this.app.workspace.getLeaf(false).openFile(created);
      new Notice(backlinked > 0 ? `已创建并双向织网 ${backlinked} 篇关联笔记` : `已创建标准笔记：${targetPath}`);
    };
  }

  private getActiveProjects(): TFile[] {
    const folder = `${this.config.projects.folder}/`;
    return this.app.vault
      .getMarkdownFiles()
      .filter((f) => f.path.startsWith(folder))
      .filter((f) => {
        const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
        return fm?.type === "project" && fm?.status === "active";
      });
  }

  private addInput(parent: HTMLElement, label: string, placeholder: string): HTMLInputElement {
    const row = parent.createDiv({ cls: "wb-form-row" });
    row.createEl("label", { text: label });
    return row.createEl("input", { type: "text", cls: "wb-input", attr: { placeholder } });
  }

  private addSelect(parent: HTMLElement, label: string, options: Array<[string, string]>, value: string): HTMLSelectElement {
    const row = parent.createDiv({ cls: "wb-form-row" });
    row.createEl("label", { text: label });
    const sel = row.createEl("select", { cls: "wb-input" });
    for (const [val, txt] of options) {
      const opt = sel.createEl("option", { value: val, text: txt });
      if (val === value) opt.selected = true;
    }
    return sel;
  }
}

export class NewProjectModal extends Modal {
  private config: WorkbenchConfig;
  private onCreated: () => void;

  constructor(app: App, config: WorkbenchConfig, onCreated: () => void) {
    super(app);
    this.config = config;
    this.onCreated = onCreated;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "新建在推专题（20-Projects/）", cls: "wb-modal-title" });

    const r1 = contentEl.createDiv({ cls: "wb-form-row" });
    r1.createEl("label", { text: "专题名称（扁平化落盘 20-Projects/<名称>.md）" });
    const nameInput = r1.createEl("input", { type: "text", cls: "wb-input", attr: { placeholder: "例如：学习计划 App 双语阅读器 V1.2" } });

    const grid = contentEl.createDiv({ cls: "wb-form-grid-2" });
    const r2 = grid.createDiv({ cls: "wb-form-row" });
    r2.createEl("label", { text: "所属常驻场景域（domain）" });
    const domainSel = r2.createEl("select", { cls: "wb-input" });
    getConfiguredDomains(this.config).forEach((d) => domainSel.createEl("option", { value: d, text: d }));

    const r3 = grid.createDiv({ cls: "wb-form-row" });
    r3.createEl("label", { text: "优先级（priority）" });
    const prioSel = r3.createEl("select", { cls: "wb-input" });
    [["P0", "P0（核心攻坚）"], ["P1", "P1（常规在推）"], ["P2", "P2（探索储备）"]].forEach(([v, t]) => {
      const opt = prioSel.createEl("option", { value: v, text: t });
      if (v === "P1") opt.selected = true;
    });

    const r4 = contentEl.createDiv({ cls: "wb-form-row" });
    r4.createEl("label", { text: "一句话初始进展（progress）" });
    const progInput = r4.createEl("input", { type: "text", cls: "wb-input", attr: { placeholder: "例如：方案评审通过，联调推进中" } });

    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const cancelBtn = foot.createEl("button", { text: "取消", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const okBtn = foot.createEl("button", { text: "创建专题并进入", cls: "wb-btn wb-btn-primary" });
    okBtn.onclick = async () => {
      const name = sanitizeFilename(nameInput.value.trim());
      if (!name) {
        new Notice("请先输入在推专题名称");
        return;
      }
      const domain = domainSel.value;
      const priority = prioSel.value;
      const progress = progInput.value.trim() || "专题启动中，待拆解里程碑与本周待办";
      const targetPath = `${this.config.projects.folder}/${name}.md`;
      await ensureFolder(this.app, this.config.projects.folder);
      if (this.app.vault.getAbstractFileByPath(targetPath)) {
        new Notice(`专题已存在：${targetPath}`);
        return;
      }
      const today = formatToday();
      const content = `---\ntype: project\nstatus: active\ndomain: ${domain}\npriority: ${priority}\nprogress: "${progress.replace(/"/g, '\\"')}"\ncover: ""\nupdated: "${today}"\ntags:\n  - project\n  - ${domain}\nsummary: "${progress.replace(/"/g, '\\"')}"\n---\n\n# ${name}\n\n> 所属场景：[[30-Knowledge/00-场景枢纽/${domain}总览|${domain}总览]]\n\n## 目标与边界\n\n- \n\n## 当前状态\n\n- ${progress}\n\n## 已确认决策\n\n- （仅记录已拍板决策并附日期/出处，未拍板提案放下方「待决问题」）\n\n## 待决问题\n\n- \n\n## 本周待办\n\n- [ ] \n\n## 关联沉淀\n\n![[00-Meta/Bases/专题关联沉淀.base]]\n`;
      const created = await this.app.vault.create(targetPath, content);
      this.close();
      this.onCreated();
      await this.app.workspace.getLeaf(false).openFile(created);
      new Notice(`已创建专题：${targetPath}`);
    };
  }
}

export class EditProjectModal extends Modal {
  private file: TFile;
  private config: WorkbenchConfig;
  private onSaved: () => void;

  constructor(app: App, file: TFile, config: WorkbenchConfig, onSaved: () => void) {
    super(app);
    this.file = file;
    this.config = config;
    this.onSaved = onSaved;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    const fm = this.app.metadataCache.getFileCache(this.file)?.frontmatter || {};
    contentEl.createEl("h3", { text: `更新进展 · ${this.file.basename}`, cls: "wb-modal-title" });

    const r1 = contentEl.createDiv({ cls: "wb-form-row" });
    r1.createEl("label", { text: "一句话实时进展（progress，原子写回 YAML）" });
    const progInput = r1.createEl("input", { type: "text", cls: "wb-input", value: String(fm.progress || fm.summary || "") });

    const r2 = contentEl.createDiv({ cls: "wb-form-row" });
    r2.createEl("label", { text: "专题状态（status）" });
    const statusSel = r2.createEl("select", { cls: "wb-input" });
    [
      ["active", "active（在推，展示在首页动态）"],
      ["paused", "paused（暂挂）"],
      ["archived", "archived（完结归档，迁入 90-Archive/Projects/）"],
    ].forEach(([v, t]) => {
      const opt = statusSel.createEl("option", { value: v, text: t });
      if (v === String(fm.status || "active")) opt.selected = true;
    });

    const foot = contentEl.createDiv({ cls: "wb-modal-foot" });
    const cancelBtn = foot.createEl("button", { text: "取消", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const okBtn = foot.createEl("button", { text: "保存并更新日期", cls: "wb-btn wb-btn-primary" });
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
        new Notice(`已归档专题至 ${dest}`);
      } else {
        new Notice(`已原子更新「${this.file.basename}」进展`);
      }
      this.close();
      this.onSaved();
    };
  }
}

export class TopViewsModal extends Modal {
  private viewCounts: Record<string, number>;
  private excludes: string[];
  private onTogglePin: (file: TFile) => Promise<void>;

  constructor(
    app: App,
    viewCounts: Record<string, number>,
    excludes: string[],
    onTogglePin: (file: TFile) => Promise<void>
  ) {
    super(app);
    this.viewCounts = viewCounts;
    this.excludes = excludes;
    this.onTogglePin = onTogglePin;
  }

  onOpen(): void {
    this.render();
  }

  private render(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "高频常看榜单（本机 Top 10）", cls: "wb-modal-title" });
    contentEl.createDiv({
      text: "仅基于本机端侧打开频次统计（不改写 Markdown YAML、不跨端同步），点击星标可一键置顶至首页「高频速查」。",
      cls: "wb-modal-subtitle",
    });

    const entries: Array<{ file: TFile; count: number }> = [];
    for (const [path, count] of Object.entries(this.viewCounts)) {
      if (count <= 0) continue;
      if (this.excludes.some((ex) => path.startsWith(ex))) continue;
      const af = this.app.vault.getAbstractFileByPath(path);
      if (af instanceof TFile && af.extension === "md") {
        entries.push({ file: af, count });
      }
    }
    entries.sort((a, b) => b.count - a.count || b.file.stat.mtime - a.file.stat.mtime);
    const top10 = entries.slice(0, 10);

    const list = contentEl.createDiv({ cls: "wb-topviews-list" });
    if (!top10.length) {
      list.createDiv({
        text: "暂无本机打开统计记录。日常阅读笔记后将自动累计并在此呈现。",
        cls: "wb-empty-state",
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

        row.createSpan({ text: `${count} 次`, cls: "wb-topview-count" });

        const pinBtn = row.createEl("button", {
          cls: `wb-icon-btn ${isPinned ? "is-pinned" : ""}`,
          attr: { title: isPinned ? "已置顶高频速查（点击取消）" : "置顶至高频速查", "aria-label": "切换高频速查置顶" },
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
    const closeBtn = foot.createEl("button", { text: "关闭", cls: "wb-btn" });
    closeBtn.onclick = () => this.close();
  }
}

export class IngestModal extends Modal {
  private config: WorkbenchConfig;
  private onDone: () => void;
  private rules!: IngestRules;
  private activeTab: "inbox" | "external" = "inbox";
  private inboxFiles: TFile[] = [];
  private selectedInbox: TFile | null = null;
  private externalDoc: { name: string; content: string } | null = null;

  constructor(app: App, config: WorkbenchConfig, onDone: () => void) {
    super(app);
    this.config = config;
    this.onDone = onDone;
  }

  async onOpen(): Promise<void> {
    this.modalEl.addClass("wb-modal-wide");
    this.rules = await loadIngestRules(this.app, this.config.quickActions.ingestRulesPath);
    this.refreshInboxList();
    this.render();
  }

  private refreshInboxList(): void {
    const prefix = `${this.config.quickActions.inboxFolder}/`;
    this.inboxFiles = this.app.vault
      .getMarkdownFiles()
      .filter((f) => f.path.startsWith(prefix) && f.name !== "README.md")
      .sort((a, b) => b.stat.mtime - a.stat.mtime);
    if (!this.selectedInbox || !this.inboxFiles.some((f) => f.path === this.selectedInbox?.path)) {
      this.selectedInbox = this.inboxFiles[0] || null;
    }
  }

  private async render(): Promise<void> {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("wb-modal");
    contentEl.createEl("h3", { text: "标准导入与收件箱转正（可编辑纠偏 · 原文预览 · 废稿丢弃）", cls: "wb-modal-title" });

    const tabs = contentEl.createDiv({ cls: "wb-tabs" });
    const t1 = tabs.createEl("button", {
      text: `收件箱转正（${this.inboxFiles.length}）`,
      cls: `wb-tab-btn ${this.activeTab === "inbox" ? "is-active" : ""}`,
    });
    const t2 = tabs.createEl("button", {
      text: "从外部 Markdown 文件导入",
      cls: `wb-tab-btn ${this.activeTab === "external" ? "is-active" : ""}`,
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

  private async renderInboxTab(container: HTMLElement): Promise<void> {
    if (!this.inboxFiles.length || !this.selectedInbox) {
      container.createDiv({ text: "10-Inbox/ 已清空，所有草稿与会话提炼均已处理完毕。", cls: "wb-empty-state" });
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
      inboxFile: this.selectedInbox,
    });
  }

  private async renderExternalTab(container: HTMLElement): Promise<void> {
    const dropBox = container.createDiv({ cls: "wb-drop-zone" });
    dropBox.createDiv({ text: "选择本地 Markdown 文件（自动脱敏本机路径 + 高阈值实体织网 + source_ref 防重）", cls: "wb-drop-title" });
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
        inboxFile: null,
      });
    }
  }

  private renderIngestForm(
    host: HTMLElement,
    doc: { title: string; sourceRef: string; rawContent: string; inboxFile: TFile | null }
  ): void {
    const san = sanitizeContent(doc.rawContent, this.rules);
    if (san.blocked) {
      host.createDiv({ text: `已拦截：${san.blocked}`, cls: "wb-alert-danger" });
      return;
    }
    const inf = inferClassification(doc.sourceRef + " " + doc.title, san.text, this.rules);
    const entities = extractEntities(`${doc.title}\n${san.text}`, this.rules);

    const rTitle = host.createDiv({ cls: "wb-form-row" });
    rTitle.createEl("label", { text: "入库标题（可微调清洗）" });
    const titleInput = rTitle.createEl("input", { type: "text", cls: "wb-input", value: sanitizeFilename(doc.title) });

    const g1 = host.createDiv({ cls: "wb-form-grid-2" });
    const rDom = g1.createDiv({ cls: "wb-form-row" });
    rDom.createEl("label", { text: "常驻场景域（domain · 联动 up）" });
    const domSel = rDom.createEl("select", { cls: "wb-input" });
    getConfiguredDomains(this.config).forEach((d) => {
      const o = domSel.createEl("option", { value: d, text: d });
      if (d === inf.domain) o.selected = true;
    });

    const rType = g1.createDiv({ cls: "wb-form-row" });
    rType.createEl("label", { text: "体裁（type）" });
    const typeSel = rType.createEl("select", { cls: "wb-input" });
    [
      ["knowledge", "架构与梳理 (knowledge)"],
      ["decision", "架构/方案决策记录 (decision)"],
      ["troubleshoot", "问题排查复盘 (troubleshoot)"],
      ["pitfall", "踩坑速查卡 (pitfall)"],
      ["reference", "参考规范 SOP (reference)"],
    ].forEach(([v, t]) => {
      const o = typeSel.createEl("option", { value: v, text: t });
      if (v === inf.type) o.selected = true;
    });

    const g2 = host.createDiv({ cls: "wb-form-grid-2" });
    const rSub = g2.createDiv({ cls: "wb-form-row" });
    rSub.createEl("label", { text: "目标子目录（可选）" });
    const subInput = rSub.createEl("input", { type: "text", cls: "wb-input", value: inf.subdir, attr: { placeholder: "如：出海运维与架构" } });

    const rProj = g2.createDiv({ cls: "wb-form-row" });
    rProj.createEl("label", { text: "挂载在推专题（project · 可选）" });
    const projSel = rProj.createEl("select", { cls: "wb-input" });
    projSel.createEl("option", { value: "", text: "（不挂具体专题，仅挂场景主干）" });
    const projPrefix = `${this.config.projects.folder}/`;
    this.app.vault
      .getMarkdownFiles()
      .filter((f) => f.path.startsWith(projPrefix) && this.app.metadataCache.getFileCache(f)?.frontmatter?.status === "active")
      .forEach((p) => projSel.createEl("option", { value: `[[20-Projects/${p.basename}]]`, text: p.basename }));

    const previewPathEl = host.createDiv({ cls: "wb-path-preview" });
    const updatePreviewPath = () => {
      const rootDir = typeSel.value === "reference" ? "40-Reference" : "30-Knowledge";
      const sub = subInput.value.trim() && rootDir === "30-Knowledge" ? `${sanitizeFilename(subInput.value.trim())}/` : "";
      previewPathEl.setText(`落盘路径：${rootDir}/${domSel.value}/${sub}${sanitizeFilename(titleInput.value || "untitled")}.md ｜ 主干：[[30-Knowledge/00-场景枢纽/${domSel.value}总览]]`);
    };
    updatePreviewPath();
    domSel.onchange = updatePreviewPath;
    typeSel.onchange = updatePreviewPath;
    subInput.oninput = updatePreviewPath;
    titleInput.oninput = updatePreviewPath;

    const rEnt = host.createDiv({ cls: "wb-form-row" });
    rEnt.createEl("label", { text: "核心工程实体（可补充修改，逗号分隔，实时重算横向织网）" });
    const entInput = rEnt.createEl("input", {
      type: "text",
      cls: "wb-input",
      value: entities.join(", "),
      attr: { placeholder: "如：Redis, Kafka, Obsidian Bases, MCP" },
    });

    const details = host.createEl("details", { cls: "wb-preview-details" });
    details.createEl("summary", { text: `展开预览源文档正文（${san.notes.length ? san.notes.join("；") : "0 本机绝对路径，脱敏门禁通过"}）` });
    details.createEl("pre", { text: san.text.slice(0, 2000), cls: "wb-preview-pre" });

    const relRow = host.createDiv({ cls: "wb-form-row" });
    const relLabel = relRow.createEl("label", { text: "高阈值横向双向织网候选" });
    const relHost = relRow.createDiv({ cls: "wb-rel-list" });
    const extraSel = relRow.createEl("select", { cls: "wb-input wb-extra-rel" });

    let checkboxes: Array<{ cb: HTMLInputElement; cand: RelatedCandidate }> = [];
    const getCurrentEntities = (): string[] =>
      Array.from(
        new Set(
          entInput.value
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );

    const renderRelatedCandidates = () => {
      const curEnts = getCurrentEntities();
      const candidates = computeRelatedCandidates(this.app, this.rules, "", curEnts, projSel.value);
      relLabel.setText(`高阈值横向双向织网候选（命中实体：${curEnts.join(", ") || "无"}）`);
      relHost.empty();
      checkboxes = [];
      if (candidates.length) {
        for (const c of candidates) {
          const lbl = relHost.createEl("label", { cls: "wb-rel-item" });
          const cb = lbl.createEl("input", { type: "checkbox" });
          cb.checked = true;
          lbl.createSpan({ text: `${c.title}（${c.reasons.join("、")}，得分 ${c.score}）` });
          checkboxes.push({ cb, cand: c });
        }
      } else {
        relHost.createDiv({ text: "暂无得分 >= 4 的高置信度自动推荐（可下方手动补挂）", cls: "wb-muted-hint" });
      }
      const prevExtra = extraSel.value;
      extraSel.empty();
      extraSel.createEl("option", { value: "", text: "+ 手动补挂库内已有文档（可选）..." });
      this.app.vault
        .getMarkdownFiles()
        .filter(
          (f) =>
            (f.path.startsWith("30-Knowledge/") || f.path.startsWith("40-Reference/") || f.path.startsWith("00-Meta/")) &&
            !f.path.includes("00-场景枢纽") &&
            !f.path.startsWith("00-Meta/Assets/") &&
            !f.path.startsWith("00-Meta/Bases/") &&
            f.path !== "00-Meta/深度体检报告.md" &&
            f.name !== "README.md"
        )
        .forEach((f) => {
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
      discardBtn.createSpan({ text: "丢弃此草稿" });
      discardBtn.onclick = async () => {
        if (!doc.inboxFile) return;
        await this.app.vault.trash(doc.inboxFile, false);
        new Notice(`已将草稿移入回收站：${doc.inboxFile.basename}`);
        this.refreshInboxList();
        this.onDone();
        this.render();
      };
    }
    const rightBtns = foot.createDiv({ cls: "wb-btn-group" });
    const cancelBtn = rightBtns.createEl("button", { text: "关闭", cls: "wb-btn" });
    cancelBtn.onclick = () => this.close();
    const confirmBtn = rightBtns.createEl("button", { text: "确认标准化入库并双向织网", cls: "wb-btn wb-btn-primary" });
    confirmBtn.onclick = async () => {
      const cleanTitle = sanitizeFilename(titleInput.value.trim());
      if (!cleanTitle) {
        new Notice("请输入有效的入库标题");
        return;
      }
      const domain = domSel.value;
      const type = typeSel.value;
      const rootDir = type === "reference" ? "40-Reference" : "30-Knowledge";
      const sub = subInput.value.trim() && rootDir === "30-Knowledge" ? sanitizeFilename(subInput.value.trim()) : "";
      const folder = sub ? `${rootDir}/${domain}/${sub}` : `${rootDir}/${domain}`;
      const destPath = `${folder}/${cleanTitle}.md`;
      if (destPath.length > 150) {
        new Notice(`目标路径超过 150 字符（${destPath.length}），请缩短标题或子目录`);
        return;
      }
      const finalEntities = getCurrentEntities();
      const chosenRelated = checkboxes
        .filter((x) => x.cb.checked)
        .map((x) => ({ pathNoExt: x.cand.pathNoExt, title: x.cand.title, reasons: x.cand.reasons }));
      if (extraSel.value) {
        const parts = extraSel.value.split("/");
        chosenRelated.push({ pathNoExt: extraSel.value, title: parts[parts.length - 1], reasons: ["手动关联"] });
      }
      const upPathNoExt = this.rules.hubByDomain?.[domain] || `30-Knowledge/00-场景枢纽/${domain}总览`;
      const finalMd = buildStandardMarkdown({
        title: cleanTitle,
        domain,
        type,
        upPathNoExt,
        projectLink: projSel.value,
        entities: finalEntities,
        related: chosenRelated,
        sourceRef: doc.sourceRef,
        body: san.text,
      });

      await ensureFolder(this.app, folder);
      const existing = this.app.vault.getAbstractFileByPath(destPath);
      let outFile: TFile;
      if (existing instanceof TFile) {
        await this.app.vault.modify(existing, finalMd);
        outFile = existing;
      } else {
        outFile = await this.app.vault.create(destPath, finalMd);
      }
      const destNoExt = destPath.replace(/\.md$/i, "");
      const backlinked = chosenRelated.length
        ? await syncBidirectionalRelated(this.app, destNoExt, cleanTitle, chosenRelated)
        : 0;

      if (doc.inboxFile) {
        await this.app.vault.trash(doc.inboxFile, false);
      }
      this.close();
      this.onDone();
      await this.app.workspace.getLeaf(false).openFile(outFile);
      new Notice(backlinked > 0 ? `已入库并双向织网 ${backlinked} 篇关联笔记` : `已标准化入库：${destPath}`);
    };
  }
}
