#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Obsidian Vault 跨端深度健康体检脚本（v3.3，Mac / Windows 通用，纯只读扫描）。
输出终端摘要，并可选写入 Markdown 体检报告。
v3.3 新增（--strict-bases）：
  1. 校验 workbench-config.json 中所有 .base#子视图名 在目标 .base 文件 views[].name 内的存在性；
  2. 校验 entryGroups 为纯 3 列业务域且 hubTarget 均指向真实 .md 文件；
  3. 校验 workbench-config.json defaultCoversByDomain 与 20-Projects/*.md YAML cover 图片文件存在性。
"""
from __future__ import annotations

import argparse
import json
import re
from collections import defaultdict
from datetime import datetime
from pathlib import Path
from typing import Any

REQUIRED_DIRS = [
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

VALID_TYPES = {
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
}
DEFAULT_VALID_DOMAINS = {"工程架构", "产品与项目", "AI与效能", "系统"}
VALID_STATUSES = {"draft", "active", "paused", "done", "archived", "superseded"}
REQUIRE_UP_TYPES = {"knowledge", "decision", "troubleshoot", "pitfall", "reference"}
CONFLICT_CHECK_TYPES = {"knowledge", "decision", "troubleshoot", "pitfall"}

WIN_ILLEGAL_CHARS = re.compile(r'[<>:"/\\|?*]')
WIN_RESERVED_NAMES = {
    "CON", "PRN", "AUX", "NUL",
    *(f"COM{i}" for i in range(1, 10)),
    *(f"LPT{i}" for i in range(1, 10)),
}
CODE_FENCE_RE = re.compile(r"```.*?```", re.DOTALL)
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
WIKILINK_RE = re.compile(r"(?<!!)\[\[([^\[\]\n]+)\]\]")
MAC_ABS_RE = re.compile(r"/(?:Users|Volumes)/[A-Za-z0-9._-]+")
WIN_ABS_RE = re.compile(r"[A-Za-z]:\\(?:Users|Program Files|Work|Desktop)\\")


def _strip_quotes(val: str) -> str:
    val = val.strip()
    if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
        return val[1:-1]
    return val


def parse_frontmatter(text: str) -> dict[str, Any] | None:
    """解析 YAML Frontmatter，支持顶层标量、多行块序列（- item）与行内数组（[a, b]）。"""
    if not text.startswith("---\n") and not text.startswith("---\r\n"):
        return None
    lines = text.splitlines()
    end_idx = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end_idx = i
            break
    if end_idx is None:
        return None

    data: dict[str, Any] = {}
    current_list_key: str | None = None
    for raw_line in lines[1:end_idx]:
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue

        if raw_line.startswith((" ", "\t")) or stripped.startswith("- "):
            if stripped.startswith("- ") and current_list_key is not None:
                item = _strip_quotes(stripped[2:].strip())
                if not isinstance(data.get(current_list_key), list):
                    data[current_list_key] = []
                data[current_list_key].append(item)
            continue

        current_list_key = None
        if ":" in raw_line:
            k, v = raw_line.split(":", 1)
            key = k.strip()
            val = v.strip()
            if val == "":
                data[key] = []
                current_list_key = key
            elif val.startswith("[") and val.endswith("]"):
                inner = val[1:-1].strip()
                if not inner:
                    data[key] = []
                else:
                    data[key] = [_strip_quotes(x) for x in inner.split(",") if x.strip()]
            elif val.lower() in {"true", "false"}:
                data[key] = (val.lower() == "true")
            else:
                data[key] = _strip_quotes(val)
    return data


def parse_base_view_names(base_file: Path) -> set[str]:
    """提取 Obsidian .base 文件中 views[].name 的全部子视图名（零第三方依赖）。"""
    names: set[str] = set()
    in_views = False
    for raw_line in base_file.read_text(encoding="utf-8", errors="ignore").splitlines():
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if not raw_line.startswith((" ", "\t")):
            in_views = stripped.startswith("views:")
            continue
        if not in_views:
            continue
        m = re.match(r"^\s{2,6}(?:-\s+)?name\s*:\s*(.+)$", raw_line)
        if m:
            names.add(_strip_quotes(m.group(1)))
    return names


def strip_code(text: str) -> str:
    text = CODE_FENCE_RE.sub("", text)
    text = INLINE_CODE_RE.sub("", text)
    return text


def strip_frontmatter(text: str) -> str:
    if not text.startswith("---\n") and not text.startswith("---\r\n"):
        return text
    lines = text.splitlines()
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            return "\n".join(lines[i + 1 :])
    return text


def extract_wikilink_target(raw: str) -> str | None:
    """从 [[target|alias]] 或 [[target#heading]] 中提取纯目标路径。"""
    m = WIKILINK_RE.search(raw)
    if not m:
        return None
    inner = m.group(1)
    target = inner.split("\\|", 1)[0].split("|", 1)[0]
    target = target.split("#", 1)[0].strip()
    return target or None


def resolve_target(
    target: str,
    rel_no_ext_set: set[str],
    rel_exact_set: set[str],
    stem_map: dict[str, list[str]],
) -> str | None:
    """将 Wikilink 目标解析为库内标准路径（无 .md 后缀或带 .base 后缀）；不存在返回 None。"""
    if not target:
        return None
    if target.endswith(".base"):
        return target if target in rel_exact_set else None
    t = target[:-3] if target.endswith(".md") else target
    if t in rel_no_ext_set:
        return t
    if t in stem_map:
        return stem_map[t][0]
    if f"50-Agent-Context/{t}" in rel_no_ext_set:
        return f"50-Agent-Context/{t}"
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Obsidian Vault v3.3 深度健康体检")
    parser.add_argument("--vault", required=True, help="Obsidian Vault 根目录")
    parser.add_argument("--report", help="可选：输出 Markdown 报告路径")
    parser.add_argument("--strict-bases", action="store_true", help="严格校验 .base 文件、#子视图名、3 列业务域与封面图片存在性")
    args = parser.parse_args()

    vault = Path(args.vault).resolve()
    valid_domains = set(DEFAULT_VALID_DOMAINS)
    rules_file = vault / "00-Meta" / "ingest-rules.json"
    if rules_file.exists():
        try:
            rdata = json.loads(rules_file.read_text(encoding="utf-8"))
            if isinstance(rdata.get("validDomains"), list) and rdata["validDomains"]:
                valid_domains = {str(d).strip() for d in rdata["validDomains"] if str(d).strip()} | {"系统"}
        except Exception:
            pass
    if not vault.is_dir():
        raise SystemExit(f"Vault 不存在: {vault}")

    # 1. 目录结构与野生目录检查
    missing_dirs = [d for d in REQUIRED_DIRS if not (vault / d).is_dir()]
    required_set = set(REQUIRED_DIRS)
    wild_top_dirs = sorted(
        p.name
        for p in vault.iterdir()
        if p.is_dir() and not p.name.startswith(".") and p.name not in required_set
    )

    # 2. 收集全部文件
    all_entries = [
        p
        for p in vault.rglob("*")
        if ".obsidian" not in p.relative_to(vault).parts and ".git" not in p.relative_to(vault).parts
    ]
    all_md = [p for p in all_entries if p.is_file() and p.suffix.lower() == ".md"]
    rel_exact_set = {p.relative_to(vault).as_posix() for p in all_entries if p.is_file()}

    rel_no_ext_set: set[str] = set()
    stem_map: dict[str, list[str]] = defaultdict(list)
    for p in all_md:
        rel_posix = p.relative_to(vault).as_posix()
        no_ext = rel_posix[:-3]
        rel_no_ext_set.add(no_ext)
        stem_map[p.stem].append(no_ext)

    # 3. 路径兼容性检查
    win_char_issues: list[str] = []
    win_case_issues: list[str] = []
    long_paths: list[tuple[int, str]] = []
    case_seen: dict[str, str] = {}

    for p in all_entries:
        rel = p.relative_to(vault)
        rel_posix = rel.as_posix()
        low = rel_posix.lower()
        if low in case_seen and case_seen[low] != rel_posix:
            win_case_issues.append(f"{case_seen[low]} <-> {rel_posix}")
        else:
            case_seen[low] = rel_posix

        if len(rel_posix) > 150:
            long_paths.append((len(rel_posix), rel_posix))

        for part in rel.parts:
            stem_upper = Path(part).stem.upper()
            if WIN_ILLEGAL_CHARS.search(part) or part.endswith((" ", ".")) or stem_upper in WIN_RESERVED_NAMES:
                win_char_issues.append(rel_posix)
                break

    # 4. Frontmatter、Wikilink 断链、孤岛与弱连接统计、绝对路径检查、专题封面校验
    fm_checked = 0
    fm_issues: list[tuple[str, str]] = []
    broken_links: list[tuple[str, str]] = []
    abs_path_issues: list[tuple[str, str]] = []
    cover_issues: list[str] = []

    out_links: dict[str, set[str]] = defaultdict(set)
    in_links: dict[str, set[str]] = defaultdict(set)
    formal_notes: dict[str, dict[str, Any]] = {}
    body_cross_links: dict[str, set[str]] = defaultdict(set)
    note_status_map: dict[str, str] = {}
    superseded_refs: list[tuple[str, str, str]] = []

    for p in all_md:
        rel = p.relative_to(vault)
        rel_posix = rel.as_posix()
        no_ext = rel_posix[:-3]
        top = rel.parts[0]
        is_memory = top == "50-Agent-Context"
        is_template = top == "70-Templates"
        is_readme = p.name == "README.md"
        is_report = rel_posix == "00-Meta/深度体检报告.md"
        is_access_doc = len(rel.parts) >= 2 and rel.parts[0] == "00-Meta" and rel.parts[1] == "接入文件"

        text = p.read_text(encoding="utf-8", errors="ignore")

        if not is_memory and not is_report:
            clean_for_abs = strip_code(text)
            for m in MAC_ABS_RE.finditer(clean_for_abs):
                abs_path_issues.append((rel_posix, m.group(0)))
            for m in WIN_ABS_RE.finditer(clean_for_abs):
                abs_path_issues.append((rel_posix, m.group(0)))

        fm = parse_frontmatter(text)
        if not is_memory and not is_template and not is_readme and not is_report and not is_access_doc:
            fm_checked += 1
            if fm is None:
                fm_issues.append((rel_posix, "缺少 YAML Frontmatter"))
            else:
                errs: list[str] = []
                t = fm.get("type", "")
                if not isinstance(t, str) or t not in VALID_TYPES:
                    errs.append(f"type 非法或缺失({t!r})")
                st = fm.get("status", "") if t not in {"daily", "weekly"} else ""
                if t not in {"daily", "weekly"}:
                    if not isinstance(st, str) or st not in VALID_STATUSES:
                        errs.append(f"status 非法或缺失({st!r})")
                    else:
                        note_status_map[no_ext] = st
                    dom = fm.get("domain", "")
                    if not isinstance(dom, str) or dom not in valid_domains:
                        errs.append(f"domain 非法或缺失({dom!r})")
                if not fm.get("updated"):
                    errs.append("缺少 updated")

                sup_val = fm.get("superseded_by", "")
                if st == "superseded":
                    if not isinstance(sup_val, str) or not sup_val.strip():
                        errs.append("status=superseded 缺少必填 superseded_by")
                    else:
                        superseded_refs.append((rel_posix, no_ext, sup_val.strip()))

                # 专题 YAML cover 图片存在性校验
                if t == "project":
                    cov = fm.get("cover", "")
                    if isinstance(cov, str) and cov.strip():
                        if not (vault / cov.strip()).is_file():
                            cover_issues.append(f"{rel_posix}: YAML cover 图片不存在 -> {cov}")

                if t in REQUIRE_UP_TYPES:
                    up_val = fm.get("up", "")
                    if not isinstance(up_val, str) or not up_val:
                        errs.append("缺少必填纵向主干 up")
                    else:
                        up_target = extract_wikilink_target(up_val)
                        resolved = resolve_target(up_target or "", rel_no_ext_set, rel_exact_set, stem_map)
                        if not up_target or not resolved:
                            errs.append(f"up 指向不存在或非 Wikilink({up_val!r})")
                        else:
                            out_links[no_ext].add(resolved)
                            in_links[resolved].add(no_ext)

                proj_val = fm.get("project", "")
                if isinstance(proj_val, str) and proj_val.strip():
                    proj_target = extract_wikilink_target(proj_val)
                    resolved = resolve_target(proj_target or "", rel_no_ext_set, rel_exact_set, stem_map)
                    if not proj_target or not resolved:
                        errs.append(f"project 指向不存在或非 Wikilink({proj_val!r})")
                    else:
                        out_links[no_ext].add(resolved)
                        in_links[resolved].add(no_ext)

                rel_val = fm.get("related", [])
                if isinstance(rel_val, str) and rel_val.strip():
                    rel_list = [rel_val]
                elif isinstance(rel_val, list):
                    rel_list = [x for x in rel_val if isinstance(x, str) and x.strip()]
                else:
                    rel_list = []
                for item in rel_list:
                    rt = extract_wikilink_target(item)
                    resolved = resolve_target(rt or "", rel_no_ext_set, rel_exact_set, stem_map)
                    if not rt or not resolved:
                        errs.append(f"related 断链或非 Wikilink({item!r})")
                    else:
                        out_links[no_ext].add(resolved)
                        in_links[resolved].add(no_ext)

                ent_val = fm.get("entities", [])
                if isinstance(ent_val, str) and ent_val.strip():
                    ent_list = [ent_val.strip().lower()]
                elif isinstance(ent_val, list):
                    ent_list = [x.strip().lower() for x in ent_val if isinstance(x, str) and x.strip()]
                else:
                    ent_list = []

                if t in REQUIRE_UP_TYPES:
                    formal_notes[no_ext] = {
                        "path": rel_posix,
                        "related_count": len(rel_list),
                        "domain": fm.get("domain", ""),
                        "type": t,
                        "status": st,
                        "entities": ent_list,
                    }

                if errs:
                    fm_issues.append((rel_posix, "；".join(errs)))

        if not is_memory and not is_template and not is_access_doc and not is_report:
            body_clean = strip_code(strip_frontmatter(text))
            for m in WIKILINK_RE.finditer(body_clean):
                raw_target = m.group(1)
                target = raw_target.split("\\|", 1)[0].split("|", 1)[0]
                target = target.split("#", 1)[0].strip()
                if not target or "<" in target or ">" in target:
                    continue
                resolved = resolve_target(target, rel_no_ext_set, rel_exact_set, stem_map)
                if not resolved:
                    broken_links.append((rel_posix, raw_target))
                elif resolved != no_ext:
                    out_links[no_ext].add(resolved)
                    in_links[resolved].add(no_ext)
                    body_cross_links[no_ext].add(resolved)

    orphan_notes: list[str] = []
    weak_link_notes: list[str] = []
    for no_ext, meta in sorted(formal_notes.items()):
        if not out_links.get(no_ext) and not in_links.get(no_ext):
            orphan_notes.append(meta["path"])
        if meta["related_count"] == 0 and not body_cross_links.get(no_ext):
            weak_link_notes.append(meta["path"])

    # 4b. 废止链完整性校验（superseded_by 必须存在、不可自引用、且目标必须为 active）
    superseded_issues: list[str] = []
    for rel_posix, src_no_ext, raw_sup in superseded_refs:
        sup_target = extract_wikilink_target(raw_sup)
        resolved = resolve_target(sup_target or "", rel_no_ext_set, rel_exact_set, stem_map)
        if not sup_target or not resolved:
            superseded_issues.append(f"{rel_posix}: superseded_by 断链或非 Wikilink -> {raw_sup}")
        elif resolved == src_no_ext:
            superseded_issues.append(f"{rel_posix}: superseded_by 禁止自引用 -> {raw_sup}")
        else:
            out_links[src_no_ext].add(resolved)
            in_links[resolved].add(src_no_ext)
            tgt_st = note_status_map.get(resolved, "")
            if tgt_st and tgt_st != "active":
                superseded_issues.append(f"{rel_posix}: superseded_by 指向非 active 文档({tgt_st}) -> {resolved}")

    # 4c. 疑似平行决策冲突预警（同 domain + 同 type + 高重合 entities 的多篇 active 文档）
    parallel_conflicts: list[str] = []
    active_by_group: dict[tuple[str, str], list[tuple[str, set[str]]]] = defaultdict(list)
    for no_ext, meta in sorted(formal_notes.items()):
        if meta.get("status") == "active" and meta.get("type") in CONFLICT_CHECK_TYPES:
            ents = set(meta.get("entities", []))
            if len(ents) >= 2:
                active_by_group[(meta["domain"], meta["type"])].append((meta["path"], ents))
    for (dom, tp), items in sorted(active_by_group.items()):
        for i in range(len(items)):
            for j in range(i + 1, len(items)):
                p1, e1 = items[i]
                p2, e2 = items[j]
                shared = sorted(e1 & e2)
                union_len = len(e1 | e2)
                if len(shared) >= 2 and union_len > 0 and (len(shared) / union_len) >= 0.5:
                    parallel_conflicts.append(
                        f"[{dom}/{tp}] `{p1}` <-> `{p2}` (共同实体：{', '.join(shared)})"
                    )

    # 5. workbench-config.json v3.3 入口目标、.base#子视图名、3 列业务域与默认封面池校验
    config_path = vault / "00-Meta" / "workbench-config.json"
    config_issues: list[str] = []
    pending_bases: list[str] = []
    base_views_cache: dict[str, set[str]] = {}
    subview_checked = 0

    if config_path.is_file():
        try:
            cfg = json.loads(config_path.read_text(encoding="utf-8"))
            targets_to_check: list[tuple[str, str]] = []

            entry_groups = cfg.get("entryGroups", [])
            if args.strict_bases and len(entry_groups) != 3:
                config_issues.append(f"entryGroups 必须严格为 3 列业务域，当前为 {len(entry_groups)} 列")

            for grp in entry_groups:
                gtitle = grp.get("title", "?")
                hub_target = grp.get("hubTarget")
                if hub_target:
                    targets_to_check.append((f"entryGroups[{gtitle}].hubTarget", hub_target))
                elif args.strict_bases:
                    config_issues.append(f"entryGroups[{gtitle}]: 缺少 hubTarget")
                for lk in grp.get("links", []):
                    targets_to_check.append((f"entryGroups[{gtitle}].{lk.get('label', '?')}", lk.get("target", "")))

            qa = cfg.get("quickActions", {})
            for key_path, val in [
                ("projects.viewAllTarget", cfg.get("projects", {}).get("viewAllTarget")),
                ("recentEdits.moreTarget", cfg.get("recentEdits", {}).get("moreTarget")),
                ("shelf.viewAllTarget", cfg.get("shelf", {}).get("viewAllTarget")),
                ("quickActions.healthReportPath", qa.get("healthReportPath")),
                ("quickActions.memoryIndexPath", qa.get("memoryIndexPath")),
                ("quickActions.agentHandbookPath", qa.get("agentHandbookPath")),
                ("quickActions.crossPitfallBase", qa.get("crossPitfallBase")),
            ]:
                if val:
                    targets_to_check.append((key_path, val))

            # 校验配置中的默认封面池
            cover_pools = cfg.get("projects", {}).get("defaultCoversByDomain", {})
            for dom, pool in cover_pools.items():
                if not isinstance(pool, list):
                    continue
                for cp in pool:
                    if not isinstance(cp, str) or not cp.strip():
                        cover_issues.append(f"workbench-config.json defaultCoversByDomain[{dom}]: 存在空封面路径")
                    elif not (vault / cp.strip()).is_file():
                        cover_issues.append(f"workbench-config.json defaultCoversByDomain[{dom}]: 封面文件不存在 -> {cp}")

            for label, tgt in targets_to_check:
                if not isinstance(tgt, str) or not tgt.strip():
                    config_issues.append(f"{label}: 目标为空")
                    continue
                if tgt.startswith("action:"):
                    continue
                if "#" in tgt:
                    file_part, subview = tgt.split("#", 1)
                    file_part = file_part.strip()
                    subview = subview.strip()
                else:
                    file_part, subview = tgt.strip(), ""
                fp = vault / file_part
                if fp.is_dir() or (not file_part.endswith(".md") and not file_part.endswith(".base")):
                    config_issues.append(f"{label}: 禁止配置裸目录或非法后缀 -> {tgt}")
                elif file_part.endswith(".md") and not fp.is_file():
                    config_issues.append(f"{label}: 目标 .md 文件不存在 -> {tgt}")
                elif file_part.endswith(".base"):
                    if not fp.is_file():
                        if args.strict_bases:
                            config_issues.append(f"{label}: 目标 .base 文件不存在 -> {tgt}")
                        else:
                            pending_bases.append(f"{label} -> {file_part}")
                    elif subview and args.strict_bases:
                        subview_checked += 1
                        if file_part not in base_views_cache:
                            base_views_cache[file_part] = parse_base_view_names(fp)
                        if subview not in base_views_cache[file_part]:
                            config_issues.append(
                                f"{label}: 子视图 #{subview} 在 {file_part} 中不存在（已有视图：{sorted(base_views_cache[file_part])}）"
                            )
        except Exception as exc:
            config_issues.append(f"workbench-config.json 解析失败: {exc}")
    else:
        config_issues.append("缺少 00-Meta/workbench-config.json")

    if args.strict_bases and cover_issues:
        config_issues.extend(cover_issues)

    # 6. 50-Agent-Context 只读审计
    ctx_dir = vault / "50-Agent-Context"
    ctx_file_count = sum(1 for f in ctx_dir.rglob("*") if f.is_file()) if ctx_dir.is_dir() else 0
    inbox_dir = ctx_dir / "Agent提交区"
    inbox_pending = [
        f.name
        for f in inbox_dir.iterdir()
        if f.is_file() and f.suffix == ".md" and f.name not in {"README.md", "前缀登记.md"}
    ] if inbox_dir.is_dir() else []

    conflict_file = ctx_dir / "情境信息" / "事实冲突待裁决.md"
    conflict_lines = []
    if conflict_file.is_file():
        conflict_lines = [
            ln
            for ln in conflict_file.read_text(encoding="utf-8", errors="ignore").splitlines()
            if ln.strip().startswith("- [ ]")
        ]

    example_lines = []
    for cname in ["我的偏好摘要.md", "UI审美准则.md", "常用路径与环境.md", "工程执行规则.md"]:
        cp = ctx_dir / cname
        if cp.is_file():
            for idx_no, ln in enumerate(cp.read_text(encoding="utf-8", errors="ignore").splitlines(), 1):
                if "示例：" in ln or "（示例）" in ln:
                    example_lines.append(f"{cname}:L{idx_no}")

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
    fm_ok = fm_checked - len(fm_issues)
    fm_rate = f"{(fm_ok / fm_checked * 100):.1f}%" if fm_checked else "100.0%"

    report_lines = [
        "---",
        "type: index",
        "status: active",
        "domain: 系统",
        f'updated: "{datetime.now().strftime("%Y-%m-%d")}"',
        "tags:",
        "  - 系统",
        "  - 体检报告",
        "summary: Obsidian 数据库结构、跨端兼容性、强关联与工作台配置深度体检报告（v3.3）。",
        "---",
        "",
        "# 深度体检报告",
        "",
        f"> 生成时间：{now_str} ｜ 扫描范围：全库 `{len(all_md)}` 篇 Markdown（含 `50-Agent-Context/` 共 `{ctx_file_count}` 份文件）",
        "",
        "## 1. 核心指标总览",
        "",
        "| 检查维度 | 结果 | 详情 |",
        "|---|---|---|",
        f"| 11 分区白名单与野生目录 | {'✅ 通过' if not missing_dirs and not wild_top_dirs else '❌ 异常'} | 缺失：{', '.join(missing_dirs) if missing_dirs else '无'}；野生顶层目录：{', '.join(wild_top_dirs) if wild_top_dirs else '无'} |",
        f"| Frontmatter 与双链主干合规率 | {'✅ 100.0%' if not fm_issues else f'⚠️ {fm_rate}'} | 应检 {fm_checked} 篇，合规 {fm_ok} 篇，异常 {len(fm_issues)} 篇 |",
        f"| Wikilink 断链检测 | {'✅ 0 条断链' if not broken_links else f'⚠️ {len(broken_links)} 条'} | 已过滤代码块与占位示例 |",
        f"| 知识网孤岛 / 弱连接统计 | {'✅ 0 孤岛' if not orphan_notes else f'⚠️ {len(orphan_notes)} 孤岛'} | 正式沉淀 {len(formal_notes)} 篇：完全孤岛 {len(orphan_notes)} 篇，无横向关联 {len(weak_link_notes)} 篇 |",
        f"| 废止链与平行决策冲突 | {'✅ 无异常' if not superseded_issues and not parallel_conflicts else f'⚠️ 废止链 {len(superseded_issues)} / 冲突预警 {len(parallel_conflicts)}'} | `superseded` 文档 {len(superseded_refs)} 篇，废止链异常 {len(superseded_issues)} 项，同实体多篇 active 预警 {len(parallel_conflicts)} 对 |",
        f"| 工作台入口、子视图与封面门禁 | {'✅ 通过' if not config_issues else f'❌ {len(config_issues)} 项异常'} | 异常 {len(config_issues)} 项；已实检 `#子视图` {subview_checked} 项；缺失封面 {len(cover_issues)} 项；待落盘 `.base` {len(pending_bases)} 项 |",
        f"| Windows 跨端文件名/大小写 | {'✅ 0 违规' if not win_char_issues and not win_case_issues and not long_paths else '❌ 存在违规'} | 非法字符/保留名 {len(win_char_issues)}，大小写冲突 {len(win_case_issues)}，超长路径 {len(long_paths)} |",
        f"| 非记忆区本机绝对路径 | {'✅ 0 条硬编码' if not abs_path_issues else f'⚠️ {len(abs_path_issues)} 条'} | 扫描 `/Users/...` 与 `C:\\...` |",
        f"| `50-Agent-Context/` 只读审计 | ℹ️ 仅审计未修改 | 文件数 `{ctx_file_count}`；待晋升提交 `{len(inbox_pending)}` 份；待裁决冲突 `{len(conflict_lines)}` 条；示例行 `{len(example_lines)}` 条 |",
        "",
        "## 2. 问题明细（如无异常则显示无）",
        "",
        "### Frontmatter 与纵向/横向双链异常",
    ]
    report_lines.extend([f"- `{path}`：{msg}" for path, msg in fm_issues] or ["- 无"])

    report_lines.extend(["", "### Wikilink 断链"])
    report_lines.extend([f"- `{path}` → `[[{link}]]`" for path, link in broken_links] or ["- 无"])

    report_lines.extend(["", "### 工作台配置、子视图、封面与野生目录异常"])
    cfg_all = [f"- 野生顶层目录：`{d}`" for d in wild_top_dirs] + [f"- 配置异常：{msg}" for msg in config_issues]
    report_lines.extend(cfg_all or ["- 无"])

    report_lines.extend(["", "### 知识网孤岛与弱连接提示（信息项）"])
    if orphan_notes or weak_link_notes:
        for item in orphan_notes:
            report_lines.append(f"- 完全孤岛：`{item}`")
        for item in weak_link_notes:
            report_lines.append(f"- 暂无横向关联：`{item}`")
    else:
        report_lines.append("- 无")

    report_lines.extend(["", "### 废止链异常与疑似平行决策冲突预警"])
    if superseded_issues or parallel_conflicts:
        for item in superseded_issues:
            report_lines.append(f"- 废止链异常：{item}")
        for item in parallel_conflicts:
            report_lines.append(f"- 冲突预警：{item}")
    else:
        report_lines.append("- 无")

    report_lines.extend(["", "### Windows 兼容性与本机绝对路径"])
    win_all = (
        [f"- 非法字符/保留名：`{item}`" for item in win_char_issues]
        + [f"- 大小写冲突：`{item}`" for item in win_case_issues]
        + [f"- 路径超长 ({ln} 字符)：`{item}`" for ln, item in long_paths]
        + [f"- 绝对路径硬编码：`{path}` 命中 `{hit}`" for path, hit in abs_path_issues]
    )
    report_lines.extend(win_all or ["- 无"])

    report_lines.extend([
        "",
        "## 3. `50-Agent-Context/` 只读审计摘要（严禁手改）",
        "",
        f"- **文件总数**：`{ctx_file_count}`（红线基线：`579`）",
        f"- **待处理提交**：`Agent提交区/` 现有 `{len(inbox_pending)}` 份未晋升文件。",
        f"- **待裁决冲突**：`情境信息/事实冲突待裁决.md` 现有 `{len(conflict_lines)}` 条待裁决冲突。",
        f"- **示例行残留**：{', '.join(example_lines) if example_lines else '无'}。",
    ])

    report_text = "\n".join(report_lines) + "\n"
    if args.report:
        rp = Path(args.report)
        rp.parent.mkdir(parents=True, exist_ok=True)
        rp.write_text(report_text, encoding="utf-8")

    # 终端简洁输出
    print(f"Vault: {vault}")
    print(f"Missing dirs: {len(missing_dirs)} {missing_dirs} | Wild top dirs: {len(wild_top_dirs)} {wild_top_dirs}")
    print(f"Frontmatter: {fm_ok}/{fm_checked} ({fm_rate}), issues={len(fm_issues)}")
    for p, m in fm_issues:
        print(f"  [FM] {p}: {m}")
    print(f"Broken wikilinks: {len(broken_links)}")
    for p, l in broken_links:
        print(f"  [LINK] {p} -> [[{l}]]")
    print(f"Knowledge graph: formal={len(formal_notes)}, orphans={len(orphan_notes)}, weak_links={len(weak_link_notes)}")
    print(f"Superseded chains: total={len(superseded_refs)}, issues={len(superseded_issues)} | Parallel conflicts (warn): {len(parallel_conflicts)}")
    for s in superseded_issues:
        print(f"  [SUP] {s}")
    for w in parallel_conflicts:
        print(f"  [CONFLICT] {w}")
    print(
        f"Workbench config issues: {len(config_issues)} "
        f"(subviews_checked={subview_checked}, cover_issues={len(cover_issues)}, pending_bases={len(pending_bases)})"
    )
    for c in config_issues:
        print(f"  [CFG] {c}")
    print(f"Windows issues: chars={len(win_char_issues)}, case={len(win_case_issues)}, long={len(long_paths)}")
    print(f"Mac/Win abs paths in non-memory notes: {len(abs_path_issues)}")
    for p, h in abs_path_issues:
        print(f"  [ABS] {p}: {h}")
    print(f"50-Agent-Context (read-only audit): files={ctx_file_count}, inbox_pending={len(inbox_pending)}, conflicts={len(conflict_lines)}, example_lines={len(example_lines)}")

    has_hard_error = bool(
        missing_dirs or wild_top_dirs or fm_issues or broken_links or superseded_issues or config_issues or win_char_issues or win_case_issues or long_paths or abs_path_issues
    )
    return 1 if has_hard_error else 0


if __name__ == "__main__":
    raise SystemExit(main())
