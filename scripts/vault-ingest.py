#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Obsidian Vault v3.2 双入口同源标准导入与横向织网引擎（CLI 入口）。
共用 00-Meta/ingest-rules.json，支持单文件/目录批量、--from-inbox、--dry-run、--archive-source、--update、--relink。
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

RELATED_START = "<!-- workbench:related:start -->"
RELATED_END = "<!-- workbench:related:end -->"
WIN_ILLEGAL_RE = re.compile(r'[<>:"/\\|?*]')
WIKILINK_RE = re.compile(r"\[\[([^\[\]\n]+)\]\]")
CODE_FENCE_RE = re.compile(r"```.*?```", re.DOTALL)


def load_rules(vault: Path) -> dict[str, Any]:
    rules_path = vault / "00-Meta" / "ingest-rules.json"
    if not rules_path.is_file():
        raise SystemExit(f"缺少规则文件: {rules_path}")
    return json.loads(rules_path.read_text(encoding="utf-8"))


def _strip_quotes(val: str) -> str:
    val = val.strip()
    if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
        return val[1:-1]
    return val


def split_frontmatter(text: str) -> tuple[dict[str, Any], str]:
    """拆分 YAML Frontmatter 与正文。"""
    if not text.startswith("---\n") and not text.startswith("---\r\n"):
        return {}, text
    lines = text.splitlines()
    end_idx = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end_idx = i
            break
    if end_idx is None:
        return {}, text

    data: dict[str, Any] = {}
    cur_list: str | None = None
    for raw in lines[1:end_idx]:
        st = raw.strip()
        if not st or st.startswith("#"):
            continue
        if raw.startswith((" ", "\t")) or st.startswith("- "):
            if st.startswith("- ") and cur_list is not None:
                if not isinstance(data.get(cur_list), list):
                    data[cur_list] = []
                data[cur_list].append(_strip_quotes(st[2:].strip()))
            continue
        cur_list = None
        if ":" in raw:
            k, v = raw.split(":", 1)
            key = k.strip()
            val = v.strip()
            if val == "":
                data[key] = []
                cur_list = key
            elif val.startswith("[") and val.endswith("]"):
                inner = val[1:-1].strip()
                data[key] = [_strip_quotes(x) for x in inner.split(",") if x.strip()] if inner else []
            elif val.lower() in {"true", "false"}:
                data[key] = (val.lower() == "true")
            else:
                data[key] = _strip_quotes(val)
    body = "\n".join(lines[end_idx + 1 :]).lstrip("\n")
    return data, body


def _yaml_scalar(val: Any) -> str:
    if isinstance(val, bool):
        return "true" if val else "false"
    s = str(val)
    if s == "" or any(ch in s for ch in [":", "#", "[", "]", "{", "}", '"', "'", "\n"]) or s.startswith((" ", "-", "?", "@", "*", "&", "!")):
        escaped = s.replace("\\", "\\\\").replace('"', '\\"')
        return f'"{escaped}"'
    return s


def dump_frontmatter(fm: dict[str, Any]) -> str:
    preferred_order = [
        "type", "status", "domain", "up", "project", "priority", "progress",
        "pinned", "anchor", "cover", "entities", "related", "tags",
        "source_ref", "summary", "updated", "created",
    ]
    keys = [k for k in preferred_order if k in fm] + [k for k in fm if k not in preferred_order]
    out = ["---"]
    for k in keys:
        v = fm[k]
        if v is None:
            continue
        if isinstance(v, list):
            if not v:
                out.append(f"{k}: []")
            else:
                out.append(f"{k}:")
                for item in v:
                    out.append(f"  - {_yaml_scalar(item)}")
        elif k in {"updated", "up", "project", "source_ref", "cover"}:
            escaped = str(v).replace("\\", "\\\\").replace('"', '\\"')
            out.append(f'{k}: "{escaped}"')
        else:
            out.append(f"{k}: {_yaml_scalar(v)}")
    out.append("---")
    return "\n".join(out)


def sanitize_filename(name: str) -> str:
    cleaned = WIN_ILLEGAL_RE.sub("-", name).strip(" .")
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned[:80] if len(cleaned) > 80 else cleaned


def sanitize_text(text: str, rules: dict[str, Any]) -> tuple[str, list[str]]:
    """脱敏本机绝对路径，并拦截疑似明文密钥。"""
    for pat in rules.get("secretBlockPatterns", []):
        m = re.search(pat, text)
        if m:
            raise ValueError(f"命中疑似明文密钥/凭据模式 ({pat})，已阻断入库，请先人工脱敏！")

    notes: list[str] = []
    out = text
    for item in rules.get("pathSanitization", []):
        pat = item["pattern"]
        rep = item["replacement"]
        out, cnt = re.subn(pat, rep, out)
        if cnt:
            notes.append(f"脱敏 {cnt} 处 -> {rep}")
    return out, notes


def extract_entities(text: str, rules: dict[str, Any]) -> list[str]:
    found: list[str] = []
    low = text.lower()
    for ent in rules.get("entityDictionary", []):
        canonical = ent["name"]
        candidates = [canonical] + ent.get("aliases", [])
        for cand in candidates:
            if not cand:
                continue
            # 短词要求词边界避免误命中
            if len(cand) <= 4 and cand.isascii():
                if re.search(rf"(?<![A-Za-z0-9_]){re.escape(cand)}(?![A-Za-z0-9_])", text, re.IGNORECASE):
                    found.append(canonical)
                    break
            else:
                if cand.lower() in low:
                    found.append(canonical)
                    break
    return found


def infer_classification(source_path: Path, text: str, rules: dict[str, Any]) -> tuple[str, str, str]:
    haystack = f"{source_path.as_posix()} {text[:1500]}".lower()
    domain = next((d for d in rules.get("validDomains", []) if d != "系统"), "工程架构")
    subdir = ""
    for rule in rules.get("routingRules", []):
        if any(kw.lower() in haystack for kw in rule.get("match", [])):
            domain = rule["domain"]
            subdir = rule.get("defaultSubdir", "")
            break

    doc_type = "knowledge"
    title_hint = source_path.stem.lower()
    for t_name in ["reference", "pitfall", "troubleshoot"]:
        kws = rules.get("typeKeywords", {}).get(t_name, [])
        if any(kw.lower() in title_hint for kw in kws):
            doc_type = t_name
            break
    return domain, doc_type, subdir


def extract_summary(body: str, fallback_title: str) -> str:
    clean = CODE_FENCE_RE.sub("", body)
    for ln in clean.splitlines():
        s = ln.strip()
        if not s or s.startswith(("#", ">", "|", "-", "*", "<!--", "---")):
            continue
        s = re.sub(r"\s+", " ", s)
        return s[:90] + ("…" if len(s) > 90 else "")
    return f"{fallback_title} 沉淀文档。"


def scan_vault_docs(vault: Path, rules: dict[str, Any]) -> list[dict[str, Any]]:
    docs: list[dict[str, Any]] = []
    for folder in ("30-Knowledge", "40-Reference", "00-Meta"):
        base = vault / folder
        if not base.is_dir():
            continue
        for p in sorted(base.rglob("*.md")):
            if p.name in {"README.md", "深度体检报告.md"} or "00-场景枢纽" in p.parts or "Assets" in p.parts or "Bases" in p.parts:
                continue
            text = p.read_text(encoding="utf-8", errors="ignore")
            fm, body = split_frontmatter(text)
            if fm.get("type") not in {"knowledge", "troubleshoot", "pitfall", "reference"}:
                continue
            rel_no_ext = p.relative_to(vault).as_posix()[:-3]
            ents = fm.get("entities") if isinstance(fm.get("entities"), list) else []
            if not ents:
                ents = extract_entities(f"{p.stem}\n{body}", rules)
            tags = fm.get("tags") if isinstance(fm.get("tags"), list) else []
            docs.append({
                "path": p,
                "rel_no_ext": rel_no_ext,
                "title": p.stem,
                "fm": fm,
                "body": body,
                "entities": set(ents),
                "tags": set(tags),
                "project": fm.get("project", "") if isinstance(fm.get("project"), str) else "",
                "source_ref": fm.get("source_ref", "") if isinstance(fm.get("source_ref"), str) else "",
            })
    return docs


def score_related(
    target_rel: str,
    target_entities: set[str],
    target_tags: set[str],
    target_project: str,
    corpus: list[dict[str, Any]],
    rules: dict[str, Any],
) -> list[tuple[int, dict[str, Any], list[str]]]:
    cat_map = {e["name"]: e.get("category", "service_or_component") for e in rules.get("entityDictionary", [])}
    sc = rules.get("scoring", {})
    w_table = sc.get("table_or_error", 4)
    w_svc = sc.get("service_or_component", 3)
    w_proj = sc.get("same_project", 2)
    w_tag = sc.get("shared_tag", 2)
    min_score = sc.get("minScore", 4)
    max_rel = sc.get("maxRelated", 5)

    scored: list[tuple[int, dict[str, Any], list[str]]] = []
    for doc in corpus:
        if doc["rel_no_ext"] == target_rel:
            continue
        score = 0
        shared_ents = sorted(target_entities & doc["entities"])
        for e in shared_ents:
            score += w_table if cat_map.get(e) == "table_or_error" else w_svc
        if target_project and doc["project"] and target_project == doc["project"]:
            score += w_proj
        shared_tags = sorted((target_tags & doc["tags"]) - {"知识卡片", "会话卡片", "系统", "出海", "国内"})
        score += len(shared_tags) * w_tag
        if score >= min_score:
            reasons = shared_ents if shared_ents else ([f"同专题"] if (target_project and target_project == doc["project"]) else shared_tags)
            scored.append((score, doc, reasons))

    scored.sort(key=lambda x: (-x[0], x[1]["rel_no_ext"]))
    return scored[:max_rel]


def render_related_block(matches: list[tuple[int, dict[str, Any], list[str]]]) -> str:
    if not matches:
        return ""
    lines = [RELATED_START, "## 关联沉淀", ""]
    for _, doc, reasons in matches:
        reason_str = "、".join(f"`{r}`" for r in reasons[:3])
        lines.append(f"- [[{doc['rel_no_ext']}|{doc['title']}]] — 关联实体：{reason_str}")
    lines.append(RELATED_END)
    return "\n".join(lines)


def upsert_related_block(body: str, block: str) -> str:
    pattern = re.compile(rf"{re.escape(RELATED_START)}.*?{re.escape(RELATED_END)}", re.DOTALL)
    cleaned = pattern.sub("", body).rstrip()
    if not block:
        return cleaned + "\n"
    return cleaned + "\n\n" + block + "\n"


def normalize_source_ref(source_path: Path, rules: dict[str, Any]) -> str:
    s = source_path.resolve().as_posix()
    for item in rules.get("pathSanitization", []):
        s = re.sub(item["pattern"], item["replacement"], s)
    return s


def is_protected_source(source_path: Path, rules: dict[str, Any]) -> bool:
    parts = set(source_path.resolve().parts)
    for pref in rules.get("archiveProtectedPrefixes", []):
        if pref in parts:
            return True
    # 检查父目录是否为独立 git 仓
    for parent in source_path.resolve().parents:
        if parent.name in {"workspace", "projects", "work"}:
            break
        if (parent / ".git").exists():
            return True
    return False


def ingest_one(
    source_path: Path,
    vault: Path,
    rules: dict[str, Any],
    corpus: list[dict[str, Any]],
    args: argparse.Namespace,
    from_inbox: bool = False,
) -> Path | None:
    raw_text = source_path.read_text(encoding="utf-8", errors="ignore")
    sanitized_text, san_notes = sanitize_text(raw_text, rules)
    existing_fm, body = split_frontmatter(sanitized_text)

    inf_domain, inf_type, inf_subdir = infer_classification(source_path, sanitized_text, rules)
    domain = args.domain or (existing_fm.get("domain") if existing_fm.get("domain") in rules["validDomains"] else inf_domain)
    doc_type = args.type or (existing_fm.get("type") if existing_fm.get("type") in {"knowledge", "troubleshoot", "pitfall", "reference"} else inf_type)
    subdir = args.subdir if args.subdir is not None else inf_subdir
    title = sanitize_filename(args.title or existing_fm.get("title") or source_path.stem)

    source_ref = normalize_source_ref(source_path, rules)
    # 幂等防重检查
    existing_match = next((d for d in corpus if d["source_ref"] and d["source_ref"] == source_ref), None)
    if existing_match and not args.update:
        print(f"[SKIP] 同源文档已存在 (source_ref={source_ref}) -> {existing_match['rel_no_ext']}.md（如需覆盖请加 --update）")
        return None

    target_root = "40-Reference" if doc_type == "reference" else "30-Knowledge"
    dest_dir = vault / target_root / domain
    if subdir and target_root == "30-Knowledge":
        dest_dir = dest_dir / sanitize_filename(subdir)
    dest_path = existing_match["path"] if existing_match else (dest_dir / f"{title}.md")
    rel_dest = dest_path.relative_to(vault).as_posix()
    if len(rel_dest) > 150:
        raise ValueError(f"目标相对路径超过 150 字符 ({len(rel_dest)}): {rel_dest}")

    hub_path = rules["hubByDomain"].get(domain, f"30-Knowledge/00-场景枢纽/{domain}总览")
    project_link = ""
    if args.project:
        proj_clean = args.project[:-3] if args.project.endswith(".md") else args.project
        if not proj_clean.startswith("[["):
            proj_clean = f"[[20-Projects/{proj_clean}]]" if "/" not in proj_clean else f"[[{proj_clean}]]"
        project_link = proj_clean

    entities = extract_entities(f"{title}\n{body}", rules)
    tags = existing_fm.get("tags") if isinstance(existing_fm.get("tags"), list) else []
    if domain not in tags:
        tags = [domain] + [t for t in tags if t != domain]

    rel_no_ext = rel_dest[:-3]
    matches = score_related(rel_no_ext, set(entities), set(tags), project_link, corpus, rules)
    related_links = [f"[[{doc['rel_no_ext']}]]" for _, doc, _ in matches]

    fm: dict[str, Any] = {
        "type": doc_type,
        "status": "active",
        "domain": domain,
        "up": f"[[{hub_path}]]",
    }
    if project_link:
        fm["project"] = project_link
    if args.pinned:
        fm["pinned"] = True
        fm["anchor"] = args.anchor or title[:4]
    fm["entities"] = entities
    fm["related"] = related_links
    fm["tags"] = tags
    fm["source_ref"] = source_ref
    fm["summary"] = existing_fm.get("summary") or extract_summary(body, title)
    fm["updated"] = datetime.now().strftime("%Y-%m-%d")

    related_block = render_related_block(matches)
    final_body = upsert_related_block(body, related_block)
    final_content = dump_frontmatter(fm) + "\n\n" + final_body

    print(f"{'[DRY-RUN] ' if args.dry_run else '[INGEST] '}{source_path.name} -> {rel_dest}")
    print(f"  domain={domain}, type={doc_type}, entities={entities}, related={len(related_links)}, sanitize={san_notes or 'clean'}")

    if args.dry_run:
        return dest_path

    dest_path.parent.mkdir(parents=True, exist_ok=True)
    dest_path.write_text(final_content, encoding="utf-8")

    # 实时纳入 corpus 供后续同批文件互相织网
    corpus.append({
        "path": dest_path,
        "rel_no_ext": rel_no_ext,
        "title": dest_path.stem,
        "fm": fm,
        "body": final_body,
        "entities": set(entities),
        "tags": set(tags),
        "project": project_link,
        "source_ref": source_ref,
    })

    if from_inbox:
        source_path.unlink()
        print(f"  [INBOX] 已清理原收件箱草稿: {source_path.relative_to(vault)}")
    elif args.archive_source:
        if is_protected_source(source_path, rules):
            print(f"  [PROTECT] 源文件位于受保护工程/代码仓内，跳过移动: {source_path}")
        else:
            arch_dir = source_path.parent / "_archived"
            arch_dir.mkdir(exist_ok=True)
            shutil.move(str(source_path), str(arch_dir / source_path.name))
            print(f"  [ARCHIVE] 已将源草稿移入: {arch_dir / source_path.name}")

    return dest_path


def run_relink(vault: Path, rules: dict[str, Any], dry_run: bool = False) -> int:
    """全库重算高阈值横向双链，严格保留原文件 mtime 且不修改 YAML updated。"""
    corpus = scan_vault_docs(vault, rules)
    updated_count = 0
    for doc in corpus:
        p: Path = doc["path"]
        stat_before = os.stat(p)
        fm = dict(doc["fm"])
        ents = sorted(doc["entities"])
        fm["entities"] = ents
        matches = score_related(
            doc["rel_no_ext"],
            doc["entities"],
            doc["tags"],
            doc["project"],
            corpus,
            rules,
        )
        new_related = [f"[[{m_doc['rel_no_ext']}]]" for _, m_doc, _ in matches]
        fm["related"] = new_related
        # 严禁修改 updated
        new_body = upsert_related_block(doc["body"], render_related_block(matches))
        new_content = dump_frontmatter(fm) + "\n\n" + new_body
        old_content = p.read_text(encoding="utf-8", errors="ignore")
        if new_content != old_content:
            updated_count += 1
            print(f"{'[DRY-RUN] ' if dry_run else '[RELINK] '}{doc['rel_no_ext']}.md -> related={len(new_related)} (mtime preserved)")
            if not dry_run:
                p.write_text(new_content, encoding="utf-8")
                os.utime(p, (stat_before.st_atime, stat_before.st_mtime))
    print(f"Relink finished: scanned={len(corpus)}, updated={updated_count}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Obsidian Vault v3.2 标准导入与自动织网工具")
    parser.add_argument("--vault", required=True, help="Obsidian Vault 根目录")
    parser.add_argument("--input", help="单个 Markdown 文件或目录路径")
    parser.add_argument("--from-inbox", action="store_true", help="扫描并转正 10-Inbox/ 下的草稿")
    parser.add_argument("--relink", action="store_true", help="全库重算高阈值横向双链（保 mtime 且不改 updated）")
    parser.add_argument("--domain", help="强制指定 domain")
    parser.add_argument("--type", help="强制指定 type (knowledge/troubleshoot/pitfall/reference)")
    parser.add_argument("--subdir", default=None, help="强制指定子目录（传空串表示不建子目录）")
    parser.add_argument("--project", help="关联在推专题名或路径")
    parser.add_argument("--title", help="覆盖入库标题")
    parser.add_argument("--pinned", action="store_true", help="同时置顶到首页案头速查架")
    parser.add_argument("--anchor", help="置顶速查架 2~4 字短词")
    parser.add_argument("--update", action="store_true", help="同 source_ref 已存在时覆盖更新")
    parser.add_argument("--archive-source", action="store_true", help="导入后将非受保护源草稿移入同级 _archived/")
    parser.add_argument("--dry-run", action="store_true", help="仅预演不写盘")
    args = parser.parse_args()

    vault = Path(args.vault).resolve()
    rules = load_rules(vault)

    if args.relink:
        return run_relink(vault, rules, dry_run=args.dry_run)

    corpus = scan_vault_docs(vault, rules)
    targets: list[tuple[Path, bool]] = []
    if args.from_inbox:
        inbox = vault / "10-Inbox"
        if inbox.is_dir():
            for p in sorted(inbox.rglob("*.md")):
                if p.name != "README.md":
                    targets.append((p, True))
    elif args.input:
        inp = Path(args.input).resolve()
        if inp.is_file():
            targets.append((inp, False))
        elif inp.is_dir():
            for p in sorted(inp.rglob("*.md")):
                if p.name != "README.md" and "_archived" not in p.parts:
                    targets.append((p, False))
        else:
            raise SystemExit(f"输入路径不存在: {inp}")
    else:
        raise SystemExit("请指定 --input、--from-inbox 或 --relink")

    for src, is_inbox in targets:
        try:
            ingest_one(src, vault, rules, corpus, args, from_inbox=is_inbox)
        except Exception as exc:
            print(f"[ERROR] {src}: {exc}", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
