# 3Dudes1Life: The Quest — 4.0.0 production release

Owner approved desktop gameplay, Phase 2 visual evolution, official identity and deployment after all technical gates pass. Physical iPhone, Android and installed-PWA acceptance is explicitly deferred and remains PENDING. It is not certified by browser emulation. Retain the existing approved icons and share artwork for this release.

Starting point: consolidated PR #22 at `8af6ba1625f0dd0c6687c34c173f2f610ab9eda6`, including approved PRs #16–21. A separate external worktree preserves the qualification worktree, its running preview, local preview repairs, historical branches and all owner work.

The authoritative `js/core/quest-release.js` now declares version `4.0.0` and cache revision `production-400-1`. `VERSION.txt`, `package.json` and the three active HTML titles, fallback badges and asset-version query strings match. The service worker imports that authoritative metadata, producing cache `3dudes1quest-4.0.0-production-400-1`; its save-first, explicit update behavior is unchanged. Existing caches, domain, PWA identity, storage keys, save schemas, all artwork, soundtrack, story and gameplay remain unchanged.

Release tests assert the 4.0.0 imported-cache behavior and six actual-production upgrades to the new version/cache. CI adds a strict source-integrity check against the exact qualified source; it permits only the specified metadata and release-test/CI transformations. All 176 approved artwork hashes must match. Existing four CI jobs and all strict Chromium/WebKit/Firefox checks remain required.

## Required technical gates

- Strict source/asset/identity verification: `node scripts/verify-release400.cjs`.
- All runtime units and preview security tests.
- Six production `0ca1a2b` worker/save/cache upgrade cases, including failed-save blocking, retry, Legacy/Survival independence, existing checkpoints/collectibles/partial bosses, same roster/permanent knockout and all-world offline play.
- Full browser suite, Legacy and Survival three-world audits, all four CI jobs on the exact release candidate SHA.
- Verify the local rollback tag `rollback/production-before-consolidated-20261208-0ca1a2b`, self-contained bundle and source archive against their recorded hashes; independent recovery Git integrity must pass.
- Recheck main remains `0ca1a2bc79246a08e567dfc92f28052b611a2c81` before merge. Merge only consolidated PR #22 through a normal merge preserving history. Do not merge the historical stack or force-push.
- Verify GitHub Pages' exact deployed commit, all three live HTML titles/badges, release metadata/cache, saves, safe updates and offline recovery. Match shipped assets against the merge tree and capture production screenshots.

Final candidate SHA, CI run, merge/deployment evidence and completed results are recorded in PR #22 and the external release handoff without a self-referential metadata commit. Stop on a genuine failure; no gate may be bypassed.

## Rollback

The independently verified external bundle/archive and tag retain production `0ca1a2b`. If a rollback becomes necessary, stop and report the failure; use a separately reviewed normal revert if authorized. Never reset/force-push main or clear player saves/caches destructively.

## Pending owner-operated physical acceptance

Use the [existing device checklist](../release-qualification/PHYSICAL-ACCEPTANCE.md) on production: iPhone Safari, available Android Chrome, installed PWA, landscape rotation/toolbars, simultaneous movement/jump/power, all-world gameplay and boss readability, save/reload, offline recovery, audio interruption and 15–30-minute performance/heat. Record actual device, OS/browser, date and evidence. Desktop owner acceptance is PASS; phone and installed-PWA results remain PENDING.

No Hawaii, Costa Rica, graphics changes, difficulty changes or additional features are included. YasReady Core and all unrelated projects are outside this work.

The initial local upgrade run failed a fixed 120-ms movement assertion at the preserved Tahoe checkpoint inside Toxic Bloom combat: the failure capture shows normal damage/knockback (HP 3/4), not a metadata or input change. The native movement probe now runs only after all save/health comparisons, with a brief test-only collision-immunity window and a bounded 3-second wait for actual rightward movement. It still fails if controls do not move the character. Gameplay code, boss behavior and all saved-state assertions are unchanged. The original failure log/screenshot are retained externally.
