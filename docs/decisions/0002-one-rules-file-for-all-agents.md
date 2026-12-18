# 0002 — One rules file for all agents

Date: 2026-12-18 · Status: accepted

## Context

Several AI agents work on this repo: Claude Code, OpenAI Codex, Google Antigravity and
maybe Jules. Each tool looks for its own instruction file. Copies of the rules in several
files would drift apart.

## Decision

- `AGENTS.md` is the only place with rules. Codex, Antigravity and Jules read it natively.
- Tool-specific files only point to it: `CLAUDE.md` (`@AGENTS.md`) and
  `.agents/rules/project.md` for Antigravity (its default rules folder; harmless if
  Antigravity already loads `AGENTS.md`).
- No `GEMINI.md`: some guides say Antigravity gives it priority over `AGENTS.md`, which
  would invite a second rule set.
- Each tool uses its own branch prefix; parallel-work rules are in AGENTS.md §9.
- `.gitattributes` forces LF and `.editorconfig` sets basic formatting, so tools on
  different operating systems do not rewrite whole files.

## Consequences

- Adding a new tool means adding a row to the table in AGENTS.md §9 and, only if the tool
  cannot read `AGENTS.md`, a one-line pointer file.
- Agents can ignore their rules file; reviewers still check PRs against AGENTS.md.
