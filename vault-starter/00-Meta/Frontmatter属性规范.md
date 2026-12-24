---
type: index
status: active
domain: 系统
updated: "2026-12-24"
tags:
  - 系统
  - 规范
summary: Obsidian AI 知识工作台 Frontmatter 属性规范、废止链与单源事实约定。
---

# Frontmatter 属性规范

- **`domain`**（必填单选）：由 `00-Meta/ingest-rules.json` 的 `validDomains` 定义（默认：`工程架构` | `产品与项目` | `AI与效能` | `系统`）。
- **`type`**（必填单选）：`hub` | `project` | `knowledge` | `decision` | `troubleshoot` | `pitfall` | `reference` | `daily` | `weekly` | `inbox` | `index`。
- **`status`**（`daily`/`weekly` 可省略）：`draft` | `active` | `paused` | `done` | `archived` | `superseded`。
  - `draft`：未实测/未确认草稿，默认不作为 Agent 检索依据。
  - `superseded`：已被新决策推翻或替代，**必须**配对填写 `superseded_by`。
- **`superseded_by`**（`status: superseded` 时必填 Wikilink）：指向唯一生效的 `active` 目标文档，形成单向废止指针链。
- **`verified_at`**（选填 `YYYY-MM-DD`）：最近一次经实测、代码提交或生产日志验证的日期，用于保鲜计算与冲突裁决。
- **`source` / `source_date`**（选填溯源字段）：原始信源位置（PR/Commit/会议/文档/网页）与事实发生日期（区别于入库或修改日期 `updated`）。
- **`up`**（`knowledge`/`decision`/`troubleshoot`/`pitfall`/`reference` 必填 Wikilink）：指向 `30-Knowledge/00-场景枢纽/` 对应场景总览。
- **`project`**（选填 Wikilink）：指向 `20-Projects/` 具体在推专题。
- **`entities` / `related`**：高区分度工程实体与高阈值（得分 `>= 4`）横向关联文档双链列表。
- **`pinned` / `anchor`**：置顶至首页「高频速查」及 2~4 字锚点短词。

## 单源事实与完整性约定

- **优先就地覆写**：同一问题或架构决策全库只保留 1 份 `active` 权威文档；顶部永远只写当前唯一生效结论，被推翻的方案下沉至文末 `## 历史决策与废止记录`（注明日期与推翻原因）。
- **必须拆篇时走废止链**：将旧文档改为 `status: superseded` 并补 `superseded_by: "[[新文档]]"`，禁止两篇同主题 `active` 结论并存。
- **保留原文与提案隔离**：讨论中的提案（proposal）不得写成已确认决策；重要决策须保留原始出处与关键原话，不用二次摘要替代原文。
- **排障/踩坑最小闭环**：`troubleshoot` 与 `pitfall` 应包含「现象 → 根因 → 已验证解法 → 适用范围」。
