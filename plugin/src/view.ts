import { Component, ItemView, normalizePath, Notice, TFile, WorkspaceLeaf } from "obsidian";
import { TodoRecord, WorkbenchConfig } from "./types";
import { ensureFolder, formatToday, getISOWeekString } from "./ingest";
import { EditProjectModal, IngestModal, NewNoteModal, NewProjectModal } from "./modals";
import { appendWbIcon, WbIconName } from "./icons";
import {
  calcDaysAgo,
  collectAllGovernedDocs,
  DocItemMeta,
  getDomainIcon,
  getDomainTone,
  getPrimaryDomain,
  evaluateDocMeta,
  getTypePillModifier,
  TYPE_LABEL,
  verifyDocFreshness,
} from "./freshness";
import { getTriageQueue, renderTriageSubView, TriageState, TriageTab } from "./triageView";
import { createDefaultExplorerState, ExplorerState, renderExplorerSubView } from "./explorerView";
import { createDefaultProjectState, ProjectViewState, renderProjectSubView } from "./projectView";
import type WorkbenchHomePlugin from "./main";

export const WORKBENCH_VIEW_TYPE = "workbench-home-view";

type WorkbenchRoute = "home" | "triage" | "explorer" | "project";

export class WorkbenchHomeView extends ItemView {
  private plugin: WorkbenchHomePlugin;
  private route: WorkbenchRoute = "home";
  private showCompletedTodos = false;
  private inlineTodoOpen = false;
  private renderSeq = 0;

  private triageState: TriageState = {
    tab: "focus",
    expanded: false,
    selectedPath: null,
    reviewedCount: 0,
    goal: 3,
    supersedeOpenPath: null,
    tagPickerOpenPath: null,
  };

  private explorerState: ExplorerState = createDefaultExplorerState();
  private projectState: ProjectViewState = createDefaultProjectState();

  private docsCache: DocItemMeta[] | null = null;
  private lastGovernedDocs: DocItemMeta[] = [];
  private previewComp: Component | null = null;
  private narrativeComp: Component | null = null;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: WorkbenchHomePlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return WORKBENCH_VIEW_TYPE;
  }

  getDisplayText(): string {
    if (this.route === "triage") return "工作台 · 晋升与保鲜";
    if (this.route === "explorer") return "工作台 · 知识速查台";
    if (this.route === "project") {
      const name = this.projectState.projectPath.split("/").pop()?.replace(/\.md$/i, "") || "项目专题";
      return `工作台 · ${name}`;
    }
    return "工作台";
  }

  getIcon(): string {
    return "home";
  }

  async onOpen(): Promise<void> {
    this.keydownHandler = (e: KeyboardEvent) => this.handleKeydown(e);
    document.addEventListener("keydown", this.keydownHandler);
    await this.render();
  }

  async onClose(): Promise<void> {
    if (this.keydownHandler) {
      document.removeEventListener("keydown", this.keydownHandler);
      this.keydownHandler = null;
    }
    this.resetPreviewComponent();
    this.resetNarrativeComponent();
    this.docsCache = null;
  }

  invalidateCache(): void {
    this.docsCache = null;
  }

  private resetPreviewComponent(): void {
    if (this.previewComp) {
      this.previewComp.unload();
      this.previewComp = null;
    }
  }

  private resetNarrativeComponent(): void {
    if (this.narrativeComp) {
      this.narrativeComp.unload();
      this.narrativeComp = null;
    }
  }

  private getFreshPreviewComponent(): Component {
    this.resetPreviewComponent();
    const comp = new Component();
    comp.load();
    this.previewComp = comp;
    return comp;
  }

  private getFreshNarrativeComponent(): Component {
    this.resetNarrativeComponent();
    const comp = new Component();
    comp.load();
    this.narrativeComp = comp;
    return comp;
  }

  private getGovernedDocs(config: WorkbenchConfig, allMdFiles?: TFile[]): DocItemMeta[] {
    if (this.docsCache) return this.docsCache;
    const files = allMdFiles || this.app.vault.getMarkdownFiles();
    this.docsCache = collectAllGovernedDocs(this.app, files, config);
    return this.docsCache;
  }

  async openTriageRoute(tab: TriageTab = "focus"): Promise<void> {
    this.route = "triage";
    this.triageState.tab = tab;
    this.triageState.expanded = false;
    this.triageState.supersedeOpenPath = null;
    this.triageState.tagPickerOpenPath = null;
    this.triageState.selectedPath = null;
    await this.render();
  }

  async openHomeRoute(): Promise<void> {
    this.route = "home";
    await this.render();
  }

  async openExplorerRoute(preset?: Partial<ExplorerState>): Promise<void> {
    this.route = "explorer";
    this.explorerState = { ...createDefaultExplorerState(), ...(preset || {}) };
    await this.render();
  }

  async openProjectRoute(projectPath: string): Promise<void> {
    this.route = "project";
    this.projectState = createDefaultProjectState(projectPath);
    await this.render();
  }

  private async handleKeydown(e: KeyboardEvent): Promise<void> {
    if (this.route !== "triage") return;
    if (this.app.workspace.activeLeaf !== this.leaf) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
      return;
    }
    if (e.key.toLowerCase() === "v" && this.triageState.selectedPath) {
      const doc = this.lastGovernedDocs.find((d) => d.path === this.triageState.selectedPath);
      if (doc && doc.zone === "formal" && doc.status !== "superseded" && doc.status !== "archived") {
        e.preventDefault();
        await verifyDocFreshness(this.app, doc.file);
        this.triageState.reviewedCount += 1;
        new Notice(`已保鲜「${doc.title}」（${this.triageState.reviewedCount}/${this.triageState.goal}）`);
        this.invalidateCache();
        await this.render();
      }
    }
  }

  async safeRender(): Promise<void> {
    const root = this.containerEl.children[1] as HTMLElement | undefined;
    const activeEl = document.activeElement;
    if (
      root &&
      activeEl instanceof HTMLElement &&
      root.contains(activeEl) &&
      (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT")
    ) {
      return;
    }
    await this.render();
  }

  async render(): Promise<void> {
    const seq = ++this.renderSeq;
    const config = this.plugin.config;
    const root = this.containerEl.children[1] as HTMLElement;

    const allMdFiles = this.route === "home" || !this.docsCache ? this.app.vault.getMarkdownFiles() : undefined;
    const governedDocs = this.getGovernedDocs(config, allMdFiles);
    this.lastGovernedDocs = governedDocs;

    if (this.route === "triage") {
      if (seq !== this.renderSeq) return;
      root.empty();
      root.addClass("wb-root");
      const shell = root.createDiv({ cls: "wb-shell" });
      const page = shell.createDiv({ cls: "wb-page wb-page-compact" });
      await renderTriageSubView({
        app: this.app,
        page,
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
            this.openTarget(config.quickActions.promotionBase || "00-Meta/Bases/晋升与保鲜总览.base");
          },
          onMutated: () => {
            this.invalidateCache();
            this.render();
          },
          getPreviewComponent: () => this.getFreshPreviewComponent(),
        },
      });
      return;
    }

    if (this.route === "explorer") {
      if (seq !== this.renderSeq) return;
      root.empty();
      root.addClass("wb-root");
      const shell = root.createDiv({ cls: "wb-shell" });
      const page = shell.createDiv({ cls: "wb-page wb-page-compact" });
      await renderExplorerSubView({
        app: this.app,
        page,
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
          getPreviewComponent: () => this.getFreshPreviewComponent(),
        },
      });
      return;
    }

    if (this.route === "project") {
      if (seq !== this.renderSeq) return;
      root.empty();
      root.addClass("wb-root");
      const shell = root.createDiv({ cls: "wb-shell" });
      const page = shell.createDiv({ cls: "wb-page wb-page-compact" });
      await renderProjectSubView({
        app: this.app,
        page,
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
          getNarrativeComponent: () => this.getFreshNarrativeComponent(),
        },
      });
      return;
    }

    this.resetPreviewComponent();
    this.resetNarrativeComponent();
    const mdFiles = allMdFiles || this.app.vault.getMarkdownFiles();

    const activeProjects = this.getActiveProjects(config, mdFiles);
    const [allTodos, prevWeekPending] = await Promise.all([
      this.collectTodos(config, activeProjects),
      this.findPrevWeekPendingTodos(config),
    ]);
    if (seq !== this.renderSeq) return;

    const prevScrollTop = root.scrollTop;
    root.empty();
    root.addClass("wb-root");

    const shell = root.createDiv({ cls: "wb-shell" });
    const page = shell.createDiv({ cls: "wb-page wb-page-compact" });

    const pendingDocs = getTriageQueue(governedDocs, "focus");
    const urgentPending = pendingDocs.some((d) => d.severity === "urgent");

    // 1. 极简顶栏 Header（4 按钮：今日日记 + 新建笔记 + 晋升与保鲜·N + 工具）
    this.renderHeader(page, config, pendingDocs.length, urgentPending);

    // 2. 第一层 C 位：项目动态（4 列实景摄影封面卡）
    this.renderProjectsSection(page, config, activeProjects);

    // 3. 第一层 C 位：非对称双栏（本周待办 44% + 最近编辑 56%）
    const twoCol = page.createDiv({ cls: "wb-two-col" });
    this.renderTodosColumn(twoCol, config, activeProjects, allTodos, prevWeekPending);
    this.renderRecentColumn(twoCol, config, mdFiles);

    // 4. 第二层主动检索：按域与主题检索（3 列克制底色卡片）
    this.renderEntriesSection(page, config, governedDocs);

    // 5. 第三层低频兜底：单行高频速查轻条
    if (config.shelf.enabled) {
      this.renderShelfStrip(page, config, mdFiles);
    }

    if (prevScrollTop > 0) {
      root.scrollTop = prevScrollTop;
    }
  }

  private renderHeader(
    page: HTMLElement,
    config: WorkbenchConfig,
    pendingCount: number,
    urgentPending: boolean
  ): void {
    const header = page.createDiv({ cls: "wb-header" });
    const left = header.createDiv({ cls: "wb-header-left" });

    const hour = new Date().getHours();
    const greetWord = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    left.createEl("h1", { text: `${greetWord}, ${config.userName}.`, cls: "wb-greeting" });

    if (config.showDateBadge) {
      const now = new Date();
      const weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
      const badge = left.createDiv({ cls: "wb-date-badge" });
      badge.createSpan({ cls: "wb-date-dot" });
      badge.createSpan({ text: `${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]}` });
    }

    const actions = header.createDiv({ cls: "wb-header-actions" });

    const dailyBtn = actions.createEl("button", { cls: "wb-btn wb-btn-primary", type: "button" });
    appendWbIcon(dailyBtn, "calendar", "wb-svg-icon wb-svg-sm");
    dailyBtn.createSpan({ text: "今日日记" });
    dailyBtn.onclick = () => this.openOrCreateDailyNote();

    const newBtn = actions.createEl("button", { cls: "wb-btn", type: "button" });
    appendWbIcon(newBtn, "plus", "wb-svg-icon wb-svg-sm");
    newBtn.createSpan({ text: "新建笔记" });
    newBtn.onclick = () => new NewNoteModal(this.app, config, () => this.render()).open();

    const triageBtn = actions.createEl("button", {
      cls: `wb-btn ${pendingCount > 0 ? "wb-btn-attention" : ""}`,
      type: "button",
      attr: { title: "进入晋升与保鲜工作台（处理待晋升草稿与超期文档）" },
    });
    appendWbIcon(triageBtn, "shield", "wb-svg-icon wb-svg-sm");
    triageBtn.createSpan({ text: "晋升与保鲜" });
    triageBtn.createSpan({
      text: String(pendingCount),
      cls: `wb-badge-count ${pendingCount === 0 ? "is-zero" : urgentPending ? "is-urgent" : ""}`,
    });
    triageBtn.onclick = () => this.openTriageRoute("focus");

    const toolBtn = actions.createEl("button", {
      cls: "wb-btn wb-btn-ghost",
      type: "button",
      attr: { title: "打开右侧工具抽屉" },
    });
    appendWbIcon(toolBtn, "sliders", "wb-svg-icon wb-svg-sm");
    toolBtn.createSpan({ text: "工具" });
    toolBtn.onclick = () => this.plugin.openDrawer();
  }

  private renderProjectsSection(page: HTMLElement, config: WorkbenchConfig, activeProjects: TFile[]): void {
    const sec = page.createEl("section", { cls: "wb-section" });
    const head = sec.createDiv({ cls: "wb-section-head" });
    const titleWrap = head.createDiv({ cls: "wb-section-title is-primary" });
    appendWbIcon(titleWrap, "layers", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleWrap.createSpan({ text: "项目动态" });
    titleWrap.createSpan({ text: String(activeProjects.length), cls: "wb-count-pill" });

    const acts = head.createDiv({ cls: "wb-section-actions" });
    const newProjBtn = acts.createEl("button", { text: "+ 新建专题", cls: "wb-link-action", type: "button" });
    newProjBtn.onclick = () => new NewProjectModal(this.app, config, () => this.render()).open();
    const allBtn = acts.createEl("button", { text: "查看全部 ›", cls: "wb-link-muted", type: "button" });
    allBtn.onclick = () => this.openTarget(config.projects.viewAllTarget);

    const grid = sec.createDiv({ cls: "wb-projects-grid" });
    const displayList = activeProjects.slice(0, config.projects.limit);
    if (!displayList.length) {
      grid.createDiv({ text: "暂无在推专题，点击右上角「+ 新建专题」创建。", cls: "wb-empty-state" });
      return;
    }

    const staleDaysLimit = config.projects.staleDaysThreshold || 14;
    for (const file of displayList) {
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter || {};
      const domain = String(fm.domain || getPrimaryDomain(config));
      const rawUpdated = String(fm.updated || formatToday());
      const shortDate = rawUpdated.length >= 10 ? rawUpdated.slice(5, 10).replace(/-/g, "/") : rawUpdated.replace(/-/g, "/");
      const progress = String(fm.progress || fm.summary || "待补充当前进展");
      const staleDays = calcDaysAgo(rawUpdated) ?? 0;
      const tone = getDomainTone(domain, config);

      const card = grid.createDiv({ cls: "wb-project-card" });
      card.dataset.tone = tone;
      card.onclick = () => this.openProjectRoute(file.path);

      const coverWrap = card.createDiv({ cls: "wb-project-cover" });
      const coverPath = this.resolveProjectCoverPath(config, domain, file.basename, String(fm.cover || ""));
      const normalized = coverPath ? normalizePath(coverPath) : "";
      const coverFile = normalized ? this.app.vault.getAbstractFileByPath(normalized) : null;
      if (coverFile instanceof TFile) {
        const img = coverWrap.createEl("img", { cls: "wb-cover-img", attr: { loading: "lazy", decoding: "async" } });
        img.src = this.app.vault.getResourcePath(coverFile);
        img.alt = file.basename;
      } else {
        coverWrap.addClass(`wb-cover-fallback-${tone}`);
      }

      if (staleDays >= staleDaysLimit) {
        coverWrap.createSpan({
          text: `${staleDays}天未更`,
          cls: `wb-stale-chip ${staleDays >= staleDaysLimit * 2 ? "is-urgent" : ""}`,
        });
      }

      const editBtn = coverWrap.createEl("button", { cls: "wb-project-edit-btn", type: "button" });
      appendWbIcon(editBtn, "edit", "wb-svg-icon wb-svg-xs");
      editBtn.createSpan({ text: "改进展" });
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

  private renderTodosColumn(
    container: HTMLElement,
    config: WorkbenchConfig,
    activeProjects: TFile[],
    allTodos: TodoRecord[],
    prevWeekPending: string[]
  ): void {
    const card = container.createDiv({ cls: "wb-bento-card" });
    const openTodos = allTodos.filter((t) => !t.done);
    const doneTodos = allTodos.filter((t) => t.done);

    const head = card.createDiv({ cls: "wb-bento-head" });
    const titleEl = head.createDiv({ cls: "wb-section-title is-primary" });
    appendWbIcon(titleEl, "check-circle", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleEl.createSpan({ text: "本周待办" });
    titleEl.createSpan({ text: `${openTodos.length}`, cls: "wb-count-pill" });

    const acts = head.createDiv({ cls: "wb-section-actions" });
    if (prevWeekPending.length > 0) {
      const rollBtn = acts.createEl("button", { cls: "wb-link-action wb-rollover-btn", type: "button" });
      appendWbIcon(rollBtn, "rotate-cw", "wb-svg-icon wb-svg-xs");
      rollBtn.createSpan({ text: `滚存上周 (${prevWeekPending.length})` });
      rollBtn.onclick = async () => {
        await this.rolloverPrevWeekTodos(config, prevWeekPending);
        await this.render();
      };
    }
    if (config.todos.allowInlineCreate) {
      const addBtn = acts.createEl("button", { text: "+ 新增", cls: "wb-link-action", type: "button" });
      addBtn.onclick = () => {
        this.inlineTodoOpen = !this.inlineTodoOpen;
        this.render();
      };
    }
    const weeklyBtn = acts.createEl("button", { text: "周记 ›", cls: "wb-link-muted", type: "button" });
    weeklyBtn.onclick = () => this.openOrCreateWeeklyNote(config);

    if (this.inlineTodoOpen) {
      const form = card.createEl("form", { cls: "wb-inline-todo-form" });
      const sel = form.createEl("select", { cls: "wb-inline-select" });
      activeProjects.forEach((p) => sel.createEl("option", { value: p.path, text: p.basename }));
      sel.createEl("option", { value: "__weekly__", text: "本周杂项（周记）" });
      const inp = form.createEl("input", {
        type: "text",
        cls: "wb-inline-input",
        attr: { placeholder: "输入待办，回车原子写入对应专题或周记杂项..." },
      });
      form.createEl("button", { text: "添加", type: "submit", cls: "wb-btn wb-btn-sm wb-btn-primary" });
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
    const visible = this.showCompletedTodos
      ? [...openTodos, ...doneTodos]
      : openTodos.slice(0, config.todos.visibleLimit || 5);

    if (!visible.length) {
      listEl.createDiv({ text: "本周未完成待办已全部清零。", cls: "wb-empty-state" });
    } else {
      for (const item of visible) {
        const row = listEl.createDiv({ cls: `wb-todo-item ${item.done ? "is-done" : ""}` });
        const checkBtn = row.createEl("button", {
          cls: "wb-todo-check",
          type: "button",
          attr: { title: "点击圆圈切换完成状态", "aria-label": "勾选待办" },
        });
        if (item.done) {
          appendWbIcon(checkBtn, "check", "wb-svg-icon wb-svg-xs");
        }
        checkBtn.onclick = async (e) => {
          e.stopPropagation();
          await this.toggleTodoItem(item);
          await this.render();
        };

        // 行动文本置顶最高对比度，专题名退居次行弱灰
        const content = row.createDiv({ cls: "wb-todo-content" });
        const descEl = content.createDiv({
          cls: "wb-todo-desc",
          text: item.text,
          attr: { title: "点击打开源文件查看或编辑" },
        });
        descEl.onclick = async () => {
          const f = this.app.vault.getAbstractFileByPath(item.filePath);
          if (f instanceof TFile) await this.app.workspace.getLeaf(false).openFile(f);
        };
        const projEl = content.createDiv({ cls: "wb-todo-project", text: item.projectLabel });
        projEl.onclick = async () => {
          const f = this.app.vault.getAbstractFileByPath(item.filePath);
          if (f instanceof TFile) await this.app.workspace.getLeaf(false).openFile(f);
        };

        const hoverActions = row.createDiv({ cls: "wb-row-hover-actions" });
        const logBtn = hoverActions.createEl("button", {
          cls: "wb-micro-btn",
          type: "button",
          attr: { title: "带 HH:MM 记入今日日记工作流水" },
        });
        appendWbIcon(logBtn, "zap", "wb-svg-icon wb-svg-xs");
        logBtn.createSpan({ text: "记流水" });
        logBtn.onclick = async (e) => {
          e.stopPropagation();
          await this.plugin.appendDailyQuickLog(`[${item.projectLabel}] ${item.text}`);
        };
      }
    }

    if (doneTodos.length > 0) {
      const foot = card.createDiv({ cls: "wb-todo-done-toggle" });
      const toggleBtn = foot.createEl("button", {
        text: this.showCompletedTodos ? `收起已完成 (${doneTodos.length})` : `已完成沉底项 (${doneTodos.length})`,
        cls: "wb-link-muted",
        type: "button",
      });
      toggleBtn.onclick = () => {
        this.showCompletedTodos = !this.showCompletedTodos;
        this.render();
      };
    }
  }

  private renderRecentColumn(container: HTMLElement, config: WorkbenchConfig, allMdFiles: TFile[]): void {
    const card = container.createDiv({ cls: "wb-bento-card" });
    const head = card.createDiv({ cls: "wb-bento-head" });
    const titleEl = head.createDiv({ cls: "wb-section-title is-primary" });
    appendWbIcon(titleEl, "clock", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleEl.createSpan({ text: "最近编辑" });

    const moreBtn = head.createEl("button", { text: "速查台 ›", cls: "wb-link-muted", type: "button" });
    moreBtn.onclick = () => this.openExplorerRoute();

    const excludes = config.recentEdits.excludes || [];
    const recentFiles = allMdFiles
      .filter((f) => !excludes.some((ex) => f.path.startsWith(ex)))
      .filter((f) => f.name !== "README.md" && f.path !== "00-Meta/深度体检报告.md")
      .sort((a, b) => b.stat.mtime - a.stat.mtime)
      .slice(0, Math.min(config.recentEdits.limit || 4, 5));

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
      ctxPill.createSpan({ text: `${meta.domain} · ${meta.anchor}` });

      const typeLabel = TYPE_LABEL[meta.type] || meta.type;
      ctxRow.createSpan({ text: typeLabel, cls: `wb-type-pill ${getTypePillModifier(meta.type)}` });

      const right = row.createDiv({ cls: "wb-recent-right" });
      const hoverActions = right.createDiv({ cls: "wb-row-hover-actions" });

      const copyBtn = hoverActions.createEl("button", {
        cls: "wb-micro-btn",
        type: "button",
        attr: { title: "复制标准双链到剪贴板" },
      });
      appendWbIcon(copyBtn, "link", "wb-svg-icon wb-svg-xs");
      copyBtn.onclick = async (e) => {
        e.stopPropagation();
        const link = this.app.fileManager.generateMarkdownLink(f, "");
        try {
          await navigator.clipboard.writeText(link);
          new Notice(`已复制双链：${link}`);
        } catch {
          new Notice(`双链：${link}`);
        }
      };

      const pinBtn = hoverActions.createEl("button", {
        cls: `wb-micro-btn wb-micro-pin ${meta.pinned ? "is-pinned" : ""}`,
        type: "button",
        attr: { title: meta.pinned ? "已置顶高频速查（点击取消）" : "置顶到高频速查" },
      });
      appendWbIcon(pinBtn, "star", "wb-svg-icon wb-svg-xs");
      pinBtn.onclick = async (e) => {
        e.stopPropagation();
        await this.plugin.togglePinFile(f);
      };

      right.createSpan({ text: this.formatRelativeTime(f.stat.mtime), cls: "wb-recent-time" });
    }
  }

  private renderEntriesSection(page: HTMLElement, config: WorkbenchConfig, governedDocs: DocItemMeta[]): void {
    const sec = page.createEl("section", { cls: "wb-section" });
    const head = sec.createDiv({ cls: "wb-section-head wb-entries-head" });
    const titleWrap = head.createDiv({ cls: "wb-section-title" });
    appendWbIcon(titleWrap, "compass", "wb-svg-icon wb-svg-sm wb-section-icon");
    titleWrap.createSpan({ text: "按域与主题检索" });

    const rightActs = head.createDiv({ cls: "wb-section-actions wb-entries-actions" });
    const searchBox = rightActs.createDiv({ cls: "wb-inline-search" });
    appendWbIcon(searchBox, "search", "wb-svg-icon wb-svg-xs wb-inline-search-icon");
    const searchInput = searchBox.createEl("input", {
      type: "search",
      cls: "wb-inline-search-input",
      attr: { placeholder: "搜标题、标签、主题或排障…" },
    });
    const clearBtn = searchBox.createEl("button", {
      cls: "wb-inline-search-clear",
      type: "button",
      attr: { "aria-label": "清空检索" },
    });
    appendWbIcon(clearBtn, "x", "wb-svg-icon wb-svg-xs");
    clearBtn.style.display = "none";

    const idxBtn = rightActs.createEl("button", { text: "高级速查台 ›", cls: "wb-link-action", type: "button" });
    idxBtn.onclick = () => this.openExplorerRoute({ query: searchInput.value.trim() });

    const resultsEl = sec.createDiv({ cls: "wb-search-results" });
    resultsEl.style.display = "none";

    const grid = sec.createDiv({ cls: "wb-entries-grid" });

    const formalDocs = governedDocs.filter((d) => d.zone === "formal" && d.status !== "archived");
    const renderSearchResults = (raw: string) => {
      const q = raw.trim().toLowerCase();
      clearBtn.style.display = q ? "inline-flex" : "none";
      if (!q) {
        resultsEl.empty();
        resultsEl.style.display = "none";
        grid.style.display = "";
        return;
      }
      const tokens = q.split(/\s+/).filter(Boolean);
      const matched = formalDocs
        .filter((d) => {
          const hay = [d.title, d.domain, d.anchor, TYPE_LABEL[d.type] || d.type, d.summary, ...d.tags, ...d.entities]
            .join(" ")
            .toLowerCase();
          return tokens.every((tk) => hay.includes(tk));
        })
        .sort((a, b) => (b.updated || "").localeCompare(a.updated || ""))
        .slice(0, 8);

      resultsEl.empty();
      resultsEl.style.display = "flex";
      grid.style.display = "none";

      if (!matched.length) {
        resultsEl.createDiv({ text: `未找到匹配「${raw.trim()}」的知识文档`, cls: "wb-empty-state" });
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
        ctxPill.createSpan({ text: `${doc.domain} · ${doc.anchor}` });
        left.createSpan({ text: TYPE_LABEL[doc.type] || doc.type, cls: `wb-type-pill ${getTypePillModifier(doc.type)}` });

        row.createSpan({ text: doc.updated.slice(5), cls: "wb-recent-time" });
      }
    };

    let homeComposing = false;
    let homeSearchTimer: number | null = null;
    const scheduleHomeSearch = () => {
      if (homeSearchTimer !== null) window.clearTimeout(homeSearchTimer);
      homeSearchTimer = window.setTimeout(() => {
        homeSearchTimer = null;
        renderSearchResults(searchInput.value);
      }, 80);
    };
    searchInput.addEventListener("compositionstart", () => { homeComposing = true; });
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
        const first = resultsEl.querySelector(".wb-search-result-row") as HTMLElement | null;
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
      const iconName = (grp.icon as WbIconName) || getDomainIcon(grp.domain, config);

      // 动态按 project/topic 归属聚合该域下的有效文档计数
      const domDocs = governedDocs.filter((d) => d.domain === grp.domain && d.zone === "formal" && d.status === "active");
      const anchorCounts = new Map<string, number>();
      for (const d of domDocs) {
        if (!d.anchor || d.anchor === "未归类") continue;
        anchorCounts.set(d.anchor, (anchorCounts.get(d.anchor) || 0) + 1);
      }
      const topAnchors = Array.from(anchorCounts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 4);

      const card = grid.createDiv({ cls: "wb-entry-card" });
      card.dataset.tone = tone;

      const gHead = card.createDiv({ cls: "wb-entry-head" });
      const headLeft = gHead.createDiv({ cls: "wb-entry-head-left" });
      const badge = headLeft.createSpan({ cls: "wb-entry-icon-badge" });
      appendWbIcon(badge, iconName, "wb-svg-icon wb-svg-xs");
      headLeft.createSpan({ text: grp.title, cls: "wb-entry-title" });

      if (grp.hubTarget) {
        const hubBtn = gHead.createEl("button", {
          text: "总览 ›",
          cls: "wb-link-muted",
          type: "button",
          attr: { title: grp.hubTarget },
        });
        hubBtn.onclick = () => this.openTarget(grp.hubTarget!);
      }

      // 动态专题/主题胶囊
      const topicsWrap = card.createDiv({ cls: "wb-entry-topics" });
      if (topAnchors.length) {
        for (const [anc, cnt] of topAnchors) {
          const chip = topicsWrap.createEl("button", { cls: "wb-topic-chip", type: "button" });
          chip.createSpan({ text: anc });
          chip.createSpan({ text: String(cnt), cls: "wb-topic-cnt" });
          chip.onclick = () => {
            const projFile = this.app.vault.getAbstractFileByPath(normalizePath(`${config.projects.folder}/${anc}.md`));
            if (projFile instanceof TFile) {
              this.openProjectRoute(projFile.path);
            } else {
              this.openExplorerRoute({ domain: grp.domain, query: anc });
            }
          };
        }
      } else {
        topicsWrap.createSpan({ text: "暂无归属专题", cls: "wb-muted-hint" });
      }

      // 底部快捷条：排障与踩坑 + SOP
      const foot = card.createDiv({ cls: "wb-entry-foot" });
      const troubleBtn = foot.createEl("button", { cls: "wb-btn wb-btn-sm", type: "button" });
      appendWbIcon(troubleBtn, "search", "wb-svg-icon wb-svg-xs");
      troubleBtn.createSpan({ text: "排障与踩坑" });
      troubleBtn.onclick = () => this.openExplorerRoute({ domain: grp.domain, type: "trouble" });

      const sopBtn = foot.createEl("button", { text: "SOP ›", cls: "wb-link-muted", type: "button" });
      sopBtn.onclick = () => this.openExplorerRoute({ domain: grp.domain, type: "reference" });
    }
  }

  private renderShelfStrip(page: HTMLElement, config: WorkbenchConfig, allMdFiles: TFile[]): void {
    const excludes = config.recentEdits.excludes || ["50-Agent-Context/", "00-Meta/Assets/", "70-Templates/", "60-Runtime/"];
    const pinnedFiles = allMdFiles
      .filter((f) => !excludes.some((ex) => f.path.startsWith(ex)))
      .filter((f) => this.app.metadataCache.getFileCache(f)?.frontmatter?.pinned === true)
      .sort((a, b) => b.stat.mtime - a.stat.mtime)
      .slice(0, config.shelf.limit || 6);

    const sec = page.createEl("section", { cls: "wb-section wb-section-last" });
    const wrap = sec.createDiv({ cls: "wb-shelf-wrap" });

    const label = wrap.createDiv({ cls: "wb-shelf-label" });
    const starWrap = label.createSpan({ cls: "wb-pin-star" });
    appendWbIcon(starWrap, "star", "wb-svg-icon wb-svg-xs");
    label.createSpan({ text: config.shelf.title || "高频速查" });

    const bar = wrap.createDiv({ cls: "wb-shelf-bar" });
    if (!pinnedFiles.length) {
      bar.createSpan({ text: "在任意笔记右上角点星标即可置顶到此处", cls: "wb-muted-hint" });
    } else {
      for (const f of pinnedFiles) {
        const fm = this.app.metadataCache.getFileCache(f)?.frontmatter || {};
        const domain = String(fm.domain || "系统");
        const tone = getDomainTone(domain, config);
        const chip = bar.createEl("button", { cls: "wb-shelf-chip", type: "button", attr: { title: f.path } });
        chip.dataset.tone = tone;
        chip.createSpan({ cls: "wb-ctx-dot" });
        chip.createSpan({ text: f.basename, cls: "wb-shelf-chip-text" });
        chip.onclick = () => this.app.workspace.getLeaf(false).openFile(f);
      }
    }

    const allBtn = wrap.createEl("button", { text: "全部 ›", cls: "wb-link-muted", type: "button" });
    allBtn.onclick = () => this.openTarget(config.shelf.viewAllTarget);
  }

  // =========================================================
  // Data Helpers & Atomic File Writers
  // =========================================================
  private getActiveProjects(config: WorkbenchConfig, allMdFiles: TFile[]): TFile[] {
    const prefix = `${config.projects.folder}/`;
    const statuses = new Set(config.projects.statusFilter || ["active"]);
    return allMdFiles
      .filter((f) => f.path.startsWith(prefix))
      .filter((f) => {
        const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
        return fm?.type === "project" && statuses.has(String(fm?.status || ""));
      })
      .sort((a, b) => {
        const ua = String(this.app.metadataCache.getFileCache(a)?.frontmatter?.updated || "");
        const ub = String(this.app.metadataCache.getFileCache(b)?.frontmatter?.updated || "");
        return ub.localeCompare(ua) || b.stat.mtime - a.stat.mtime;
      });
  }

  private resolveProjectCoverPath(config: WorkbenchConfig, domain: string, name: string, explicit: string): string {
    if (explicit) {
      const norm = normalizePath(explicit);
      if (this.app.vault.getAbstractFileByPath(norm)) return norm;
    }
    const pool = config.projects.defaultCoversByDomain?.[domain] || [];
    if (!pool.length) return "";
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return normalizePath(pool[hash % pool.length]);
  }

  private async collectTodos(config: WorkbenchConfig, activeProjects: TFile[]): Promise<TodoRecord[]> {
    const projHeading = config.todos.projectSectionHeading || "本周待办";
    const projResults = await Promise.all(
      activeProjects.map(async (pf) => {
        const content = await this.app.vault.cachedRead(pf);
        return this.parseSectionTodos(pf.path, pf.basename, false, content, projHeading);
      })
    );
    const items: TodoRecord[] = projResults.flat();
    const weekPath = `${config.todos.weeklyFolder}/${getISOWeekString()}.md`;
    const wf = this.app.vault.getAbstractFileByPath(weekPath);
    if (wf instanceof TFile) {
      const content = await this.app.vault.cachedRead(wf);
      items.push(...this.parseSectionTodos(wf.path, "本周杂项（周记）", true, content, config.todos.weeklySectionHeading || "本周杂项待办"));
    }
    return items;
  }

  private parseSectionTodos(filePath: string, label: string, isWeekly: boolean, content: string, heading: string): TodoRecord[] {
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
          isWeekly,
          text: m[2].trim(),
          done: m[1].toLowerCase() === "x",
        });
      }
    }
    return out;
  }

  private async findPrevWeekPendingTodos(config: WorkbenchConfig): Promise<string[]> {
    const prevDate = new Date(Date.now() - 7 * 86400000);
    const prevPath = `${config.todos.weeklyFolder}/${getISOWeekString(prevDate)}.md`;
    const pf = this.app.vault.getAbstractFileByPath(prevPath);
    if (!(pf instanceof TFile)) return [];
    const content = await this.app.vault.cachedRead(pf);
    return this.parseSectionTodos(pf.path, "上周杂项", true, content, config.todos.weeklySectionHeading || "本周杂项待办")
      .filter((t) => !t.done)
      .map((t) => t.text);
  }

  private async rolloverPrevWeekTodos(config: WorkbenchConfig, texts: string[]): Promise<void> {
    const wf = await this.ensureWeeklyNote(config);
    const heading = config.todos.weeklySectionHeading || "本周杂项待办";
    await this.app.vault.process(wf, (data) => {
      const existing = new Set(this.parseSectionTodos(wf.path, "", true, data, heading).map((t) => t.text));
      const toAdd = texts.filter((t) => !existing.has(t));
      if (!toAdd.length) return data;
      const block = toAdd.map((t) => `- [ ] ${t}`).join("\n");
      const marker = `## ${heading}`;
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}\n\n${block}`);
      }
      return `${data.trimEnd()}\n\n${marker}\n\n${block}\n`;
    });
    new Notice(`已滚存 ${texts.length} 条上周未完杂项待办到本周周记`);
  }

  private async toggleTodoItem(item: TodoRecord): Promise<void> {
    const f = this.app.vault.getAbstractFileByPath(item.filePath);
    if (!(f instanceof TFile)) return;
    let toggled = false;
    await this.app.vault.process(f, (data) => {
      const lines = data.split(/\r?\n/);
      const isExpectedLine = (ln: string): boolean => {
        const m = ln.match(/^\s*-\s+\[([ xX])\]\s+(.*)$/);
        return !!m && m[2].trim() === item.text;
      };
      let idx = item.lineIndex;
      if (idx < 0 || idx >= lines.length || !isExpectedLine(lines[idx])) {
        idx = lines.findIndex((ln) => isExpectedLine(ln));
      }
      if (idx >= 0) {
        lines[idx] = item.done
          ? lines[idx].replace(/-\s+\[[xX]\]/, "- [ ]")
          : lines[idx].replace(/-\s+\[ \]/, "- [x]");
        toggled = true;
      }
      return lines.join("\n");
    });
    if (toggled) {
      new Notice(item.done ? `已还原为未完成：${item.projectLabel}` : `已完成并沉底：${item.projectLabel}`);
    } else {
      new Notice("未在源文件中定位到该待办，请刷新后重试");
    }
  }

  private async addTodoItem(config: WorkbenchConfig, targetKey: string, text: string): Promise<void> {
    let file: TFile;
    let heading: string;
    if (targetKey === "__weekly__") {
      file = await this.ensureWeeklyNote(config);
      heading = config.todos.weeklySectionHeading || "本周杂项待办";
    } else {
      const f = this.app.vault.getAbstractFileByPath(targetKey);
      if (!(f instanceof TFile)) return;
      file = f;
      heading = config.todos.projectSectionHeading || "本周待办";
    }
    await this.app.vault.process(file, (data) => {
      const marker = `## ${heading}`;
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}\n\n- [ ] ${text}`);
      }
      return `${data.trimEnd()}\n\n${marker}\n\n- [ ] ${text}\n`;
    });
    new Notice(`已原子写入「${file.basename}」## ${heading}`);
  }

  private async openOrCreateDailyNote(): Promise<void> {
    const f = await this.plugin.ensureDailyNote();
    await this.app.workspace.getLeaf(false).openFile(f);
  }

  private async ensureWeeklyNote(config: WorkbenchConfig): Promise<TFile> {
    const wk = getISOWeekString();
    const folder = config.todos.weeklyFolder;
    const path = `${folder}/${wk}.md`;
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFile) return existing;
    await ensureFolder(this.app, folder);
    const content = `---\ntype: weekly\nupdated: "${formatToday()}"\ntags:\n  - weekly\n---\n\n# ${wk} 每周周记\n\n## 本周专题进展快照\n\n## ${config.todos.weeklySectionHeading || "本周杂项待办"}\n\n`;
    return await this.app.vault.create(path, content);
  }

  private async openOrCreateWeeklyNote(config: WorkbenchConfig): Promise<void> {
    const f = await this.ensureWeeklyNote(config);
    await this.app.workspace.getLeaf(false).openFile(f);
  }

  private async openTarget(target: string): Promise<void> {
    if (!target) return;
    if (target === "action:open-ingest-modal") {
      new IngestModal(this.app, this.plugin.config, () => this.render()).open();
      return;
    }
    await this.plugin.openVaultTarget(target);
  }

  private formatRelativeTime(mtime: number): string {
    const diffMin = Math.max(0, Math.floor((Date.now() - mtime) / 60000));
    if (diffMin < 1) return "刚刚";
    if (diffMin < 60) return `${diffMin}分钟前`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}小时前`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay === 1) return "昨天";
    return `${diffDay}天前`;
  }
}
