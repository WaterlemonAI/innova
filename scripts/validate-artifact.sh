#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ "${SITES_ENV_READY:-}" != "1" ]]; then
  exec "${script_dir}/sites-env.sh" -- "$0" "$@"
fi

worker="${SITES_PROJECT_ROOT}/dist/server/index.js"
hosting="${SITES_PROJECT_ROOT}/dist/.openai/hosting.json"

[[ -f "${worker}" ]] || {
  echo "Missing Sites Worker entry: dist/server/index.js" >&2
  exit 66
}
[[ -f "${hosting}" ]] || {
  echo "Missing packaged Sites manifest: dist/.openai/hosting.json" >&2
  exit 66
}

node --input-type=module - "${worker}" "${hosting}" <<'NODE'
import { readFile } from "node:fs/promises";

const [workerPath, hostingPath] = process.argv.slice(2);
JSON.parse(await readFile(hostingPath, "utf8"));
const workerSource = await readFile(workerPath, "utf8");
// D1/R2 bundles legitimately retain `cloudflare:` imports. Plain Node cannot
// execute that protocol, so validate the emitted Worker contract statically.
if (!/export\s*\{[^}]*\w+\s+as\s+default[^}]*\}/s.test(workerSource) &&
    !/export\s+default\s+/s.test(workerSource)) {
  throw new Error("dist/server/index.js must expose an ESM default Worker export");
}
NODE

echo "Validated Sites artifact: ESM Worker export and hosting manifest are present."
