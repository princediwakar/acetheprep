#!/usr/bin/env bash
# Path: scripts/supabase.sh
#
# Project-isolated Supabase CLI wrapper for gibbi-ai (AceThePrep).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_LOCAL="$ROOT_DIR/.env.supabase.local"
ENV_EXAMPLE="$ROOT_DIR/.env.supabase.example"
CLI_RUNNER=(supabase)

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

EXPECTED_REF="${SUPABASE_EXPECTED_PROJECT_REF:-$(read_kv "$ENV_LOCAL" SUPABASE_EXPECTED_PROJECT_REF)}"
[[ -n "$EXPECTED_REF" ]] || EXPECTED_REF="$(read_kv "$ENV_EXAMPLE" SUPABASE_EXPECTED_PROJECT_REF)"

ALLOWED_REFS="${SUPABASE_ALLOWED_PROJECT_REFS:-$(read_kv "$ENV_LOCAL" SUPABASE_ALLOWED_PROJECT_REFS)}"
[[ -n "$ALLOWED_REFS" ]] || ALLOWED_REFS="$(read_kv "$ENV_EXAMPLE" SUPABASE_ALLOWED_PROJECT_REFS)"
[[ -n "$ALLOWED_REFS" ]] || ALLOWED_REFS="$EXPECTED_REF"

EXPECTED_ORG="${SUPABASE_EXPECTED_ORG_ID:-$(read_kv "$ENV_LOCAL" SUPABASE_EXPECTED_ORG_ID)}"
[[ -n "$EXPECTED_ORG" ]] || EXPECTED_ORG="$(read_kv "$ENV_EXAMPLE" SUPABASE_EXPECTED_ORG_ID)"

TOKEN="${SUPABASE_ACCESS_TOKEN:-$(read_kv "$ENV_LOCAL" SUPABASE_ACCESS_TOKEN)}"

is_allowed_ref() {
  local target="$1"
  local IFS=','
  for ref in $ALLOWED_REFS; do
    if [[ "$target" == "$ref" ]]; then
      return 0
    fi
  done
  return 1
}

if [[ $# -eq 0 ]]; then
  exec "${CLI_RUNNER[@]}" --help
fi

cmd="${1:-}"
sub="${2:-}"

case "$cmd" in
  login|logout)
    echo "REFUSING: 'supabase $cmd' mutates the shared global Keychain slot." >&2
    echo "Set a project-scoped PAT in $ENV_LOCAL (SUPABASE_ACCESS_TOKEN=sbp_...) instead." >&2
    exit 1
    ;;
esac

is_local_only=false
has_remote_flag=false
has_local_flag=false
for arg in "$@"; do
  case "$arg" in
    --linked|--db-url|--db-url=*|--project-ref|--project-ref=*|--project-id|--project-id=*)
      has_remote_flag=true
      ;;
    --local)
      has_local_flag=true
      ;;
  esac
done

case "$cmd" in
  -h|--help|-v|--version|help|completion|init|start|stop|status|stack|test)
    is_local_only=true
    ;;
  config)
    case "$sub" in
      validate|convert) is_local_only=true ;;
    esac
    ;;
  migration)
    case "$sub" in
      new) is_local_only=true ;;
      list) [[ "$has_local_flag" == true && "$has_remote_flag" == false ]] && is_local_only=true ;;
    esac
    ;;
  db)
    case "$sub" in
      start) is_local_only=true ;;
      reset|diff|lint) [[ "$has_remote_flag" == false ]] && is_local_only=true ;;
      dump|pull|push) [[ "$has_local_flag" == true && "$has_remote_flag" == false ]] && is_local_only=true ;;
    esac
    ;;
  functions)
    case "$sub" in
      serve|new) is_local_only=true ;;
    esac
    ;;
  seed)
    [[ "$has_remote_flag" == false ]] && is_local_only=true
    ;;
esac

if [[ "$is_local_only" == true ]]; then
  unset SUPABASE_ACCESS_TOKEN
  cd "$ROOT_DIR"
  exec "${CLI_RUNNER[@]}" "$@"
fi

if [[ -z "$TOKEN" ]]; then
  echo "REFUSING: SUPABASE_ACCESS_TOKEN is not set in $ENV_LOCAL." >&2
  echo "Create a scoped Personal Access Token at https://supabase.com/dashboard/account/tokens" >&2
  echo "  Org: ${EXPECTED_ORG:-<org>}  Allowed project(s): ${ALLOWED_REFS:-<ref>}" >&2
  exit 1
fi

if [[ "$TOKEN" != sbp_* ]]; then
  echo "REFUSING: SUPABASE_ACCESS_TOKEN in $ENV_LOCAL must start with 'sbp_'." >&2
  exit 1
fi

linked_ref_file="$ROOT_DIR/supabase/.temp/project-ref"
if [[ -f "$linked_ref_file" ]]; then
  linked_ref="$(tr -d '[:space:]' < "$linked_ref_file")"
  if [[ -n "$linked_ref" ]] && ! is_allowed_ref "$linked_ref"; then
    echo "REFUSING: $linked_ref_file is linked to '$linked_ref', expected one of [$ALLOWED_REFS]." >&2
    exit 1
  fi
fi

expect_ref_val=false
expect_db_val=false
for arg in "$@"; do
  if [[ "$expect_ref_val" == true ]]; then
    if ! is_allowed_ref "$arg"; then
      echo "REFUSING: target project '$arg' is not in allowed refs [$ALLOWED_REFS]." >&2
      exit 1
    fi
    expect_ref_val=false
    continue
  fi
  if [[ "$expect_db_val" == true ]]; then
    if [[ "$arg" =~ db\.([a-z0-9]+)\.supabase\.co ]] && ! is_allowed_ref "${BASH_REMATCH[1]}"; then
      echo "REFUSING: --db-url targets '${BASH_REMATCH[1]}', not in allowed refs [$ALLOWED_REFS]." >&2
      exit 1
    fi
    if [[ "$arg" =~ postgres\.([a-z0-9]+) ]] && ! is_allowed_ref "${BASH_REMATCH[1]}"; then
      echo "REFUSING: --db-url pooler targets '${BASH_REMATCH[1]}', not in allowed refs [$ALLOWED_REFS]." >&2
      exit 1
    fi
    expect_db_val=false
    continue
  fi
  case "$arg" in
    --project-ref|--project-id) expect_ref_val=true ;;
    --project-ref=*|--project-id=*)
      val="${arg#*=}"
      if ! is_allowed_ref "$val"; then
        echo "REFUSING: target project '$val' is not in allowed refs [$ALLOWED_REFS]." >&2
        exit 1
      fi
      ;;
    --db-url) expect_db_val=true ;;
    --db-url=*)
      val="${arg#*=}"
      if [[ "$val" =~ db\.([a-z0-9]+)\.supabase\.co ]] && ! is_allowed_ref "${BASH_REMATCH[1]}"; then
        echo "REFUSING: --db-url targets '${BASH_REMATCH[1]}', not in allowed refs [$ALLOWED_REFS]." >&2
        exit 1
      fi
      if [[ "$val" =~ postgres\.([a-z0-9]+) ]] && ! is_allowed_ref "${BASH_REMATCH[1]}"; then
        echo "REFUSING: --db-url pooler targets '${BASH_REMATCH[1]}', not in allowed refs [$ALLOWED_REFS]." >&2
        exit 1
      fi
      ;;
  esac
done

export SUPABASE_ACCESS_TOKEN="$TOKEN"
cd "$ROOT_DIR"
exec "${CLI_RUNNER[@]}" "$@"
