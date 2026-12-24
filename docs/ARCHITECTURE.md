# 架构设计与知识治理闭环

## 1. 为什么传统 Obsidian + AI 知识库会越用越乱？

1. **按“会话”归档导致碎片爆炸**：一个工程任务跨 3 个会话做完，如果每个会话都新建一篇笔记，很快会出现多篇互相矛盾的半成品。
2. **多次决策平行并存导致 AI 翻出旧结论**：早期错误方案和最终正确方案关键词完全相同，全文检索极易把字数更多的旧文档排在前面。
3. **草稿与正式结论混放**：未验证的猜测和已上线验证的 SOP 混在一起，AI 无法分辨可信度。

## 2. 本项目的三层解耦架构

### 第一层：缓冲区隔离（`10-Inbox/` vs `20-Projects/` & `30-Knowledge/`）
- 所有未验证想法、AI 会话初步提炼默认先进入 `10-Inbox/`（`status: draft`）。
- AI 检索铁律默认**硬过滤** `10-Inbox/`、`90-Archive/`、`status: draft` 和 `status: superseded`，确保未审阅草稿零污染正式检索。

### 第二层：单源事实与废止链（Truth Evolution）
- **优先就地覆写**：同一问题全库只保留 1 份 `status: active` 权威文档，旧方案下沉至文末 `## 历史决策与废止记录`。
- **拆篇必挂废止链**：必须拆成独立文档时，旧文档强制标为 `status: superseded` + `superseded_by: "[[新文档]]"`。
- **体检硬门禁**：`scripts/vault-health-check.py` 会拦截断链、自引用或指向非 `active` 目标的废止链，并对同域同体裁高重合实体的多篇 `active` 文档发出冲突预警。

### 第三层：零口令 AI 协同与原生保鲜视图
- **AI 侧（`skills/agent-memory/SKILL.md`）**：把「唤回续做 / 中途进度合入专题 / 多事拆包分拣 / 收官定稿压缩 / 事后多会话补录」全部藏进技能内部自动路由，用户只说「查下 Obsidian」或「整理进 Obsidian」，确认表回「ok」即落盘。
- **人侧（`plugin/` + Obsidian Bases）**：工作台提供原生「晋升与保鲜」视图（专题 14 天 / 架构与 SOP 60 天 / 排障踩坑 180 天 / 决策永不过期），把长期维护压缩到每天 1 分钟。

## 3. 自定义业务域

安装时通过 `--domains "域1,域2,域3"` 指定即可；若安装后需要调整，只需修改：
1. `00-Meta/workbench-config.json` 中的 `entryGroups` 与 `defaultCoversByDomain`；
2. `00-Meta/ingest-rules.json` 中的 `validDomains`、`hubByDomain` 与 `entityDictionary`；
3. 插件 UI、筛选器、语义色板与 `vault-health-check.py` 均自动读取上述配置，无需改源码。
