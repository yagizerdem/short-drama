#!/usr/bin/env bash
# Build every workspace package with turbo, or only the ones named.
#
# Usage:
#   scripts/build.sh               # build all apps and packages
#   scripts/build.sh api studio    # build only @short-drama/api and @short-drama/studio
#   scripts/build.sh api --force   # arguments starting with "-" go to turbo as is

set -euo pipefail

SCOPE="@short-drama"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

args=()
for arg in "$@"; do
  case "$arg" in
    -*) args+=("$arg") ;;
    *) args+=("--filter=$SCOPE/${arg#"$SCOPE"/}") ;;
  esac
done

exec pnpm turbo run build "${args[@]}"
