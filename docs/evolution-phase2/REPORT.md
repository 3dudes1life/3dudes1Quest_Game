# Phase 2 — 1992 Visual Evolution & Official Rebrand

**3Dudes1Life: The Quest** · **3Dudes1Life Creative**

Three Dudes. Five Worlds. One Adventure.

Recommendation: **GO for owner review; NO-GO for merge/deployment until explicit approval and physical-phone acceptance.** Draft PR #21 targets the approved Phase1 branch. The draft chain #16 → #17 → #18 → #19 → #20 remains intact. No draft has been merged or deployed by this work.

Starting baseline: `913298cfb774b25b11efe871b89f0d45b0f90879` (PR #20).
Runtime/title source checkpoint: `e419b6f986ddba3c96083a2af1e23910b7b1bedd`. The final evidence commit and exact-head CI results are recorded on [PR #21](https://github.com/3dudes1life/3dudes1Quest_Game/pull/21) and in the final chat handoff; this report does not self-reference its own Git commit.

## Changes and modified implementation files

| Area | Files / resulting behavior |
| --- | --- |
| Identity and menus | `index.html`, `tahoe.html`, `alaska.html`, `manifest.webmanifest`, `js/pwa241.js`, `js/core/quest-release.js`, `js/core/quest-story.js`, `README.md`: exact public title, developer, metadata, share/install/accessibility copy. Original SVG lettering in `icons/quest-wordmark.svg`; approved crew portraits restored in title selection. |
| SoCal | `js/app109.js`: bounded district-specific ground/platform palettes, façade depth/trim and Pride details; existing Hillcrest sign, Downtown signage, City Hall, sky/artwork and Queen showcase retained. Title readiness also waits for the SVG; photo filename uses the new title. |
| Tahoe | `js/tahoe253.js`: natural banks/roots extend through the whole route; timber/rock shelves; existing Bloom landing warnings preserved. Restrained pixel lake ripples follow the existing Bloom-complete state. Forest infestation/restoration logic is unchanged. |
| Alaska | `js/core/quest-adventure.js`: pale safe-ice rims/facets, stepped cracks only on existing dangerous spans/ice patches, snow and steel industrial surfaces. Existing aurora gets separated thinner ribbons and reduced-motion freezing. Opening tip moves into its side rail; live hazard messages stay intact. |
| Shared presentation | `js/core/quest-materials.js`, `js/core/quest-viewport.js`, `css/evolution1992.css`, `js/core/quest-survival.js`: fixed palette caches, culling, compact information rows, numerical per-character HP plus accessible full text, larger playfield and adjustable gutter controls. Survival only gains presentation attributes, not schema/rule changes. |
| Cache / tests | `service-worker.js` precaches the new CSS/SVG. Cache revision is `visual-evolution-phase2-1`; release remains 3.4.1. `tests/phase2-{presentation,layout}.cjs`, browser/cross-platform imports, SVG MIME fixes in test servers and two normal-route scripts, artifact workflow path. |
| Evidence tooling | `scripts/{phase2-harness,capture-phase2,profile-phase2,build-phase2-review,verify-phase2}.cjs`, `scripts/report-phase2.py`, `docs/evolution-phase2/`. No new dependency. |

The existing branding assertion intentionally follows the approved new developer name. The Alaska dense-layout assertion replaces obsolete fixed margins with actual essential-HUD separation,16:9 world geometry, minimum enlarged dimensions and viewport bounds; its normal-height contract is retained. Other required assertions/jobs remain enabled.

See [BRANDING.md](BRANDING.md) for the active-versus-historical naming inventory. Technical storage keys, repository/domain and approved embedded raster lettering remain unchanged.

## Playfield measurements

Measured screenshot canvas CSS dimensions. No change to 1280×720 logical rendering, physics, camera, collision geometry or artwork aspect ratio. All three worlds share the same dimensions below.

| Viewport | Mode | Phase1 CSS world | Phase2 CSS world |
| --- | --- | --- | --- |
| 1280 × 800 | Legacy | 1173.3 × 660 | 1173.3 × 660 |
| 1280 × 800 | Survival | 1109.3 × 624 | 1109.3 × 624 |
| 932 × 430 | Legacy | 583.1 × 328 | 583.1 × 328 |
| 932 × 430 | Survival | 519.1 × 292 | 519.1 × 292 |
| 844 × 390 | Legacy | 512 × 288 | 512 × 288 |
| 844 × 390 | Survival | 448 × 252 | 448 × 252 |
| 740 × 280 | Legacy | 288 × 162 | 394.7 × 222 |
| 740 × 280 | Survival | 224 × 126 | 355.5 × 200 |
| 740 × 240 | Legacy | 216.9 × 122 | 323.5 × 182 |
| 740 × 240 | Survival | 152.9 × 86 | 284.4 × 160 |

At 740×240, Legacy gains about 49% in linear size (2.23× area); Survival gains 86% (3.46× area). Dense mode is limited to touch landscape with usable width≥680px and height≤300px. Smaller usable widths retain the established layout. 44px minimum targets, hand/size/inset/lift/reset preferences, essential objectives, warnings, charge and HP remain covered by regression tests.

The geometry suite also guards fixed shells against focus-induced scrolling. Actual menu/dialog content retains its own scroller. Movement groups now consistently opt into their existing left-side preference class; charged Triangle positioning accounts for movement lift.

## Matched static draw CPU and frame pacing

Sequential local Chromium, fixed seeded camera/state; 180 draws per scene and 179 RAF intervals. These draw samples exclude simulation. Numbers are observations on this Mac, not hardware certification or a general speedup claim.

| World / width (height) | CPU p95 before / after, ms | RAF p95 before / after, ms | Intervals >33ms before / after |
| --- | --- | --- | --- |
| socal / 1280 (800) | 0.60 / 0.50 | 16.80 / 16.80 | 0 / 0 |
| tahoe / 1280 (800) | 0.30 / 1.10 | 16.70 / 16.80 | 0 / 0 |
| alaska / 1280 (800) | 0.20 / 1.00 | 16.80 / 16.80 | 0 / 0 |
| socal / 844 (390) | 1.30 / 1.20 | 16.80 / 16.80 | 0 / 0 |
| tahoe / 844 (390) | 1.50 / 1.60 | 16.80 / 16.80 | 0 / 0 |
| alaska / 844 (390) | 1.20 / 1.40 | 16.80 / 16.80 | 0 / 0 |
| socal / 740 (240) | 1.60 / 2.10 | 16.70 / 16.70 | 0 / 0 |
| tahoe / 740 (240) | 1.50 / 1.70 | 16.70 / 16.70 | 0 / 0 |
| alaska / 740 (240) | 1.30 / 1.40 | 16.80 / 16.80 | 0 / 0 |

### First use, transfer and memory

- before: worst observed first whole slice **20.30ms** (alaska/pipeline, 844×390); instrumented material calls within that slice **0.00ms**. Fresh-module cold tile creation/draw maximum across three repeats **0.20ms**; largest 30-draw warm mean **0.01ms**. Timers have finite resolution.
- after: worst observed first whole slice **19.80ms** (socal/la, 740×240); instrumented material calls within that slice **0.60ms**. Fresh-module cold tile creation/draw maximum across three repeats **0.20ms**; largest 30-draw warm mean **0.01ms**. Timers have finite resolution.

The historical 24.5ms first-slice observation is not evidence of 24.5ms tile creation. Current whole-slice and isolated-helper measurements separate those costs: remaining time includes the existing scene/image/browser drawing path. These samples do not isolate GPU upload or prove a particular image decoder is responsible. Transient cold work remains; no fake warm-up, asset-quality reduction or speedup claim was introduced.

Cache keys are limited to 14 fixed 64×32 tiles: at most 114,688 RGBA pixel bytes, excluding browser/GPU pattern bookkeeping. Context patterns are weakly held. The raw files record used tile counts, heap observations and transferSize/encoded/decoded totals at every captured scene. Zero transfer for browser-cached entries is not zero asset size. Approved artwork/audio bytes match; changes in transfer come from code/presentation metadata, not degraded assets. Heap is GC-dependent and is not a retained-memory leak proof.

Fresh 1280×800 context asset transfer (encoded body bytes; no compression/quality changes):

| World | Before bytes / requests | After bytes / requests |
| --- | --- | --- |
| socal | 11,856,975 / 50 | 11,876,771 / 51 |
| tahoe | 11,993,046 / 44 | 12,006,544 / 45 |
| alaska | 12,073,851 / 48 | 12,091,711 / 50 |

- before observed static-profile JS heap range: 7.72–37.13 MiB. Short-run samples without forced GC or retained-object analysis.
- after observed static-profile JS heap range: 7.58–30.74 MiB. Short-run samples without forced GC or retained-object analysis.

## Busy encounters

The established demanding-encounter probe runs sequential baseline/candidate conditions at 1280×800,844×390 and740×240. It uses controlled existing prerequisites and actual native T activation after a full-charge fixture. Includes real boss updates, projectiles, particles and team effects. It is not a natural-victory or long-duration thermal test.

| Boss / viewport | RAF p95 before / after, ms | Maximum before / after, ms | >33ms before / after |
| --- | --- | --- | --- |
| queen / 1280×800 | 16.80 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| court / 1280×800 | 16.70 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| bloom / 1280×800 | 16.80 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| pine-queen / 1280×800 | 16.70 / 16.70 | 16.80 / 16.80 | 0 / 0 |
| pipeline / 1280×800 | 16.70 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| frost-queen / 1280×800 | 16.70 / 16.70 | 16.80 / 16.80 | 0 / 0 |
| queen / 844×390 | 16.80 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| court / 844×390 | 16.80 / 16.70 | 16.80 / 16.80 | 0 / 0 |
| bloom / 844×390 | 16.70 / 16.70 | 16.80 / 16.80 | 0 / 0 |
| pine-queen / 844×390 | 16.80 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| pipeline / 844×390 | 16.80 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| frost-queen / 844×390 | 16.70 / 16.70 | 16.80 / 16.80 | 0 / 0 |
| queen / 740×240 | 16.70 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| court / 740×240 | 16.70 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| bloom / 740×240 | 16.70 / 16.70 | 16.80 / 16.80 | 0 / 0 |
| pine-queen / 740×240 | 16.80 / 16.80 | 16.80 / 33.40 | 0 / 1 |
| pipeline / 740×240 | 16.70 / 16.80 | 16.80 / 16.80 | 0 / 0 |
| frost-queen / 740×240 | 16.80 / 16.80 | 16.80 / 16.80 | 0 / 0 |

Raw evidence: [captures and first-slice/transfer data](captures.json), [static draw profiles](performance.json), [cold material probes](cold-materials.json), [busy encounter profiles](busy-performance.json). A dedicated performance release should be justified by reproducible target-device bottlenecks; this work does not automatically start another build.

## Regression and compatibility evidence

- Unit suite: 23/23, no skipped tests. [Output](local-unit.txt).
- Full local browser suite passed: native controls, saves/migration/quota, audio signals, offline installed adventures, safe-update pause/save approval, three-world rendering,42 boss configurations including 18 sole-survivor fights, all powers and compact six-boss layouts. [Output](local-browser.txt). The suite began before the final layout/title-only adjustments; final exact-head CI rechecks the complete candidate.
- Continuous native-keyboard Survival campaign: one run/roster through SoCal→Tahoe→Alaska; real contributions and team activation, exact state handoffs. [Evidence](continuous-survival.json).
- Three-world Legacy and Survival audits passed. [Legacy](local-legacy-world-audits.txt) · [Survival](local-survival-world-audits.txt).
- Local Chromium and WebKit cross-platform run passed 18 world/profile cases plus focused branding/layout/Queen/input/Bloom checks. Local Firefox launch is BLOCKED by its host sandbox/framebuffer launch failure; it was not reported as a pass. CI keeps Chromium/WebKit/Firefox strict, without ALLOW_ENGINE_BLOCKED. [Results](local-cross-platform.json).
- Cinematic regression: natural 55s/seven scenes, two complete desktop/touch recordings, exact approved face-pixel checks and negative control, pause/rotation/replay/offline. [Composition](story-composition.json).
- CI first run found a test synchronization race: WebKit raised the valid orientation-pause dialog after the fixture checked visibility. The fixture now waits for the layout manager to report the requested viewport, lets orientation events settle and explicitly resumes before menu interactions. Required geometry and native rotation assertions are retained. Final exact-head CI must pass all four jobs: gameplay, cross-platform, queen-normal-route, bloom-normal-route.

Asset preservation: **176/176 approved hashes match**; all original assets/audio, shared core contracts, story timing/drawing/music and five owner-modified canonical guard scripts are unchanged. Manifest ID/start URL/scope/icons/shortcuts/share target match. [Integrity](integrity.json).

## Reproduce and review

Open [review.html](review.html) locally. JSON is embedded, so it works without fetch/CORS or a persistent server. Default images retain actual screenshot size; fit-to-panel is optional. Search by region/world/boss/mode/viewport. The page includes a physical-device checklist.

Use the installed pinned Node/Playwright environment, guarded external TMPDIR, existing CHROME_PATH and NODE_PATH. Set P2_BASELINE to the clean approved Phase1 worktree. Reproduce with:

```sh
node --test tests/runtime.test.cjs
node tests/browser.cjs
node tests/audit-playthroughs.cjs all
SURVIVAL=1 node tests/audit-playthroughs.cjs all
node tests/cross-platform.cjs # strict; all three engines required
node scripts/verify-phase2.cjs
P2_PERF=1 P2_BOSSES=1 node scripts/capture-phase2.cjs
node scripts/profile-phase2.cjs
node scripts/build-phase2-review.cjs
python3 -B scripts/report-phase2.py
```

## Remaining limitations and owner gate

No iPhone/Android physical-device verification, GPU-memory measurement or sustained phone thermal/battery certification occurred. Validate notches, live Safari/Chrome toolbar changes, installed-PWA display-name updates, repeated rotation, multitouch and the smallest text/Queen contribution labels on actual phones. Portrait and narrow safe-area fallback remain intentionally conservative. Whole-scene first-use spikes remain observable. Existing approved raster lettering/share artwork is preserved, rather than silently regenerated.

Do not merge or deploy this PR or its dependency stack without explicit owner approval. Do not start Hawaii, Costa Rica or another build automatically.
