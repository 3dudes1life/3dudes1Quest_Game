# 1992 Visual Evolution — Phase 1 owner review

[Matched before/after review](review.html) · [Art specification](STYLE.md) · [Baseline and dependencies](BASELINE.md) · [Alaska proposal](ALASKA-PROPOSAL.md) · [Performance](PERFORMANCE.md).

## Implemented slice

- **Downtown LA:** two existing floating ledges gain staggered rooftop tiles, a bright landing rim and dark underside. The walking plane gains a stepped stone curb, slate courses, drain slots and sparse static muted reflections. Existing skyline buildings gain subtle cornices, window sills and mullions at their original coordinates. The sunset, skyline packs, City Hall, DOWNTOWN LA / PRIDE LIVES HERE and CITY OF ANGELS remain intact. No billboard brand was added.
- **Limited Tahoe prototype:** after Downtown visual inspection and Chromium/WebKit focused checks, reuse the helper on the three Bloom platforms at x2800/3060/3320. Preserve wood versus stone identities and the existing bright warning outlines. One x2700–3400 bank receives sediment lines, embedded pebbles, small stepped roots and moss, clipped to the original ground polygon's vertices. The first candidate looked too much like city masonry and was revised before handoff. Existing pine assets/layer order, lake contamination/restoration and forest infestation/restoration are unchanged. No spread across the rest of Tahoe.
- **Alaska:** inspected the actual renderer and route data; proposal only. No source/art changes.

The shared material helper uses bounded small tile caches, context-local patterns and rectangle fills. No new raster asset, rendering dependency, full-frame readback, blur, glow, animation timer or particle system. The worker precaches the helper and uses a new cache revision through the existing safe-update flow. Release version remains3.4.1; this draft does not promote a release.

## Preservation and evidence

All176 approved assets match PR19 SHA-256 values in `asset-integrity.json`. `source-integrity.json` verifies all non-render SoCal methods, constructors/geometry and save definitions byte-identical; Tahoe source outside `draw` is byte-identical; Alaska unchanged. Physics, enemy/boss timings, hitboxes, damage, camera state, platform locations, checkpoints, story, audio and saves are untouched.

Matched screenshots are supplied at1280×800,844×390 and740×240 for both slices. They retain enemies and share camera, player and draw time. They are protected presentation fixtures, not natural route proof. The new focused browser tests place a player at a valid Downtown stage with the Queen midpoint already complete, then use native keyboard movement, jumping, character switching, all three powers, landing and save/reload. Chromium additionally uses real overlapping CDP touch contacts; WebKit's focused simultaneous-contact check uses synthetic PointerEvents. Existing cross-platform/continuous suites provide separate broader gameplay evidence. CI uploads actual gameplay screenshots in `test-results/visual-evolution-1992`.

An initial test fixture incorrectly placed a new adventure beyond the undefeated Queen gate; the game correctly sent it back. The fixture was corrected; no production progression logic changed. The first CI run also exposed a transient-projectile sampling race: the new native-input test now observes actual emissions from the existing power method, rather than requiring a projectile to survive until a later sample. The unchanged production method still performs all work; no input, target or projectile is fabricated. No failed assertion was weakened.

## Verification and limits

Runtime unit tests:23/23 passed. The initial and expanded full Chromium browser suites passed, including world routes, continuous same-roster Survival, saves, offline/safe updates, six bosses, powers and cinematic regressions. The final expanded suite, Legacy/Survival audits and exact-head CI are recorded in the draft PR and SSD-local final handoff; do not infer their completion from this pre-CI document. The focused Downtown checks passed at all three sizes in Chromium and WebKit. New tests also verify material painting stays inside a collision rectangle, context state restores and repeated Tahoe rendering does not mutate warning timing, encounter records or forest state.

Local Firefox launch was BLOCKED by the installed macOS engine's sandbox/framebuffer failure. This is distinct from a passing browser test. Required GitHub Linux Chromium/Firefox/WebKit checks must pass on the exact draft head; no CI engine is skipped. Physical iPhone Safari and Android Chrome: **NOT TESTED**.

At740×240 the existing logical scene is only about216×122 CSS pixels. Enemies retain their outlined silhouettes, but fine material details and scenery text are inherently tiny. This phase preserves the requested layout/camera; owner review at actual size and physical-phone checks remain necessary. No new visual obstruction was seen in the matched desktop/mobile captures. The limited Tahoe terrain texture is intentionally restrained to avoid competing with cores and warnings.

See `PERFORMANCE.md` for measured first-slice and steady draw costs, transfer delta and measurement caveats. Local observations are not physical-device or sustained thermal certification.

## Reproduce

Use the existing installed Playwright runtime and guarded external TMPDIR; no dependency installation is necessary locally. Verify the physical SSD first. Run `node --test tests/runtime.test.cjs`, `node tests/browser.cjs`, `node tests/audit-playthroughs.cjs all`, `SURVIVAL=1 node tests/audit-playthroughs.cjs all`, and `node tests/cross-platform.cjs`. The focused material test runs in the broad and cross-engine suites. A local unsupported engine may be reported with `ALLOW_ENGINE_BLOCKED=1`; this opt-in is never used by CI.

For comparisons, set `EVOLUTION_BASELINE` to the retained clean external PR19 checkout and run `node scripts/capture-visual-evolution.cjs`; add `EVOLUTION_PERF=1` for300-RAF draw observations. It verifies the exact baseline HEAD and clean tracked state before capture. Browser profiles/temp/output stay external. Compare screenshots at actual size, not only enlarged crops.

## Owner gate

Review the Downtown materials, limited Tahoe bank/ledges, all three actual-size viewports and Alaska proposal. Decide whether these are the desired1992 direction before expanding materials. Approving this prototype does not approve merging the dependent draft stack. **No merge or deployment is authorized or performed.**
