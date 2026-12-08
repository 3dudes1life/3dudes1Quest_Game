# Reproduce Queen validation

Use the external `queen-beige-showcase` worktree, never an internal temporary checkout. Verify the expected mounted writable SSD and physical destination first with the installed `physical-storage-guard.py check` command. The existing guarded npm/npx launchers are required for npm operations. Local dependencies and Playwright browsers used for this candidate are retained under this external worktree.

```sh
export TMPDIR="$PWD/.artifacts/tmp"
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.artifacts/browsers"
node --test tests/runtime.test.cjs
node tests/queen-showcase.cjs
node tests/browser.cjs
node tests/audit-playthroughs.cjs all
SURVIVAL=1 node tests/audit-playthroughs.cjs all
node tests/cross-platform.cjs
QUEEN_PHASE=ci node scripts/queen-normal-route.cjs
```

The last command writes fresh native-input recordings/screenshots to `test-results/queen-showcase/normal`, preserving the curated before/after package. It must pass all six cases and require real full-team activation in each Survival route. Source fingerprints identify the six runtime/presentation files actually used.

Cross-platform CI installs Chromium/Firefox/WebKit and runs strictly with no skipped engine. Local `ALLOW_ENGINE_BLOCKED=1` is only a diagnostic option: the results must explicitly report launch-blocked engines, never count them as passing.

The benchmark uses the retained external tracked-source snapshot of `2cd82798bd58f9c739fab025a3bc9b10a6e78f99`:

```sh
QUEEN_BASELINE="$PWD/.artifacts/baseline" node scripts/measure-queen-showcase.cjs
```

Run this sequentially without other test browsers. It writes `evidence/performance.json`, so retain the delivered report first if collecting another sample. It is a protected presentation workload, not normal-route evidence or hardware certification.

Serve the worktree through a local static server and open `docs/queen-showcase/review.html` for paired screenshots and video clips. SSD-local video files are intentionally excluded from Git. Fresh CI video files are downloadable from the `queen-normal-route-evidence` artifact. All earlier local captures remain in `.artifacts/raw-captures`.
