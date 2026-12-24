# AGENT-INSTALL.md — AI Agent Deterministic Installation & Onboarding Protocol

> Written specifically for AI coding agents (Codex, Claude Code, Gemini Desktop, Antigravity, Cursor, etc.) executing installation and initial document onboarding on behalf of a user.

## Pre-Flight Checks

1. Confirm the user's target Obsidian Vault path (`<VAULT_PATH>`). If the user did not specify one, ask once before writing files.
2. Confirm whether the user wants custom domains (1 to 3 comma-separated names, e.g. `Backend,Frontend,AI`) or the default `工程架构,产品与项目,AI与效能`.
3. Confirm whether the user has an existing folder of historical Markdown notes they want to organize on first setup (`<LEGACY_DOCS_DIR>`, optional).
4. Verify Python 3.9+ is available (`python3 --version`). Node.js is **not** required because `plugin/main.js` is pre-built and verified.

## Phase 1: Dry-Run Preview

Run the installer in `--dry-run` mode first to confirm zero unexpected overwrites:

```bash
python3 scripts/install.py \
  --vault "<VAULT_PATH>" \
  --user-name "<USER_NAME>" \
  --domains "<D1,D2,D3>" \
  --with-samples \
  --configure-obsidian \
  --dry-run
```

## Phase 2: Execute Idempotent Installation

Execute the actual installation (add `--install-agent-rules <codex|claude|gemini|all>` if the user wants global AI rules & the `agent-memory` skill installed automatically):

```bash
python3 scripts/install.py \
  --vault "<VAULT_PATH>" \
  --user-name "<USER_NAME>" \
  --domains "<D1,D2,D3>" \
  --with-samples \
  --configure-obsidian \
  --install-agent-rules "<none|codex|claude|gemini|all>"
```

## Phase 3: Optional First-Time Legacy Document Onboarding (首次存量文档批量梳理)

If the user has existing Markdown notes in `<LEGACY_DOCS_DIR>` (or unorganized files in `10-Inbox/`):

1. **Customize entity dictionary first**: Inspect `<LEGACY_DOCS_DIR>` filenames/headings and add the user's key services, tools, and project names into `<VAULT_PATH>/00-Meta/ingest-rules.json` (`entityDictionary` & `routingRules`).
2. **Dry-run batch ingest**:
   ```bash
   python3 scripts/vault-ingest.py \
     --vault "<VAULT_PATH>" \
     --input "<LEGACY_DOCS_DIR>" \
     --dry-run
   ```
   Present the planned domain, type, target path, and entity matches to the user for confirmation.
3. **Execute ingest & bidirectional relink**:
   ```bash
   python3 scripts/vault-ingest.py \
     --vault "<VAULT_PATH>" \
     --input "<LEGACY_DOCS_DIR>"
   python3 scripts/vault-ingest.py \
     --vault "<VAULT_PATH>" \
     --relink
   ```
   (To promote drafts already inside `10-Inbox/`, use `--from-inbox` instead of `--input`.)

## Phase 4: Mandatory Verification Gate

Run `scripts/vault-health-check.py --vault "<VAULT_PATH>" --strict-bases --report "<VAULT_PATH>/00-Meta/深度体检报告.md"`. Installation/onboarding is **ONLY** considered complete when:

1. Command exits with code `0`.
2. `Frontmatter` pass rate is `100.0%` (`issues=0`).
3. `Broken wikilinks: 0` and `Superseded chains: issues=0`.
4. `Workbench config issues: 0` and `Windows issues: chars=0, case=0, long=0`.
5. `<VAULT_PATH>/.obsidian/plugins/workbench-home/{manifest.json,main.js,styles.css}` all exist and `"workbench-home"` is present in `<VAULT_PATH>/.obsidian/community-plugins.json`.

## Phase 5: Post-Install Handoff to User

Instruct the user to:
1. Open `<VAULT_PATH>` in Obsidian (v1.12.0+ with core **Bases** plugin enabled).
2. Enable Community Plugins if prompted, or press `Cmd/Ctrl + P` -> **Reload app without saving**.
3. Open **AI Knowledge Workbench** from the left ribbon or command palette.
4. Optionally run the 1-minute fresh-session retrieval test in `00-Meta/Agent协作与检索验收手册.md`.

## Safety Boundaries for Installing Agents

- NEVER delete or overwrite existing user Markdown notes in `<VAULT_PATH>`.
- NEVER write plaintext API keys, tokens, or passwords into any Vault note.
- Always preserve existing entries in `.obsidian/community-plugins.json`, `.obsidian/app.json`, and global agent rule files (`AGENTS.md` / `CLAUDE.md` / `GEMINI.md`).
