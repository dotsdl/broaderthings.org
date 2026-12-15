#!/usr/bin/env bash
# Vendors Mermaid's ESM build into static/vendor/mermaid-<version>/.
# Usage: scripts/vendor-mermaid.sh 12.4.1
# Fetches the npm tarball, checks it against the registry's sha512, and copies only the
# minified entry point and its chunks (no source maps). Update the version in
# assets/js/diagrams.js and delete the old directory afterwards.
set -euo pipefail
v="${1:?usage: $0 <version>}"
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
meta="$(curl -fsS "https://registry.npmjs.org/mermaid/$v")"
url="$(printf '%s' "$meta" | python3 -I -c 'import json,sys; print(json.load(sys.stdin)["dist"]["tarball"])')"
want="$(printf '%s' "$meta" | python3 -I -c 'import json,sys; print(json.load(sys.stdin)["dist"]["integrity"])')"
curl -fsSo "$tmp/m.tgz" "$url"
got="sha512-$(openssl dgst -sha512 -binary "$tmp/m.tgz" | base64 -w0)"
[ "$got" = "$want" ] || { echo "checksum mismatch for mermaid $v" >&2; exit 1; }
tar -xzf "$tmp/m.tgz" -C "$tmp"
out="$root/static/vendor/mermaid-$v"
rm -rf "$out"; mkdir -p "$out/chunks/mermaid.esm.min"
cp "$tmp/package/dist/mermaid.esm.min.mjs" "$out/"
cp "$tmp/package/dist/chunks/mermaid.esm.min/"*.mjs "$out/chunks/mermaid.esm.min/"
cp "$tmp/package/LICENSE" "$tmp/package/THIRD_PARTY_NOTICES" "$out/"
printf 'mermaid %s\n%s\n%s\n' "$v" "$url" "$want" > "$out/SOURCE"
echo "vendored mermaid $v into ${out#$root/}"
