#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 4 ]; then
  echo "usage: $0 <workflow file> <output folder> <title> <name=job-browser>..." >&2
  exit 2
fi

workflow=$1
output=$2
title=$3
shift 3

work=flakemetry-input
past_runs=${PAST_RUNS:-14}

rm -rf "$work"
mkdir -p "$work/downloaded" "$work/history"

gh run download "$GITHUB_RUN_ID" --pattern 'test-results-*' --dir "$work/downloaded" ||
  echo "::warning::The test results of this run could not be downloaded."

patterns=()
args=()
for suite in "$@"; do
  name=${suite%%=*}
  key=${suite#*=}
  patterns+=(--pattern "flakemetry-$key")
  mkdir -p "$work/$key"
  if [ -d "$work/downloaded/test-results-$key" ]; then
    mv "$work/downloaded/test-results-$key" "$work/$key/test-results"
  fi
  args+=(--suite "$name=$work/$key/test-results/flakemetry/run.json")
done

gh run list --workflow "$workflow" --branch main --status completed --limit "$past_runs" \
  --json databaseId,event --jq '.[] | select(.event | startswith("pull_request") | not) | .databaseId' |
  xargs -P 8 -I{} gh run download {} "${patterns[@]}" --dir "$work/history/{}" ||
  echo "::warning::Some earlier runs could not be downloaded, so the history is shorter."

for suite in "$@"; do
  key=${suite#*=}
  if compgen -G "$work/history/*/flakemetry-$key" > /dev/null; then
    args+=(--history "${suite%%=*}=$work/history/*/flakemetry-$key")
  fi
done

npx --no -- flakemetry report --title "$title" --output "$output" "${args[@]}"
