#!/usr/bin/env bash
# Vor jedem Deploy: API-Tests und Oberflächen-Tests müssen grün sein, sonst wird nicht deployt.
set -euo pipefail
cd "$(dirname "$0")/../api"
echo "Tests …"
if ! npm test --silent > /tmp/schompf-test.log 2>&1; then
  grep -E "^✖|AssertionError|Error" /tmp/schompf-test.log | head -20 >&2
  echo "Tests fehlgeschlagen – kein Deploy. Ganzes Protokoll: /tmp/schompf-test.log" >&2
  exit 1
fi
grep -E "^ℹ pass" /tmp/schompf-test.log

cd ../app
echo "Oberflächen-Tests …"
if ! npm run test:e2e --silent -- --reporter=dot > /tmp/schompf-e2e.log 2>&1; then
  grep -E "✘|Error|[0-9]+\) " /tmp/schompf-e2e.log | head -20 >&2
  echo "Oberflächen-Tests fehlgeschlagen – kein Deploy. Protokoll: /tmp/schompf-e2e.log, Bilder: app/test-results/" >&2
  exit 1
fi
grep -E "passed" /tmp/schompf-e2e.log
