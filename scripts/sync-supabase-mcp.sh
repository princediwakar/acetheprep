#!/usr/bin/env bash
# Path: scripts/sync-supabase-mcp.sh
#
# Generates project-scoped, gitignored MCP configurations for Claude Code / Cursor (.mcp.json)
# and Antigravity (.agents/plugins/supabase-project/mcp_config.json) using
# SUPABASE_EXPECTED_PROJECT_REF and SUPABASE_ACCESS_TOKEN from .env.supabase.local.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_LOCAL="$ROOT_DIR/.env.supabase.local"
ENV_EXAMPLE="$ROOT_DIR/.env.supabase.example"

read_kv() {
  local file="$1" key="$2" line=""
  [[ -f "$file" ]] || return 0
  line="$(grep -E "^${key}=" "$file" | tail -n 1 || true)"
  [[ -n "$line" ]] || return 0
  local val="${line#*=}"
  val="${val%\"}"
  val="${val#\"}"
  val="${val%\'}"
  val="${val#\'}"
  printf '%s' "$val"
}

PROJECT_REF="$(read_kv "$ENV_LOCAL" SUPABASE_EXPECTED_PROJECT_REF)"
[[ -n "$PROJECT_REF" ]] || PROJECT_REF="$(read_kv "$ENV_EXAMPLE" SUPABASE_EXPECTED_PROJECT_REF)"
TOKEN="$(read_kv "$ENV_LOCAL" SUPABASE_ACCESS_TOKEN)"

if [[ -z "$PROJECT_REF" ]]; then
  echo "Missing SUPABASE_EXPECTED_PROJECT_REF in $ENV_LOCAL or $ENV_EXAMPLE" >&2
  exit 1
fi

PLUGIN_DIR="$ROOT_DIR/.agents/plugins/supabase-project"
mkdir -p "$PLUGIN_DIR"

PROJECT_REF="$PROJECT_REF" TOKEN="$TOKEN" ROOT_DIR="$ROOT_DIR" PLUGIN_DIR="$PLUGIN_DIR" python3 - <<'PY'
import json
import os
from pathlib import Path

ref = os.environ["PROJECT_REF"]
token = os.environ.get("TOKEN", "").strip()
root = Path(os.environ["ROOT_DIR"])
plugin_dir = Path(os.environ["PLUGIN_DIR"])
mcp_url = f"https://mcp.supabase.com/mcp?project_ref={ref}"

claude_entry = {
    "type": "http",
    "url": mcp_url,
}
agy_entry = {
    "serverUrl": mcp_url,
}

if token:
    headers = {"Authorization": f"Bearer {token}"}
    claude_entry["headers"] = headers
    agy_entry["headers"] = headers

mcp_json_path = root / ".mcp.json"
existing_claude = {}
if mcp_json_path.exists():
    try:
        existing_claude = json.loads(mcp_json_path.read_text())
    except Exception:
        existing_claude = {}
existing_claude.setdefault("mcpServers", {})
existing_claude["mcpServers"]["supabase"] = claude_entry
mcp_json_path.write_text(json.dumps(existing_claude, indent=2) + "\n")
os.chmod(mcp_json_path, 0o600)

plugin_json_path = plugin_dir / "plugin.json"
plugin_json_path.write_text(
    json.dumps(
        {
            "name": "supabase-project",
            "description": f"Project-scoped Supabase MCP server ({ref})",
            "version": "1.0.0",
        },
        indent=2,
    )
    + "\n"
)

agy_mcp_path = plugin_dir / "mcp_config.json"
agy_mcp_path.write_text(json.dumps({"mcpServers": {"supabase": agy_entry}}, indent=2) + "\n")
os.chmod(agy_mcp_path, 0o600)
PY

if [[ -n "$TOKEN" ]]; then
  echo "Synced project-scoped Supabase MCP ($PROJECT_REF) with Bearer PAT into .mcp.json and .agents/plugins/supabase-project/mcp_config.json."
else
  echo "Synced project-scoped Supabase MCP ($PROJECT_REF) WITHOUT Bearer PAT (OAuth fallback)."
  echo "Add SUPABASE_ACCESS_TOKEN=sbp_... to $ENV_LOCAL and re-run to isolate MCP auth from OAuth."
fi
