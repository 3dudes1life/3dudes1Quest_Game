# Queen of Beige showcase — owner review candidate

Based on Build 4.5 candidate `2cd82798bd58f9c739fab025a3bc9b10a6e78f99`, with main verified at `0ca1a2bc79246a08e567dfc92f28052b611a2c81`. **Depends on unmerged draft PR #16.** This candidate must not silently ship either branch. Rollback reference: `queen-beige-baseline-2cd8279`. No merge or deployment is authorized.

Open [the visual review](review.html). Baseline observations are in [BASELINE.md](BASELINE.md). All work, isolated browser profiles, installed test browsers, recordings and reports reside on the verified external SSD.

## What changed

The existing Queen has a stable warning in the reserved objective bar: warning → windup → attack → recovery, with a short dodge instruction. Approved Queen artwork identifies the introduction. Prepare/attack poses take precedence over repeated hurt poses, and the first two hit-flash ticks remain visible. Falling fines retain their original travel/collision behavior and now have pixel landing markers. Routine achievements, pet notices and animated taunts yield during the encounter.

Successful powers have separate cyan/purple soundwave, pink heart and cookie/rainbow feedback. Ordinary bursts are capped at eight particles per event only while the Queen presentation is active; the bounded signature renderer holds at most 12 short effects. Queen shake is capped visually; reduced motion removes Queen shake/full-screen combat pulses and uses static effect positions. No approved artwork is regenerated or edited.

Existing portraits/hearts now show NEED HIT, HIT ✓ or OUT (NO HIT for an unrequired contribution in solo/duo tiers). The team button retains its real percentage, tier and activation rules, with a short payoff confined to its existing HUD space. Solo Surge, Double Trouble, full Throuple Power, shields and damage remain unchanged. Contributions still carry according to the existing Survival system; this build does not reset them on arena entry or reward switching.

The charged Triangle button now has a fixed 44px height and sits in the available gutter, including handed controls and safe-area geometry. A delayed Heartfield burst or cookie landing cannot overwrite protected Queen victory feedback. The coast restoration and independent Queen midpoint remain followed by the Court finale; defeating the Queen alone does not rescue Zoey or complete SoCal.

Eight original short cues use the existing audio engine, scheduler, mute settings and voice budgets. Attack warnings retain higher priority than hit cues. The PWA cache includes the new presentation files, with an internal cache revision and the existing pause/save/approve update flow. Public release version stays 3.4.1.

## Scope and source safety

- Active entrypoint: `index.html` → `js/app109.js`; new presentation module/CSS are loaded only by SoCal.
- Shared Survival code sends optional presentation notifications. Tahoe/Alaska have no Queen presenter and retain their existing behavior.
- No boss HP, damage, attack intervals, projectile timing, collision geometry, shield rules, save schema or approved assets change.
- The other five encounters, the 55-second Origin Story 2.0, three-world progression and desktop/touch controls remain covered by the full regression suite.
- The original checkout's five owner-modified storage scripts are retained and checked against pre-work hashes. The feature uses its own external branch/worktree.

## Evidence and testing method

**Normal input:** fresh isolated saves, home-to-Queen-to-Court route, real keyboard or trusted CDP touch contacts/UI taps. The independent origin-seen presentation preference is set; progression saves are fresh. No teleport, invulnerability, charge grants or forced completion flags. Desktop 1280×800, mobile 844×390 and compact 740×240, each in Legacy and Survival. Each Survival case must earn a genuine full-team activation. Videos and screenshots are recorded; CI uploads normal-route evidence separately.

**Controlled tests:** clearly labeled protected arena, presentation, timing and HP-threshold fixtures. These verify exact 18-frame warning / 85, 58 and 42-frame subsequent attack intervals, the original 1/3/2 primary shot counts, separate roster/portrait/contribution bounds, the charged Triangle's height/gutter, distinct cue selection, all tier labels, bounded effects, muted/reduced-motion behavior, delayed native Heartfield/cookie victory protection, saved Queen completion and continued Court availability. Existing tests independently cover real projectiles for every survivor configuration, death/retry, pause/reload, rotation, saves and offline/safe updates.

Screenshots are matched by viewport and route segment, not deterministic random-seed pixel comparisons. Character-segment captures are taken at an observed HP drop while that character is selected; delayed powers can overlap. Actual power attribution is checked by projectile/contribution regressions rather than inferred solely from the selected portrait.

Some early local harness attempts were discarded: the test driver needed to release its own CDP contacts before separate UI taps, and to return to Daniel for the later high card. These were controller corrections, not game-state workarounds. Invalid captures are retained separately outside the review package.

## Validation status

| Check | Result |
|---|---|
| Baseline runtime | 20/20 passed before implementation |
| Baseline complete browser suite | Passed before implementation |
| Candidate runtime | 20/20 passed |
| Complete browser suite | Passed, including 42 boss/survivor configurations, continuous same-roster Survival campaign, native 55s story recordings, offline and safe updates |
| Separate Legacy three-world audits | All three passed |
| Separate Survival three-world audits | All three passed |
| Focused Queen regression | Passed locally in Chromium; integrated in browser and cross-platform suites |
| Final normal-input candidate | All six cases passed against the frozen source fingerprint; all three Survival cases genuinely activated the team |
| Normal-input baseline | All six mode/viewport cases passed; three genuine team activations |
| Local cross-platform | Nine Chromium world/profile cases passed; local Firefox and WebKit launches timed out and are explicitly BLOCKED |
| Exact candidate CI | See the draft PR checks; Linux runs Chromium, Firefox and WebKit without allowing engine skips |

Raw logs are in [evidence](evidence/). Final normal-route and performance results accompany the visual review.

## Measured rendering observations

Sequential Chromium samples, 300 RAF intervals each, with the same protected Queen setup:

| Viewport | RAF p95 before → after | Update/draw CPU p95 before → after | First Will-hit/draw CPU before → after |
|---|---|---|---|
| 1280×800 | 14.9 → 14.8 ms | 0.9 → 1.1 ms | 6.0 → 5.9 ms |
| 740×240 | 14.7 → 14.7 ms | 2.6 → 2.6 ms | 7.8 → 10.7 ms |

This sample shows similar warm pacing and a small desktop CPU increase. The compact first-use probe increases by 2.9 ms and stays below one 60 Hz frame in this sample; it is not a latency guarantee. Baseline maximum RAF intervals of 320.2/53.4 ms versus candidate 15.3/26.8 ms are single observations, not evidence of a general startup improvement. No general speedup or device performance certification is claimed. [Raw measurement](evidence/performance.json).


## Limits and release recommendation

No physical iPhone, Android, Safari or sustained thermal certification is claimed. Playwright WebKit is not branded Safari. Before release, verify Safari/Chrome landscape, notch/toolbars, simultaneous controls, audio/mute, rotation resume and offline updates on actual phones. At 740×240 the preserved 1280×720 world is necessarily small; the existing Build 4.5 viewport geometry is retained while warnings, health and controls remain in reserved space.

The rendering measurement is a short sequential unthrottled local sample, including first-use damage/draw CPU probes. It cannot establish device latency, GPU memory, long-term leakage or thermal performance. A focused renderer bound is enforced; this is not a broad performance release.

**GO for owner review only after exact candidate CI succeeds. NO-GO for merge/deploy until the owner explicitly approves this candidate and resolves its PR #16 dependency.**
