#!/usr/bin/env bash
# Write .env.local from .env.example.
# Placeholder values are replaced only in .env.local (never commit that file):
#   KEY=generate:base64:32   -> openssl rand -base64 32
#   KEY=generate:hex:32      -> openssl rand -hex 32
#   KEY=generate:uuid        -> random UUID
# Re-running keeps existing non-placeholder values unless --force is passed.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
EXAMPLE="${ROOT}/.env.example"
TARGET="${ROOT}/.env.local"
FORCE=0

if [[ "${1:-}" == "--force" ]]; then
  FORCE=1
elif [[ -n "${1:-}" ]]; then
  echo "usage: npm run setup:env -- [--force]" >&2
  exit 1
fi

if [[ ! -f "$EXAMPLE" ]]; then
  echo "error: ${EXAMPLE} not found" >&2
  exit 1
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "error: openssl is required to generate secrets" >&2
  exit 1
fi

declare -A EXISTING=()

if [[ -f "$TARGET" && "$FORCE" -eq 0 ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    [[ "$line" =~ ^[[:space:]]*# ]] && continue
    [[ "$line" =~ ^[[:space:]]*$ ]] && continue
    if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
      key="${BASH_REMATCH[1]}"
      val="${BASH_REMATCH[2]}"
      if [[ "$val" != generate:* && -n "$val" ]]; then
        EXISTING["$key"]="$val"
      fi
    fi
  done < "$TARGET"
fi

generate_value() {
  local spec="$1"
  local n
  case "$spec" in
    generate:base64:*)
      n="${spec#generate:base64:}"
      if ! [[ "$n" =~ ^[0-9]+$ ]] || [[ "$n" -lt 1 ]]; then
        echo "error: invalid base64 length in ${spec}" >&2
        exit 1
      fi
      openssl rand -base64 "$n" | tr -d '\n'
      ;;
    generate:hex:*)
      n="${spec#generate:hex:}"
      if ! [[ "$n" =~ ^[0-9]+$ ]] || [[ "$n" -lt 1 ]]; then
        echo "error: invalid hex length in ${spec}" >&2
        exit 1
      fi
      openssl rand -hex "$n" | tr -d '\n'
      ;;
    generate:uuid)
      if [[ -r /proc/sys/kernel/random/uuid ]]; then
        tr -d '\n' < /proc/sys/kernel/random/uuid
      else
        python3 -c 'import uuid; print(uuid.uuid4(), end="")'
      fi
      ;;
    *)
      echo "error: unknown generator '${spec}'. Use generate:base64:N, generate:hex:N, or generate:uuid." >&2
      exit 1
      ;;
  esac
}

tmp="$(mktemp)"
generated=0
kept=0

while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%$'\r'}"
  if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(generate:.+)$ ]]; then
    key="${BASH_REMATCH[1]}"
    spec="${BASH_REMATCH[2]}"
    if [[ -n "${EXISTING[$key]+x}" ]]; then
      printf '%s=%s\n' "$key" "${EXISTING[$key]}" >> "$tmp"
      kept=$((kept + 1))
      echo "kept existing ${key}"
    else
      value="$(generate_value "$spec")"
      printf '%s=%s\n' "$key" "$value" >> "$tmp"
      generated=$((generated + 1))
      echo "generated ${key} (${spec})"
    fi
  else
    printf '%s\n' "$line" >> "$tmp"
  fi
done < "$EXAMPLE"

mv "$tmp" "$TARGET"
chmod 600 "$TARGET"

echo "Wrote ${TARGET} (${generated} generated, ${kept} kept)."
