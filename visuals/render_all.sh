#!/usr/bin/env bash
# Render every clip in jobs.txt (3 in parallel). Each line: <demo> [record.mjs flags]
cd "$(dirname "$0")"
run() { line="$1"; name=$(echo "$line" | grep -o -- '--out [^ ]*' | sed 's#.*/##; s#\.mp4##');
  eval "set -- $(printf '%s' "$line" | sed "s/--q \([^ ]*\)/--q '\1'/")"; node record.mjs "$@" > "logs/$name.log" 2>&1 && echo "ok $name" || echo "FAIL $name"; }
export -f run
grep -v '^\s*$' "${1:-jobs.txt}" | xargs -d '\n' -P 3 -I{} bash -c 'run "$@"' _ {}
