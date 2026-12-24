import { MarkdownView, normalizePath, Notice, Plugin, TFile, WorkspaceLeaf } from "obsidian";
import { DEFAULT_CONFIG, WorkbenchConfig, WorkbenchPluginData } from "./types";
import { WORKBENCH_VIEW_TYPE, WorkbenchHomeView } from "./view";
import { IngestModal, TopViewsModal } from "./modals";
import { appendWbIcon, WbIconName } from "./icons";
import { ensureFolder, formatToday } from "./ingest";
import { isGovernedDocFile, verifyDocFreshness } from "./freshness";

const CONFIG_PATH = "00-Meta/workbench-config.json";

interface InjectedHeaderActions {
  verifyBtn: HTMLElement;
  pinBtn: HTMLElement;
  drawerBtn: HTMLElement;
}

export default class WorkbenchHomePlugin extends Plugin {
  config: WorkbenchConfig = DEFAULT_CONFIG;
  pluginData: WorkbenchPluginData = { viewCounts: {}, shelfCollapsed: false };

  private refreshTimer: number | null = null;
  private saveDataTimer: number | null = null;
  private injectedByView = new WeakMap<MarkdownView, InjectedHeaderActions>();
  private injectedButtons = new Set<HTMLElement>();

  // 全局单例右侧工具抽屉（挂载于 document.body）
  private drawerOverlayEl: HTMLElement | null = null;
  private drawerInputEl: HTMLInputElement | null = null;
  private drawerEscHandler: ((e: KeyboardEvent) => void) | null = null;
  private drawerOpen = false;

  async onload(): Promise<void> {
    await Promise.all([this.loadPluginState(), this.reloadConfig()]);

    this.registerView(WORKBENCH_VIEW_TYPE, (leaf: WorkspaceLeaf) => new WorkbenchHomeView(leaf, this));

    // Ribbon 顶部 ⌂ 一键返回工作台
    this.addRibbonIcon("home", "打开工程工作台", () => {
      this.activateWorkbench();
    });

    this.addCommand({
      id: "open-workbench-home",
      name: "打开工程工作台",
      callback: () => this.activateWorkbench(),
    });

    this.addCommand({
      id: "open-workbench-drawer",
      name: "打开工作台右侧工具抽屉",
      callback: () => this.openDrawer(),
    });

    this.addCommand({
      id: "open-workbench-triage",
      name: "打开晋升与保鲜工作台",
      callback: async () => {
        this.closeDrawer();
        await this.activateWorkbench();
        const leaf = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE)[0];
        if (leaf?.view instanceof WorkbenchHomeView) {
          await leaf.view.openTriageRoute("focus");
        }
      },
    });

    this.addCommand({
      id: "open-workbench-explorer",
      name: "打开知识与排障速查台",
      callback: async () => {
        this.closeDrawer();
        await this.activateWorkbench();
        const leaf = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE)[0];
        if (leaf?.view instanceof WorkbenchHomeView) {
          await leaf.view.openExplorerRoute();
        }
      },
    });

    this.addCommand({
      id: "open-workbench-ingest",
      name: "打开标准导入与收件箱转正",
      callback: () => {
        this.closeDrawer();
        new IngestModal(this.app, this.config, () => this.scheduleRefresh()).open();
      },
    });

    this.addCommand({
      id: "toggle-pin-to-shelf",
      name: "置顶/取消置顶当前笔记到高频速查",
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view?.file) return false;
        if (!checking) this.togglePinFile(view.file);
        return true;
      },
    });

    // 原生笔记标题栏注入 ✓ / ★ / 工具按钮（按当前活跃页签增量更新，避免全量遍历）
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        if (leaf) this.attachHeaderActions(leaf);
      })
    );
    this.registerEvent(
      this.app.workspace.on("file-open", (file) => {
        const active = this.app.workspace.activeLeaf;
        if (active) this.attachHeaderActions(active);
        if (file instanceof TFile) {
          this.recordLocalFileView(file);
        }
      })
    );

    // 初始化全局单例右侧工具抽屉（仅打开时挂入 document.body，关闭立即移出，避免阻挡 Electron 标题栏拖动）
    this.initGlobalDrawer();

    // 延迟至 onLayoutReady 后再挂 Vault/MetadataCache 监听，并确保索引就绪后重载一次配置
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
          const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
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

  private isRelevantVaultPath(path: string): boolean {
    if (!path) return false;
    if (path === CONFIG_PATH) return true;
    if (!path.endsWith(".md")) return false;
    if (
      path.startsWith("50-Agent-Context/") ||
      path.startsWith("60-Runtime/") ||
      path.startsWith("70-Templates/") ||
      path.startsWith("90-Archive/") ||
      path.startsWith("00-Meta/Bases/") ||
      path.startsWith(".obsidian/")
    ) {
      return false;
    }
    return true;
  }

  onunload(): void {
    // 1. 彻底移除所有注入到 MarkdownView 标题栏的 DOM 按钮（防止热重载叠加双份图标）
    for (const btn of this.injectedButtons) {
      btn.remove();
    }
    this.injectedButtons.clear();

    // 2. 清理所有定时器
    if (this.refreshTimer !== null) {
      window.clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    if (this.saveDataTimer !== null) {
      window.clearTimeout(this.saveDataTimer);
      this.saveDataTimer = null;
    }

    // 3. 销毁挂载在 document.body 的全局抽屉节点与 Esc 监听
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

  async loadPluginState(): Promise<void> {
    try {
      const raw = (await this.loadData()) as Partial<WorkbenchPluginData> | null;
      this.pluginData = {
        viewCounts: raw?.viewCounts && typeof raw.viewCounts === "object" ? { ...raw.viewCounts } : {},
        shelfCollapsed: typeof raw?.shelfCollapsed === "boolean" ? raw.shelfCollapsed : undefined,
      };
    } catch {
      this.pluginData = { viewCounts: {} };
    }
  }

  scheduleSavePluginState(): void {
    if (this.saveDataTimer !== null) window.clearTimeout(this.saveDataTimer);
    this.saveDataTimer = window.setTimeout(async () => {
      this.saveDataTimer = null;
      try {
        await this.saveData(this.pluginData);
      } catch {
        // ignore transient write errors
      }
    }, 800);
  }

  private recordLocalFileView(file: TFile): void {
    if (file.extension !== "md") return;
    const excludes = this.config.recentEdits.excludes || [];
    if (excludes.some((ex) => file.path.startsWith(ex))) return;
    if (file.name === "README.md" || file.path === "00-Meta/深度体检报告.md") return;
    // 仅在端侧 plugin data.json 中记录打开频次，绝不改写 Markdown YAML
    this.pluginData.viewCounts[file.path] = (this.pluginData.viewCounts[file.path] || 0) + 1;
    this.scheduleSavePluginState();
  }

  async reloadConfig(): Promise<void> {
    try {
      let raw: string | null = null;
      const f = this.app.vault.getAbstractFileByPath(CONFIG_PATH);
      if (f instanceof TFile) {
        raw = await this.app.vault.read(f);
      } else if (await this.app.vault.adapter.exists(CONFIG_PATH)) {
        raw = await this.app.vault.adapter.read(CONFIG_PATH);
      }
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<WorkbenchConfig>;
      this.config = {
        ...DEFAULT_CONFIG,
        ...parsed,
        quickActions: { ...DEFAULT_CONFIG.quickActions, ...(parsed.quickActions || {}) },
        projects: { ...DEFAULT_CONFIG.projects, ...(parsed.projects || {}) },
        todos: { ...DEFAULT_CONFIG.todos, ...(parsed.todos || {}) },
        recentEdits: { ...DEFAULT_CONFIG.recentEdits, ...(parsed.recentEdits || {}) },
        entryGroups: Array.isArray(parsed.entryGroups) && parsed.entryGroups.length > 0
          ? parsed.entryGroups
          : DEFAULT_CONFIG.entryGroups,
        shelf: { ...DEFAULT_CONFIG.shelf, ...(parsed.shelf || {}) },
      };
    } catch {
      this.config = DEFAULT_CONFIG;
    }
  }

  async activateWorkbench(pin = false): Promise<void> {
    const existing = this.app.workspace.getLeavesOfType(WORKBENCH_VIEW_TYPE);
    let leaf: WorkspaceLeaf;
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

  private attachHeaderActions(targetLeaf?: WorkspaceLeaf): void {
    const today = formatToday();
    const processLeaf = (leaf: WorkspaceLeaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView) || !view.file) return;
      let pair = this.injectedByView.get(view);
      if (!pair) {
        const verifyBtn = view.addAction("check-circle", "确认文档仍有效（一键保鲜）", async () => {
          if (!view.file) return;
          await verifyDocFreshness(this.app, view.file);
          new Notice(`已保鲜「${view.file.basename}」（verified_at = ${formatToday()}）`);
          this.attachHeaderActions();
          this.scheduleRefresh();
        });
        const pinBtn = view.addAction("star", "置顶到首页高频速查", () => {
          if (view.file) this.togglePinFile(view.file);
        });
        const drawerBtn = view.addAction("sliders", "打开工作台工具抽屉", () => {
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
      pair.pinBtn.setAttr("aria-label", isPinned ? "已置顶高频速查（点击取消）" : "置顶到首页高频速查");

      const isFormal = isGovernedDocFile(view.file, this.config) && !view.file.path.startsWith(`${this.config.quickActions.inboxFolder}/`);
      pair.verifyBtn.style.display = isFormal ? "" : "none";
      const verifiedToday = String(fm?.verified_at || "").slice(0, 10) === today;
      pair.verifyBtn.toggleClass("wb-header-verified-active", verifiedToday);
      pair.verifyBtn.setAttr("aria-label", verifiedToday ? `今日已保鲜（${today}）` : "确认文档仍有效（一键保鲜）");
    };
    if (targetLeaf) {
      processLeaf(targetLeaf);
    } else {
      this.app.workspace.iterateAllLeaves(processLeaf);
    }
  }

  async togglePinFile(file: TFile): Promise<void> {
    let nextPinned = false;
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      nextPinned = fm.pinned !== true;
      fm.pinned = nextPinned;
      if (nextPinned && !fm.anchor) {
        fm.anchor = file.basename.replace(/^\d+-/, "").slice(0, 4);
      }
    });
    new Notice(nextPinned ? `已置顶「${file.basename}」到首页高频速查` : `已从高频速查取消置顶「${file.basename}」`);
    this.attachHeaderActions();
    this.scheduleRefresh();
  }

  async ensureDailyNote(): Promise<TFile> {
    const today = formatToday();
    const year = today.slice(0, 4);
    const folder = `${this.config.quickActions.dailyFolder}/${year}`;
    const path = `${folder}/${today}.md`;
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFile) return existing;
    await ensureFolder(this.app, folder);
    const heading = this.config.quickActions.dailyLogHeading || "工作流水";
    const content = `---\ntype: daily\nupdated: "${today}"\ntags:\n  - daily\n---\n\n# ${today} 每日日记\n\n## ${heading}\n\n## 今日关键结论与沉淀\n\n`;
    return await this.app.vault.create(path, content);
  }

  async appendDailyQuickLog(text: string): Promise<void> {
    const clean = text.trim();
    if (!clean) return;
    const f = await this.ensureDailyNote();
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const heading = this.config.quickActions.dailyLogHeading || "工作流水";
    await this.app.vault.process(f, (data) => {
      const marker = `## ${heading}`;
      if (data.includes(marker)) {
        return data.replace(marker, `${marker}\n\n- ${hhmm} ${clean}`);
      }
      return `${data.trimEnd()}\n\n${marker}\n\n- ${hhmm} ${clean}\n`;
    });
    new Notice(`已带时间戳 ${hhmm} 写入今日日记`);
  }

  // =========================================================
  // 全局单例右侧滑出工具抽屉（挂载于 document.body）
  // =========================================================
  private initGlobalDrawer(): void {
    const overlay = createDiv({ cls: "wb-drawer-overlay" });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.closeDrawer();
    });

    const panel = overlay.createDiv({ cls: "wb-drawer-panel", attr: { role: "dialog", "aria-label": "工作台工具抽屉" } });

    // 抽屉顶栏
    const header = panel.createDiv({ cls: "wb-drawer-head" });
    const titleWrap = header.createDiv({ cls: "wb-drawer-title-wrap" });
    appendWbIcon(titleWrap, "sliders", "wb-svg-icon wb-svg-sm");
    titleWrap.createSpan({ text: "工作台工具抽屉", cls: "wb-drawer-title" });
    const closeBtn = header.createEl("button", { cls: "wb-icon-btn", attr: { "aria-label": "关闭抽屉" } });
    appendWbIcon(closeBtn, "x", "wb-svg-icon wb-svg-sm");
    closeBtn.onclick = () => this.closeDrawer();

    // 顶部自动聚焦：随手记流水
    const logForm = panel.createEl("form", { cls: "wb-drawer-log-form" });
    const logLabel = logForm.createDiv({ cls: "wb-drawer-group-label" });
    logLabel.setText("随手记流水（回车带 HH:MM 写入今日日记）");
    const logRow = logForm.createDiv({ cls: "wb-drawer-log-row" });
    const input = logRow.createEl("input", {
      type: "text",
      cls: "wb-input wb-drawer-log-input",
      attr: { placeholder: "记录排障线索、进展或待跟进事项..." },
    });
    const submitBtn = logRow.createEl("button", { type: "submit", text: "记入", cls: "wb-btn wb-btn-primary wb-btn-sm" });
    submitBtn.setAttr("aria-label", "记入今日日记");
    logForm.onsubmit = async (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      await this.appendDailyQuickLog(val);
      input.value = "";
    };
    this.drawerInputEl = input;

    const body = panel.createDiv({ cls: "wb-drawer-body" });

    this.renderDrawerGroup(body, "低频治理与速查", [
      {
        icon: "search",
        title: "全局速搜",
        desc: "调用 Obsidian 原生快速切换器直达任意文档",
        kbd: "⌘O",
        action: () => {
          this.closeDrawer();
          const appWithCmd = this.app as unknown as {
            commands?: { executeCommandById: (id: string) => boolean };
          };
          appWithCmd.commands?.executeCommandById("switcher:open");
        },
      },
      {
        icon: "flame",
        title: "高频常看榜",
        desc: "本机端侧 Top 10 常看笔记，一键星标入高频速查",
        action: () => {
          this.closeDrawer();
          new TopViewsModal(
            this.app,
            this.pluginData.viewCounts,
            this.config.recentEdits.excludes || [],
            (file) => this.togglePinFile(file)
          ).open();
        },
      },
      {
        icon: "shield",
        title: "全库健康体检报告",
        desc: "查看 00-Meta/深度体检报告.md 结构合规与断链检查",
        action: async () => {
          this.closeDrawer();
          await this.openVaultTarget(this.config.quickActions.healthReportPath);
        },
      },
      {
        icon: "database",
        title: "Agent 记忆索引",
        desc: "只读查阅 50-Agent-Context/上下文索引.md",
        action: async () => {
          this.closeDrawer();
          await this.openVaultTarget(this.config.quickActions.memoryIndexPath);
        },
      },
    ]);

    // 仅在抽屉打开时监听 Esc 关闭，严禁拦截 Mod+K / Cmd+K
    this.drawerEscHandler = (e: KeyboardEvent) => {
      if (this.drawerOpen && e.key === "Escape") {
        e.preventDefault();
        this.closeDrawer();
      }
    };
    document.addEventListener("keydown", this.drawerEscHandler);

    this.drawerOverlayEl = overlay;
  }

  private renderDrawerGroup(
    parent: HTMLElement,
    title: string,
    items: Array<{ icon: WbIconName; title: string; desc: string; kbd?: string; action: () => void | Promise<void> }>
  ): void {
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

  openDrawer(): void {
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

  closeDrawer(): void {
    if (!this.drawerOverlayEl) return;
    this.drawerOpen = false;
    this.drawerOverlayEl.removeClass("is-open");
    if (this.drawerOverlayEl.isConnected) {
      this.drawerOverlayEl.remove();
    }
  }

  async openVaultTarget(target: string): Promise<void> {
    if (!target) return;
    const hashIdx = target.indexOf("#");
    const filePart = hashIdx >= 0 ? target.slice(0, hashIdx).trim() : target.trim();
    const subview = hashIdx >= 0 ? target.slice(hashIdx + 1).trim() : "";

    if (filePart.endsWith(".base")) {
      const af = this.app.vault.getAbstractFileByPath(normalizePath(filePart));
      if (af instanceof TFile) {
        const leaf = this.app.workspace.getLeaf(false);
        await leaf.openFile(af, subview ? { eState: { subpath: `#${subview}` } } : undefined);
        if (subview) {
          const applyBaseSubview = () => {
            const v = leaf.view as unknown as {
              controller?: { selectView?: (name: string) => void; setView?: (name: string) => void };
              setState?: (state: Record<string, unknown>, result: { history: boolean }) => Promise<void> | void;
              getState?: () => Record<string, unknown>;
            };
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

  scheduleRefresh(): void {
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
}
