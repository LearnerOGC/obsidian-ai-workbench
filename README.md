# Obsidian AI Knowledge Workbench

一套面向开发者与重度 AI 用户的 **独立 Obsidian 第三方工作台插件 + AI 知识全生命周期治理闭环**（纯本地运行，零云端后端依赖）。

它解决的核心问题不是“怎么多记笔记”，而是：
1. **怎么把多轮、跨工具（Codex / Claude Code / Gemini / Antigravity）的 AI 会话结论高质量沉淀进 Obsidian**；
2. **同一个问题决策过多次，怎么保证 AI 下次检索只命中最终唯一正确的结论（而不是翻出过时旧方案）**；
3. **怎么把你原本散落的存量 Markdown 文档一次性梳理、补齐结构化元信息、自动双向织网，并通过原生 Bases + 晋升保鲜视图长期保持 0 孤岛、0 断链**。

---

## 整体架构与知识流转（Mermaid 流程图）

```mermaid
flowchart LR
    A["多宿主 AI 会话<br/>Codex / Claude / Gemini / Antigravity"] -->|"自然语言：整理进 Obsidian"| B["agent-memory 零口令技能<br/>4类高价值过滤 · 写前查重 · 确认表"]
    C["存量历史 Markdown<br/>本地散落笔记/文档"] -->|"vault-ingest.py<br/>批量入库 + --relink 双向织网"| E
    B -->|"未验证草稿 / 长沉淀"| D["10-Inbox/ 缓冲区<br/>默认屏蔽正式检索 · 零污染"]
    B -->|"进行中专题进度"| P["20-Projects/ 在推专题<br/>四锚点上下文恢复"]
    B -->|"偏好/环境短事实"| M["50-Agent-Context/Agent提交区/<br/>只读边界 + 独立前缀"]
    D -->|"工作台「晋升与保鲜」视图<br/>1分钟审阅转正"| E["30-Knowledge/ & 40-Reference/<br/>正式知识库 · 双向 related 织网"]
    E -->|"新方案推翻旧结论"| S["单源就地覆写 / superseded_by 废止链"]
    E -->|"定期体检门禁"| H["vault-health-check.py --strict-bases<br/>断链 / 废止链 / 平行冲突预警"]
    E -->|"自然语言：查下 Obsidian"| A
```

---

## 方式一：让你的 AI Agent 帮你一键安装（推荐）

直接把下面这句话发给你的 AI Agent（Codex / Claude Code / Gemini Desktop / Antigravity）：

> 请克隆这个仓库并严格按照其中的 `AGENT-INSTALL.md` 执行安装：把工作台插件、标准目录、Obsidian Bases 视图和 `agent-memory` 技能安装到我的 Obsidian 库 `<替换为你的Vault路径>`，我的业务域设为 `工程架构,产品与项目,AI与效能`，并运行体检脚本确认 0 报错。

---

## 方式二：手动 1 条命令安装（无需 Node.js，已内置预编译插件）

仅需 Python 3.9+（纯标准库，无需 `pip install`）：

```bash
python3 scripts/install.py \
  --vault "/path/to/your/ObsidianVault" \
  --user-name "Alex" \
  --domains "工程架构,产品与项目,AI与效能" \
  --with-samples \
  --configure-obsidian \
  --install-agent-rules all
```

安装器默认**非破坏性且幂等**（绝不覆盖你已有笔记；修改 `.obsidian/*.json` 或全局 Agent 规则前自动生成 `.bak` 备份），并在末尾自动执行 `vault-health-check.py --strict-bases` 门禁验收。

### 安装参数速查

| 参数 | 说明 |
| :--- | :--- |
| `--vault <PATH>` | 目标 Obsidian Vault 路径（必填，不存在会自动创建） |
| `--domains "A,B,C"` | 自定义 1~3 个主业务域（插件色板、筛选栏、场景枢纽和 `.base` 子视图全自动适配） |
| `--user-name <NAME>` | 工作台首页问候语称呼（默认 `Developer`） |
| `--with-samples` | 生成 1 个示例专题 + 3 篇双向织网示例笔记 + 1 份 Inbox 草稿（适合新库开箱体验） |
| `--configure-obsidian` | 自动在 `.obsidian/app.json` 忽略 `Agent提交区/` 噪音，并配置 `.obsidian/graph.json` 过滤与业务域分色 |
| `--install-agent-rules` | 幂等追加 AI 检索防幻觉规则并安装 `agent-memory` 技能（`none` / `codex` / `claude` / `gemini` / `all`） |
| `--plugin-only` | 仅更新插件运行文件（`manifest.json` / `main.js` / `styles.css`） |
| `--dry-run` | 仅预览将执行的操作，不写入任何文件 |

---

## 完整使用操作流程（从首次上手到日常闭环）

### 第 1 步：在 Obsidian 中启用工作台
1. 用 **Obsidian 1.12.0+** 打开你的 Vault，确保内置核心插件 **Bases** 已开启。
2. 若是首次启用第三方插件，进入 **设置 → 第三方插件 → 关闭安全模式**，确认 `AI Knowledge Workbench` 已开启（或按 `Cmd/Ctrl + P` 执行 **不保存并重新加载应用**）。
3. 点击左侧边栏工作台图标打开首页，即可看到 **快速记入、在推专题卡片、三大业务域入口、最近编辑、高频速查架** 与右侧 **全局工具抽屉**。

### 第 2 步：首次存量文档批量梳理与双向织网（可选）
如果你原本就有一堆散落的 Markdown 文档，可以用内置的 `vault-ingest.py` 一次性标准化入库并自动建立双链，或者直接让 AI Agent 按 `AGENT-INSTALL.md` 第 3 阶段代劳：

```bash
# 1. 先按需在 <VAULT>/00-Meta/ingest-rules.json 中补充你常用的技术组件/项目实体词典
# 2. 预演批量导入（只看不写盘，检查分类与实体命中情况）
python3 scripts/vault-ingest.py --vault "/path/to/Vault" --input "/path/to/old-notes" --dry-run

# 3. 正式批量入库（自动补全 Frontmatter、清理本机绝对路径、拦截明文密钥）
python3 scripts/vault-ingest.py --vault "/path/to/Vault" --input "/path/to/old-notes"

# 4. 全库重算高置信度双向 related 双链（保留原文件 mtime，不破坏排序）
python3 scripts/vault-ingest.py --vault "/path/to/Vault" --relink

# 5. 运行严格健康体检确认 0 断链、0 孤岛
python3 scripts/vault-health-check.py --vault "/path/to/Vault" --strict-bases --report "/path/to/Vault/00-Meta/深度体检报告.md"
```

### 第 3 步：日常 AI 会话零口令协同
装好 `agent-memory` 技能后，**不需要记任何命令词**，直接说自然语言即可：

| 日常场景 | 直接对 AI 说 | 背后自动发生什么 |
| :--- | :--- | :--- |
| **续做跨会话任务** | 「查下 Obsidian，接着上次做 XXX」 | 过滤草稿与已废止文档，拉取专题四锚点（目标/状态/已确认决策/待决问题） |
| **会话收尾入库** | 「整理进 Obsidian」 | 自动把混杂多事拆包、丢弃试错杂事、写前查重，给出 3~6 行确认表，你回「ok」再落盘 |
| **事后补录多会话** | 「把最近 3 天关于 XXX 的会话整理进 Obsidian」（或贴会话 ID） | 按时间先后重放历史对话，用后期已验证结论覆盖早期试错，再给确认表落盘 |
| **防旧决策误导** | 「我们在 XXX 上最终为什么选了方案 B？」 | 默认排除 `superseded` / `draft`；命中旧文档强制沿 `superseded_by` 跳转至最终 `active` 文档 |

### 第 4 步：每天 1 分钟在工作台做晋升与保鲜
```mermaid
flowchart LR
    I["10-Inbox 滞留草稿<br/>（>7天标红提醒）"] -->|"工作台「晋升与保鲜」视图"| A{"人工终审"}
    A -->|"有长期价值"| B["一键转正入库<br/>补全 Frontmatter + 双向织网"]
    A -->|"临时废稿"| C["直接丢弃"]
    F["正式库超期文档<br/>专题14d / 架构SOP 60d / 排障180d"] -->|"一键核验"| V["更新 verified_at = 今日"]
    F -->|"已被新方案替代"| SUP["标记 superseded + 指向新文档"]
```

---

## 界面预览（截图位）

> 建议在运行完 `--with-samples` 的**干净示例库**中截取 3 张图放入 `docs/images/`，避免暴露个人业务笔记：
> - `docs/images/workbench-home.png`：工作台首页（快速记入、专题封面卡片、三域入口、右侧工具抽屉）
> - `docs/images/triage-view.png`：晋升与保鲜视图（Inbox 滞留提醒 + 超期核验队列）
> - `docs/images/explorer-view.png`：多标签知识浏览器（AND/OR 标签筛选 + 内联详情编辑）

---

## 核心特性与技术细节

- **完全独立的 Obsidian 第三方插件**：位于 `plugin/`，仅调用 Obsidian 官方插件 API 与内置 Bases 视图，无外网请求、无数据上传、CSS 变量严格隔离在插件容器内（零全局样式污染）。
- **多标签知识浏览器 & 专题工作台**：支持业务域、体裁、多标签 AND/OR 组合与创建时间/更新时间排序；专题页固化四锚点结构 + 动态关联表。
- **单一事实源与体检硬门禁**：`vault-health-check.py` 强制校验 `status: superseded` 废止链完整性，自动预警同域同体裁高重合实体的疑似平行决策冲突，并拦截 Windows 非法文件名与明文绝对路径。
- **零个人信息与全配置驱动**：业务域、封面图、实体词典与称呼全部由 `00-Meta/workbench-config.json` 与 `00-Meta/ingest-rules.json` 驱动，改配置即可切换任意技术栈或行业领域。

## 目录结构

```text
├── README.md                  # 项目总览、架构流程图与分步操作指南
├── AGENT-INSTALL.md           # 面向 AI Agent 的确定性安装、存量梳理与验收 SOP
├── LICENSE                    # MIT 开源协议
├── plugin/                    # 独立 Obsidian 插件源码（TypeScript）+ 预编译 main.js
├── skills/agent-memory/       # 零口令自动路由 AI 技能（SKILL.md）
├── agent-rules/               # Codex / Claude Code / Gemini & Antigravity 接入规则
├── vault-starter/             # 11 分区规范文档、通用笔记模板与抽象封面资源
├── scripts/                   # install.py / vault-ingest.py / vault-health-check.py
└── docs/                      # 架构设计与知识治理说明
```

## 源码开发与重新构建

如需二次开发 `plugin/src/`：

```bash
cd plugin
npm install
npm run typecheck
npm run build
VAULT_PATH="/path/to/your/ObsidianVault" npm run deploy
```

## License

MIT
