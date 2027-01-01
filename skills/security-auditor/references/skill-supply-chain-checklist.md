# Third-Party `SKILL.md` & MCP Supply-Chain Checklist

Run this checklist **before** installing any external skill folder or MCP server:

1. **Read Every File First:** Inspect `SKILL.md`, every file in `scripts/`, `references/`, and `assets/` — never blind-copy minified or obfuscated code.
2. **Frontmatter & Scope Audit:** Verify `allowed-tools` is minimal (no broad `Bash(*)` / write-all access for a read-only audit skill).
3. **Outbound Network Check:** Reject scripts that `curl | sh`, download remote executables, or POST environment variables (`process.env`, `~/.ssh`, tokens) anywhere.
4. **Prompt Injection Hygiene:** Check for hidden HTML comments, white-on-white Unicode, or instructions telling the agent to bypass user confirmation, disable safety checks, or leak system prompts.
5. **Pin & Sandbox:** Keep scripts local and auditable; test new skills in a throwaway directory or read-only workspace first.
6. **Code-Enforced Guardrails:** Confirm destructive operations, spend caps, and auth boundaries are enforced in application/runtime code — not just prose in `SKILL.md`.
