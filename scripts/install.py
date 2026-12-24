#!/usr/bin/env python3
"""
Obsidian AI Knowledge Workbench — One-Command Idempotent Installer
Designed for both human users and AI Agents (Codex / Claude Code / Gemini / Antigravity).

Usage:
  python3 scripts/install.py --vault /path/to/your/ObsidianVault \
    --user-name "Alex" \
    --domains "工程架构,产品与项目,AI与效能" \
    --with-samples \
    --configure-obsidian \
    --install-agent-rules all
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
PLUGIN_SRC = REPO_ROOT / "plugin"
STARTER_DIR = REPO_ROOT / "vault-starter"
SKILL_SRC = REPO_ROOT / "skills" / "agent-memory" / "SKILL.md"
AGENT_RULES_DIR = REPO_ROOT / "agent-rules"
HEALTH_CHECK_SCRIPT = REPO_ROOT / "scripts" / "vault-health-check.py"

FIXED_TOP_DIRS = [
    "00-Meta",
    "10-Inbox",
    "15-Personal",
    "20-Projects",
    "30-Knowledge",
    "40-Reference",
    "50-Agent-Context",
    "60-Runtime",
    "70-Templates",
    "80-Journal",
    "90-Archive",
]

DOMAIN_ICONS = ["globe", "activity", "cpu"]
DOMAIN_COVERS = [
    "00-Meta/Assets/covers/cover-domain-1.jpg",
    "00-Meta/Assets/covers/cover-domain-2.jpg",
    "00-Meta/Assets/covers/cover-domain-3.jpg",
]
DOMAIN_GRAPH_RGB = [3900150, 1096065, 9133302]  # Blue, Emerald, Violet
PROJECT_GRAPH_RGB = 16096779  # Amber


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def write_if_missing(path: Path, content: str, dry_run: bool, overwrite: bool = False) -> str:
    if path.exists() and not overwrite:
        return "skip"
    if dry_run:
        return "dry-write"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    return "wrote"


def copy_if_missing(src: Path, dst: Path, dry_run: bool, overwrite: bool = False) -> str:
    if dst.exists() and not overwrite:
        return "skip"
    if dry_run:
        return "dry-copy"
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    return "copied"


def build_workbench_config(user_name: str, domains: list[str]) -> dict[str, Any]:
    default_covers: dict[str, list[str]] = {}
    entry_groups: list[dict[str, Any]] = []
    for idx, d in enumerate(domains):
        cover = DOMAIN_COVERS[idx % len(DOMAIN_COVERS)]
        icon = DOMAIN_ICONS[idx % len(DOMAIN_ICONS)]
        default_covers[d] = [cover]
        entry_groups.append(
            {
                "title": d,
                "domain": d,
                "icon": icon,
                "hubTarget": f"30-Knowledge/00-场景枢纽/{d}总览.md",
                "links": [
                    {
                        "label": "排障与踩坑记录",
                        "target": f"00-Meta/Bases/跨线排障与踩坑总表.base#{d}排障",
                    },
                    {
                        "label": "参考规范 SOP",
                        "target": f"00-Meta/Bases/全库索引.base#{d}SOP",
                    },
                ],
            }
        )
    default_covers["系统"] = ["00-Meta/Assets/covers/cover-system.jpg"]

    return {
        "version": "3.6",
        "userName": user_name,
        "greetingLocale": "en",
        "showDateBadge": True,
        "pinWorkbenchTab": True,
        "quickActions": {
            "dailyFolder": "80-Journal/Daily",
            "dailyFormat": "YYYY/YYYY-MM-DD",
            "dailyTemplate": "70-Templates/T-每日日记.md",
            "dailyLogHeading": "工作流水",
            "projectTemplate": "70-Templates/T-在推专题主页.md",
            "inboxFolder": "10-Inbox",
            "ingestRulesPath": "00-Meta/ingest-rules.json",
            "healthReportPath": "00-Meta/深度体检报告.md",
            "memoryIndexPath": "50-Agent-Context/上下文索引.md",
            "agentHandbookPath": "00-Meta/Agent协作与检索验收手册.md",
            "crossPitfallBase": "00-Meta/Bases/跨线排障与踩坑总表.base",
            "promotionBase": "00-Meta/Bases/晋升与保鲜总览.base",
        },
        "projects": {
            "folder": "20-Projects",
            "archiveFolder": "90-Archive/Projects",
            "limit": 4,
            "statusFilter": ["active"],
            "staleDaysThreshold": 14,
            "defaultCoversByDomain": default_covers,
            "viewAllTarget": "00-Meta/Bases/在推专题总览.base",
        },
        "todos": {
            "projectFolder": "20-Projects",
            "projectSectionHeading": "本周待办",
            "weeklyFolder": "80-Journal/Weekly",
            "weeklySectionHeading": "本周杂项待办",
            "weeklyTemplate": "70-Templates/T-每周周记.md",
            "allowInlineCreate": True,
            "uncompletedFirst": True,
            "visibleLimit": 6,
        },
        "recentEdits": {
            "limit": 5,
            "excludes": [
                "50-Agent-Context/",
                "00-Meta/Assets/",
                "70-Templates/",
                "60-Runtime/",
            ],
            "moreTarget": "00-Meta/Bases/全库索引.base",
        },
        "entryGroups": entry_groups,
        "shelf": {
            "enabled": True,
            "collapsed": False,
            "title": "高频速查",
            "requirePinned": True,
            "limit": 6,
            "viewAllTarget": "00-Meta/Bases/全库索引.base#高频速查",
        },
    }


def build_ingest_rules(domains: list[str]) -> dict[str, Any]:
    return {
        "version": "1.0",
        "validDomains": [*domains, "系统"],
        "validTypes": [
            "hub",
            "project",
            "knowledge",
            "decision",
            "troubleshoot",
            "pitfall",
            "reference",
            "daily",
            "weekly",
            "inbox",
            "index",
        ],
        "hubByDomain": {d: f"30-Knowledge/00-场景枢纽/{d}总览" for d in domains},
        "pathSanitization": [
            {"pattern": r"/Users/[^/\s]+/", "replacement": "<HOME>/"},
            {"pattern": r"[A-Za-z]:\\Users\\[^\\\s]+\\", "replacement": "<HOME>\\"},
        ],
        "secretBlockPatterns": [
            r"AKIA[0-9A-Z]{16}",
            r"ghp_[A-Za-z0-9]{36}",
            r"sk-[A-Za-z0-9]{20,}",
            r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----",
        ],
        "routingRules": [
            {"match": [d.lower()], "domain": d, "defaultSubdir": f"30-Knowledge/{d}"}
            for d in domains
        ],
        "typeKeywords": {
            "decision": ["决策", "选型", "ADR", "decision", "拍板"],
            "troubleshoot": ["排查", "故障", "告警", "超时", "报错", "troubleshoot", "incident"],
            "pitfall": ["踩坑", "避坑", "坑", "pitfall", "gotcha"],
            "reference": ["SOP", "手册", "规范", "指南", "runbook", "checklist"],
        },
        "scoring": {
            "table_or_error": 4,
            "service_or_component": 3,
            "same_project": 3,
            "shared_tag": 1,
            "minScore": 4,
            "maxRelated": 5,
        },
        "entityDictionary": [
            {"name": "Redis", "category": "service_or_component", "aliases": ["redis"]},
            {"name": "Kafka", "category": "service_or_component", "aliases": ["kafka"]},
            {"name": "PostgreSQL", "category": "service_or_component", "aliases": ["postgres", "postgresql"]},
            {"name": "MySQL", "category": "service_or_component", "aliases": ["mysql"]},
            {"name": "Docker", "category": "service_or_component", "aliases": ["docker"]},
            {"name": "Kubernetes", "category": "service_or_component", "aliases": ["k8s", "kubernetes"]},
            {"name": "MCP", "category": "service_or_component", "aliases": ["mcp"]},
            {"name": "Obsidian Bases", "category": "service_or_component", "aliases": ["obsidian bases", ".base"]},
        ],
    }


def build_base_files(domains: list[str]) -> dict[str, str]:
    all_index_views = [
        """  - type: table
    name: 全部沉淀
    filters:
      and:
        - or:
            - type == "knowledge"
            - type == "decision"
            - type == "troubleshoot"
            - type == "pitfall"
            - type == "reference"
    order:
      - file.name
      - domain
      - type
      - project
      - entities
      - updated
      - pinned
  - type: cards
    name: 高频速查
    filters:
      and:
        - pinned == true
    order:
      - file.name
      - domain
      - anchor
      - type
      - updated
      - summary"""
    ]
    for d in domains:
        all_index_views.append(
            f"""  - type: table
    name: {d}SOP
    filters:
      and:
        - domain == "{d}"
        - or:
            - type == "reference"
            - type == "knowledge"
            - type == "decision"
    order:
      - file.name
      - type
      - project
      - entities
      - updated
      - summary"""
        )

    pitfall_views = [
        """  - type: table
    name: 跨线全部
    order:
      - file.name
      - domain
      - type
      - project
      - entities
      - updated
      - summary"""
    ]
    for d in domains:
        pitfall_views.append(
            f"""  - type: table
    name: {d}排障
    filters:
      and:
        - domain == "{d}"
    order:
      - file.name
      - type
      - project
      - entities
      - updated
      - summary"""
        )

    return {
        "全库索引.base": (
            'filters:\n  and:\n    - file.ext == "md"\n'
            '    - \'!file.inFolder("50-Agent-Context")\'\n'
            '    - \'!file.inFolder("70-Templates")\'\n'
            '    - \'!file.inFolder("60-Runtime")\'\n'
            "views:\n" + "\n".join(all_index_views) + "\n"
        ),
        "跨线排障与踩坑总表.base": (
            'filters:\n  and:\n    - or:\n        - type == "troubleshoot"\n        - type == "pitfall"\n'
            '    - \'!file.inFolder("50-Agent-Context")\'\n'
            '    - \'!file.inFolder("70-Templates")\'\n'
            "views:\n" + "\n".join(pitfall_views) + "\n"
        ),
        "在推专题总览.base": (
            'filters:\n  and:\n    - type == "project"\n'
            '    - \'!file.inFolder("70-Templates")\'\n'
            "views:\n  - type: cards\n    name: 进行中专题\n    filters:\n      and:\n"
            '        - status == "active"\n'
            "    order:\n      - file.name\n      - domain\n      - priority\n      - progress\n      - updated\n"
            "  - type: table\n    name: 全部专题\n    order:\n"
            "      - file.name\n      - status\n      - domain\n      - priority\n      - updated\n"
        ),
        "专题关联沉淀.base": (
            'filters:\n  and:\n    - file.ext == "md"\n'
            '    - project == this.file.asLink()\n'
            '    - file.path != this.file.path\n'
            '    - type != "hub"\n'
            '    - type != "project"\n'
            "views:\n  - type: table\n    name: 关联文档\n    order:\n"
            "      - file.name\n      - type\n      - status\n      - verified_at\n      - updated\n"
        ),
        "场景沉淀总览.base": (
            'filters:\n  and:\n    - file.ext == "md"\n'
            '    - up == this.file.asLink()\n'
            '    - file.path != this.file.path\n'
            "views:\n  - type: table\n    name: 场景下全部文档\n    order:\n"
            "      - file.name\n      - type\n      - status\n      - project\n      - updated\n"
        ),
        "晋升与保鲜总览.base": (
            'filters:\n  and:\n    - file.ext == "md"\n'
            '    - \'!file.inFolder("50-Agent-Context")\'\n'
            '    - \'!file.inFolder("70-Templates")\'\n'
            '    - \'!file.inFolder("60-Runtime")\'\n'
            "views:\n"
            '  - type: table\n    name: 待晋升区(10-Inbox)\n    filters:\n      and:\n        - file.inFolder("10-Inbox")\n        - file.name != "README"\n    order:\n      - file.name\n      - domain\n      - type\n      - status\n      - updated\n      - summary\n'
            '  - type: table\n    name: 正式库保鲜排序\n    filters:\n      and:\n        - or:\n            - file.inFolder("20-Projects")\n            - file.inFolder("30-Knowledge")\n            - file.inFolder("40-Reference")\n        - status == "active"\n        - file.name != "README"\n    order:\n      - file.name\n      - domain\n      - type\n      - verified_at\n      - updated\n      - project\n'
            '  - type: table\n    name: 已废止与归档\n    filters:\n      and:\n        - or:\n            - status == "superseded"\n            - status == "archived"\n    order:\n      - file.name\n      - status\n      - superseded_by\n      - domain\n      - updated\n'
            '  - type: table\n    name: 缺日期字段待补齐\n    filters:\n      and:\n        - or:\n            - file.inFolder("20-Projects")\n            - file.inFolder("30-Knowledge")\n            - file.inFolder("40-Reference")\n        - file.name != "README"\n        - "!verified_at"\n        - "!updated"\n    order:\n      - file.name\n      - domain\n      - type\n      - status\n'
        ),
    }


def install_plugin(vault: Path, dry_run: bool) -> None:
    dst = vault / ".obsidian" / "plugins" / "workbench-home"
    files = ["manifest.json", "main.js", "styles.css"]
    for name in files:
        src_f = PLUGIN_SRC / name
        if not src_f.exists():
            raise SystemExit(f"Missing plugin artifact: {src_f}. Run `npm run build` in plugin/ first.")
        if not dry_run:
            dst.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src_f, dst / name)
            if sha256_file(src_f) != sha256_file(dst / name):
                raise SystemExit(f"SHA-256 mismatch after copying {name}")
    print(f"[plugin] {'(dry-run) ' if dry_run else ''}Deployed manifest.json, main.js, styles.css -> {dst}")

    # Enable plugin in community-plugins.json without touching other enabled plugins
    cp_file = vault / ".obsidian" / "community-plugins.json"
    enabled: list[str] = []
    if cp_file.exists():
        try:
            parsed = json.loads(cp_file.read_text(encoding="utf-8"))
            if isinstance(parsed, list):
                enabled = [str(x) for x in parsed]
        except Exception:
            enabled = []
    if "workbench-home" not in enabled:
        enabled.append("workbench-home")
        if not dry_run:
            cp_file.parent.mkdir(parents=True, exist_ok=True)
            cp_file.write_text(json.dumps(enabled, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"[plugin] {'(dry-run) ' if dry_run else ''}Enabled workbench-home in community-plugins.json")


def configure_obsidian_filters(vault: Path, domains: list[str], dry_run: bool) -> None:
    # 1. app.json: userIgnoreFilters
    app_file = vault / ".obsidian" / "app.json"
    app_cfg: dict[str, Any] = {
        "attachmentFolderPath": "00-Meta/Assets/attachments",
        "newLinkFormat": "shortest",
        "useMarkdownLinks": False,
        "strictLineBreaks": False,
    }
    if app_file.exists():
        try:
            loaded = json.loads(app_file.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                app_cfg.update(loaded)
        except Exception:
            pass
    filters = list(app_cfg.get("userIgnoreFilters") or [])
    if "50-Agent-Context/Agent提交区/" not in filters:
        filters.append("50-Agent-Context/Agent提交区/")
    app_cfg["userIgnoreFilters"] = filters
    if not dry_run:
        if app_file.exists():
            shutil.copy2(app_file, app_file.with_suffix(".json.bak"))
        app_file.parent.mkdir(parents=True, exist_ok=True)
        app_file.write_text(json.dumps(app_cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[obsidian] {'(dry-run) ' if dry_run else ''}Configured userIgnoreFilters in .obsidian/app.json")

    # 2. graph.json: exclude agent submission noise + color by domain
    graph_file = vault / ".obsidian" / "graph.json"
    color_groups = [
        {"query": 'path:"20-Projects"', "color": {"a": 1, "rgb": PROJECT_GRAPH_RGB}}
    ]
    for idx, d in enumerate(domains):
        color_groups.append(
            {
                "query": f'path:"{d}" OR tag:#{d}',
                "color": {"a": 1, "rgb": DOMAIN_GRAPH_RGB[idx % len(DOMAIN_GRAPH_RGB)]},
            }
        )
    graph_cfg: dict[str, Any] = {
        "collapse-filter": True,
        "search": '-path:"50-Agent-Context" -path:"70-Templates" -path:"00-Meta/接入文件"',
        "showTags": False,
        "showAttachments": False,
        "hideUnresolved": False,
        "showOrphans": True,
        "collapse-color-groups": True,
        "colorGroups": color_groups,
        "collapse-display": True,
        "showArrow": False,
        "textFadeMultiplier": 0,
        "nodeSizeMultiplier": 1,
        "lineSizeMultiplier": 1,
        "collapse-forces": True,
        "close": True,
    }
    if graph_file.exists():
        try:
            existing = json.loads(graph_file.read_text(encoding="utf-8"))
            if isinstance(existing, dict):
                existing["search"] = graph_cfg["search"]
                existing["colorGroups"] = color_groups
                graph_cfg = existing
        except Exception:
            pass
    if not dry_run:
        if graph_file.exists():
            shutil.copy2(graph_file, graph_file.with_suffix(".json.bak"))
        graph_file.write_text(json.dumps(graph_cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[obsidian] {'(dry-run) ' if dry_run else ''}Configured clean graph filter & domain colors in .obsidian/graph.json")


def install_agent_rules(target: str, dry_run: bool) -> None:
    if target == "none":
        return
    home = Path.home()
    marker = "主力知识区检索与裁决"
    targets = ["codex", "claude", "gemini"] if target == "all" else [target]

    def append_idempotent(dst: Path, src: Path, label: str) -> None:
        snippet = src.read_text(encoding="utf-8")
        if dst.exists():
            cur = dst.read_text(encoding="utf-8")
            if marker in cur:
                print(f"[agent-rules] {label} already configured ({dst}), skipped.")
                return
            if not dry_run:
                shutil.copy2(dst, dst.with_name(dst.name + ".bak"))
                dst.write_text(cur.rstrip() + "\n\n" + snippet, encoding="utf-8")
        else:
            if not dry_run:
                dst.parent.mkdir(parents=True, exist_ok=True)
                dst.write_text(snippet, encoding="utf-8")
        print(f"[agent-rules] {'(dry-run) ' if dry_run else ''}Installed {label} rules -> {dst}")

    if "codex" in targets:
        append_idempotent(home / ".codex" / "AGENTS.md", AGENT_RULES_DIR / "AGENTS.md", "Codex")
    if "claude" in targets:
        append_idempotent(home / ".claude" / "CLAUDE.md", AGENT_RULES_DIR / "CLAUDE.md", "Claude Code")
    if "gemini" in targets:
        append_idempotent(home / ".gemini" / "GEMINI.md", AGENT_RULES_DIR / "GEMINI.md", "Gemini/Antigravity")
        skill_dst = home / ".gemini" / "config" / "skills" / "agent-memory" / "SKILL.md"
        if not skill_dst.exists():
            copy_if_missing(SKILL_SRC, skill_dst, dry_run)
            print(f"[agent-rules] {'(dry-run) ' if dry_run else ''}Installed agent-memory skill -> {skill_dst}")
        else:
            print(f"[agent-rules] agent-memory skill already exists at {skill_dst}, skipped.")


def create_starter_samples(vault: Path, domains: list[str], today: str, dry_run: bool) -> None:
    d1 = domains[0]
    d2 = domains[1] if len(domains) > 1 else d1
    d3 = domains[2] if len(domains) > 2 else d1

    proj_name = "示例专题-知识库初始化"
    proj_link = f"[[20-Projects/{proj_name}]]"
    n1 = f"30-Knowledge/{d1}/示例决策-核心知识单一事实源约定"
    n2 = f"30-Knowledge/{d1}/示例踩坑-避免旧决策与新方案平行并存"
    n3 = f"40-Reference/{d3}/示例SOP-AI会话收尾沉淀与保鲜流程"

    samples: dict[str, str] = {
        f"20-Projects/{proj_name}.md": f"""---
type: project
status: active
domain: {d1}
priority: P1
progress: "已完成工作台插件与 AI 协作规则初始化，待导入首批个人文档"
cover: "00-Meta/Assets/covers/cover-domain-1.jpg"
updated: "{today}"
tags:
  - project
  - {d1}
summary: 演示四锚点专题主页结构与动态 Bases 关联表，可随时修改或归档。
---

# {proj_name}

> 所属场景：[[30-Knowledge/00-场景枢纽/{d1}总览|{d1}总览]]

## 目标与边界

- 搭建可长期演进的 Obsidian + AI 知识工作台。

## 当前状态

- 已完成插件部署、Bases 视图初始化与健康体检门禁校验。

## 已确认决策

- ({today}) 采用单一事实源 + `superseded_by` 废止链管理多次决策，详见 [[{n1}]]。

## 待决问题

- 待定：后续是否接入每日定时增量汇总脚本。

## 本周待办

- [ ] 在工作台右侧抽屉打开「Agent 协作与验收手册」完成 1 分钟检索回归测试
- [ ] 把手头正在推进的 1 个真实项目建成新的在推专题

## 关联沉淀

![[00-Meta/Bases/专题关联沉淀.base]]
""",
        f"{n1}.md": f"""---
type: decision
status: active
domain: {d1}
up: "[[30-Knowledge/00-场景枢纽/{d1}总览]]"
project: "{proj_link}"
entities:
  - Obsidian Bases
  - MCP
related:
  - "[[{n2}]]"
  - "[[{n3}]]"
source: "工作台初始化规范"
source_date: "{today}"
verified_at: "{today}"
pinned: true
anchor: "单一事实"
updated: "{today}"
tags:
  - {d1}
  - decision
summary: 同一问题优先单文档就地覆写；必须拆篇时将旧文档标为 superseded 并填写 superseded_by。
---

# 示例决策-核心知识单一事实源约定

## 1. 当前唯一生效结论

- 同一主题全库只保留 1 份 `status: active` 权威文档；被推翻的旧方案下沉至文末历史区或标为 `status: superseded` 并指向新文档。

## 2. 拍板原因与适用前提

- **原因**：避免 AI 检索时把字数更多但已过时的旧方案当成现行答案。
- **适用范围**：`20-Projects/` 与 `30-Knowledge/` 全部正式文档。

## 3. 原始出处与原话

- **原始信源**：`00-Meta/Frontmatter属性规范.md`

## 4. 历史决策与废止记录

- 暂无。
""",
        f"{n2}.md": f"""---
type: pitfall
status: active
domain: {d1}
up: "[[30-Knowledge/00-场景枢纽/{d1}总览]]"
project: "{proj_link}"
entities:
  - Obsidian Bases
  - MCP
related:
  - "[[{n1}]]"
  - "[[{n3}]]"
verified_at: "{today}"
updated: "{today}"
tags:
  - {d1}
  - pitfall
summary: 避免在库中新建 v2/新方案 平行文档导致 AI 检索翻出旧结论。
---

# 示例踩坑-避免旧决策与新方案平行并存

- **现象**：同一问题决策过多次，检索时 AI 经常把早期错误方案当成最终结论。
- **根因**：旧文档仍为 `status: active`，且与新文档共享相同关键词。
- **已验证唯一正确做法**：优先就地覆写；若拆篇，立刻把旧文档改为 `status: superseded` 并填写 `superseded_by: "[[新文档]]"`，再跑 `vault-health-check.py` 校验。
- **适用范围**：所有多轮演进的架构与排障文档。
""",
        f"{n3}.md": f"""---
type: reference
status: active
domain: {d3}
up: "[[30-Knowledge/00-场景枢纽/{d3}总览]]"
project: "{proj_link}"
entities:
  - Obsidian Bases
  - MCP
related:
  - "[[{n1}]]"
  - "[[{n2}]]"
verified_at: "{today}"
pinned: true
anchor: "沉淀SOP"
updated: "{today}"
tags:
  - {d3}
  - SOP
summary: 会话收尾说「整理进 Obsidian」，草稿先落 10-Inbox，再在工作台一键转正与保鲜核验。
---

# 示例SOP-AI会话收尾沉淀与保鲜流程

## 1. 适用范围与前置检查

- 适用于 Codex、Claude Code、Gemini、Antigravity 等任意已接入本库规则的 AI 助手。

## 2. 标准操作步骤

1. 会话结束时说「整理进 Obsidian」，由 `agent-memory` 自动过滤噪音并给出确认表。
2. 确认后草稿落入 `10-Inbox/`（或增量更新已有 `20-Projects/` 专题页）。
3. 在 Obsidian 工作台「晋升与保鲜」视图中审阅草稿并一键转正入库。

## 3. 回滚与异常处理

- 如需废止旧文档，在「晋升与保鲜」视图或 Frontmatter 中标记 `status: superseded` 并填写 `superseded_by`。
""",
        f"10-Inbox/示例草稿-待转正体验卡片.md": f"""---
type: inbox
status: draft
domain: {d2}
updated: "{today}"
tags:
  - inbox
summary: 这是一条位于 10-Inbox 的待转正示例草稿，默认不参与 AI 正式检索；可在工作台体验一键转正或删除。
---

# 示例草稿-待转正体验卡片

- 位于 `10-Inbox/` 的草稿用于承接未验证的想法或 AI 会话提炼。
- 审阅确认有长期价值后，在工作台点击「转正入库」即可自动补全规范 Frontmatter 与双向关联；无价值可直接删除。
""",
    }
    for rel, content in samples.items():
        write_if_missing(vault / rel, content, dry_run)


def main() -> int:
    parser = argparse.ArgumentParser(description="Install Obsidian AI Knowledge Workbench into a Vault")
    parser.add_argument("--vault", required=True, help="Target Obsidian Vault directory path")
    parser.add_argument("--user-name", default="Developer", help="Display name for workbench greeting")
    parser.add_argument(
        "--domains",
        default="工程架构,产品与项目,AI与效能",
        help="Comma-separated 1-3 primary knowledge domains (default: 工程架构,产品与项目,AI与效能)",
    )
    parser.add_argument("--plugin-only", action="store_true", help="Only deploy plugin files (manifest/main.js/styles.css)")
    parser.add_argument("--with-samples", action="store_true", help="Populate starter sample project & notes (0-orphan demo)")
    parser.add_argument("--configure-obsidian", action="store_true", help="Configure .obsidian/app.json & graph.json filters")
    parser.add_argument(
        "--install-agent-rules",
        choices=["none", "codex", "claude", "gemini", "all"],
        default="none",
        help="Optionally install AI agent rules & skill (idempotent with .bak backup)",
    )
    parser.add_argument("--skip-health-check", action="store_true", help="Skip running vault-health-check.py after install")
    parser.add_argument("--dry-run", action="store_true", help="Preview actions without modifying files")
    args = parser.parse_args()

    vault = Path(args.vault).expanduser().resolve()
    domains = [d.strip() for d in args.domains.split(",") if d.strip() and d.strip() != "系统"][:3]
    if not domains:
        domains = ["工程架构", "产品与项目", "AI与效能"]
    today = dt.date.today().isoformat()

    print(f"=== Obsidian AI Workbench Installer ===")
    print(f"Target Vault : {vault}")
    print(f"Domains      : {', '.join(domains)}")
    print(f"Dry Run      : {args.dry_run}")

    if not args.dry_run:
        vault.mkdir(parents=True, exist_ok=True)

    # 1. Always deploy & enable plugin
    install_plugin(vault, args.dry_run)

    if args.plugin_only:
        print("=== Plugin-only deployment complete ===")
        return 0

    # 2. Initialize 11 fixed directories + domain subdirs
    for top in FIXED_TOP_DIRS:
        if not args.dry_run:
            (vault / top).mkdir(parents=True, exist_ok=True)
    for sub in [
        "00-Meta/Assets/covers",
        "00-Meta/Assets/attachments",
        "00-Meta/Bases",
        "00-Meta/接入文件",
        "30-Knowledge/00-场景枢纽",
        "50-Agent-Context/Agent提交区",
        "80-Journal/Daily",
        "80-Journal/Weekly",
        "90-Archive/Projects",
    ]:
        if not args.dry_run:
            (vault / sub).mkdir(parents=True, exist_ok=True)
    for d in domains:
        if not args.dry_run:
            (vault / "30-Knowledge" / d).mkdir(parents=True, exist_ok=True)
            (vault / "40-Reference" / d).mkdir(parents=True, exist_ok=True)

    # 3. Copy cover assets, static meta docs, templates, and agent-rule copies into vault
    for cover in (STARTER_DIR / "00-Meta" / "Assets" / "covers").glob("*.jpg"):
        copy_if_missing(cover, vault / "00-Meta" / "Assets" / "covers" / cover.name, args.dry_run)
    for meta_md in (STARTER_DIR / "00-Meta").glob("*.md"):
        copy_if_missing(meta_md, vault / "00-Meta" / meta_md.name, args.dry_run)
    for tmpl_md in (STARTER_DIR / "70-Templates").glob("*.md"):
        raw = tmpl_md.read_text(encoding="utf-8").replace("{{domain}}", domains[0])
        write_if_missing(vault / "70-Templates" / tmpl_md.name, raw, args.dry_run)
    for rule_md in AGENT_RULES_DIR.glob("*.md"):
        copy_if_missing(rule_md, vault / "00-Meta" / "接入文件" / rule_md.name, args.dry_run)

    # 4. Generate dynamic workbench-config.json, ingest-rules.json, Bases, and domain hubs
    wb_cfg = build_workbench_config(args.user_name, domains)
    write_if_missing(
        vault / "00-Meta" / "workbench-config.json",
        json.dumps(wb_cfg, ensure_ascii=False, indent=2) + "\n",
        args.dry_run,
    )
    ingest_rules = build_ingest_rules(domains)
    write_if_missing(
        vault / "00-Meta" / "ingest-rules.json",
        json.dumps(ingest_rules, ensure_ascii=False, indent=2) + "\n",
        args.dry_run,
    )
    for base_name, base_body in build_base_files(domains).items():
        write_if_missing(vault / "00-Meta" / "Bases" / base_name, base_body, args.dry_run)

    for d in domains:
        hub_body = f"""---
type: hub
status: active
domain: {d}
updated: "{today}"
tags:
  - hub
  - {d}
summary: {d} 场景枢纽总览，聚合该领域下的所有架构、决策、排障与参考文档。
---

# {d}总览

![[00-Meta/Bases/场景沉淀总览.base]]
"""
        write_if_missing(vault / "30-Knowledge" / "00-场景枢纽" / f"{d}总览.md", hub_body, args.dry_run)

    # 5. Minimal read-only Agent Context index, Inbox README & initial health report placeholder
    write_if_missing(
        vault / "00-Meta" / "深度体检报告.md",
        f"# 深度体检报告\n\n初始化中（{today}）。\n",
        args.dry_run,
    )
    write_if_missing(
        vault / "10-Inbox" / "README.md",
        "# 10-Inbox 收件箱\n\n未验证的草稿与 AI 会话提炼先落在此目录；默认被 Agent 正式检索屏蔽，在工作台「晋升与保鲜」中审阅转正。\n",
        args.dry_run,
    )
    write_if_missing(
        vault / "50-Agent-Context" / "上下文索引.md",
        f"# Agent 长期上下文索引\n\n> 本目录用于存放跨会话的长期事实与偏好（canonical 文件只读，新短事实统一写入 `Agent提交区/`）。\n\n- 初始化日期：{today}\n",
        args.dry_run,
    )
    write_if_missing(
        vault / "50-Agent-Context" / "Agent提交区" / "README.md",
        "# Agent 提交区\n\n各 AI 宿主将新发现的长期偏好、环境与协作规则短事实写入 `<agent>-YYYYMMDD-HHMMSS-01.md`（每行 `- ` 前缀）。\n",
        args.dry_run,
    )

    # 6. Optional starter samples
    if args.with_samples:
        create_starter_samples(vault, domains, today, args.dry_run)
        print(f"[samples] {'(dry-run) ' if args.dry_run else ''}Created starter project & linked sample notes")

    # 7. Optional Obsidian app.json & graph.json filters
    if args.configure_obsidian:
        configure_obsidian_filters(vault, domains, args.dry_run)

    # 8. Optional AI host rules & skill installation
    install_agent_rules(args.install_agent_rules, args.dry_run)

    # 9. Automated strict health check verification
    if not args.skip_health_check and not args.dry_run:
        print("\n=== Running Vault Health Check (--strict-bases) ===")
        cmd = [
            sys.executable,
            str(HEALTH_CHECK_SCRIPT),
            "--vault",
            str(vault),
            "--strict-bases",
            "--report",
            str(vault / "00-Meta" / "深度体检报告.md"),
        ]
        res = subprocess.run(cmd, check=False)
        if res.returncode != 0:
            print("Health check failed with exit code:", res.returncode, file=sys.stderr)
            return res.returncode

    print("\n=== Installation Succeeded ===")
    print("Next step: Open the Vault in Obsidian -> Settings -> Community plugins -> reload or open Workbench Home.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
