# One-hour web polish — completed tap recovery

One primary fix, based directly on reviewed Queen candidate `60a11b40cdc0270c59776da71e919ef0229a95b3`. PR #17 remains stacked on unmerged Build 4.5 PR #16 (`2cd82798bd58f9c739fab025a3bc9b10a6e78f99`). Remote main remains `0ca1a2bc79246a08e567dfc92f28052b611a2c81`. No resets, merges or deployments. Rollback tag: `hour-polish-baseline-60a11b4`.

## What was wrong

The shared input queue tracked pending actions without remembering whether a press had already ended normally. A completed jump or power tap could be erased by a later cancelled press of that action before the next simulation tick. This also affected reused pointer IDs and keyboard taps followed by touch cancellation.

The new regression assertions fail on the untouched baseline for this precise reason; the existing 20 unit tests still pass there. A quick normal keyboard route on the pinned baseline completed the Queen and continued to the Court before application changes.

## What changed / what players notice

`createInput` now distinguishes completed edges from unfinished presses. Cancelling the latter does not erase the former. Consuming an action clears both records, so it fires only once. Blur, pagehide, orientation and other existing full-release paths clear everything, preventing stale actions on resume. Other held fingers and aliases retain their original behavior.

Rapid jump/power taps are less likely to disappear when a later touch is cancelled or a thumb is repositioned. Ordinary cancelled presses still do nothing. No movement physics, hitboxes, damage, boss timings, saves, soundtrack, approved art, 55-second story or progression changed. The internal PWA cache revision changes to `input-queue-polish-1`; public version remains 3.4.1 and the existing safe-update flow stays intact.

No second feature was started. No startup/performance gain is claimed.

## Evidence and validation

[Before/after comparison](review.html) · [Exact captured positions](tap-comparison.json) · [Baseline pin](BASELINE.json).

- **23 unit tests pass:** 20 existing plus three targeted queue/cancellation/interrupt regressions. The two bug assertions fail on the baseline as expected.
- **Six baseline and six candidate world/mode cases pass:** SoCal, Tahoe and Alaska in Legacy/Survival; real overlapping CDP touches, character switching while moving, landscape/portrait rotation, 740×240 controls, explicit pause/resume, audio scheduler suspension and checkpoint/save reload.
- **Ordinary-input proof is separate from fixtures.** The matrix performs native movement/jump/power/switch and UI actions. Single-frame queue timing uses controlled events. Its blur/background test is a controlled lifecycle event, not physical phone background verification. Cross-engine audio resume is required only when a running scheduler was confirmed before interruption; otherwise the result explicitly records audio as NOT VERIFIED and still checks the no-duplicate-scheduler bound. No unavailable audio capability is counted as a successful resume.
- The paired image/video uses trusted native touches: completed jump tap, then a cancelled follow-up. The simulation is deliberately stopped only to keep both gestures within one unconsumed frame, then resumed normally. No positions or progression are forced. Baseline stays grounded; candidate executes the valid jump. This is controlled timing evidence, not normal-route certification.
- The full existing browser suite, Queen showcase, Throuple Power, all boss/survivor combinations, continuous world handoffs, offline and safe-update tests remain enabled. Check the draft PR for exact-commit CI and final broad-suite results; focused results above were verified before committing.

The independent origin-seen presentation preference is set in isolated test profiles. No player progression is seeded for native control checks. World-specific reload behavior is preserved: tests compare the confirmed save’s character, score and Survival roster/charge/contributions without inventing new checkpoint semantics.

## Physical phones: NOT TESTED

No physical iPhone or Android was accessible in this session. Headless browser engines do not certify Safari or Android Chrome.

**Two-minute phone check on an approved preview:**

1. **0:00–0:30:** In landscape, start/resume SoCal. Hold movement, tap jump and power with overlapping fingers, then switch character while moving. Confirm movement continues and controls are reachable.
2. **0:30–1:00:** Make quick jump/power taps while adjusting another finger on the same control. Confirm completed taps respond without double firing. Ordinary cancelled touches should not create extra actions.
3. **1:00–1:30:** Rotate portrait and back. Confirm gameplay/audio pause, inputs release, and play resumes only after Continue. Test movement/jump/power again.
4. **1:30–2:00:** Background briefly and return. Confirm explicit resume and one soundtrack. Pause/save, reload and continue; verify the last confirmed checkpoint/progression and roster remain intact.

This is a smoke check, not full three-world/device certification.

## Preview, rollback and next choice

Open `docs/one-hour-polish/review.html` in a browser for local before/after images and short recordings; it needs no server. Videos remain on the SSD and are excluded from Git. To play the candidate, serve this external worktree locally and open `index.html`; use the existing SSD guard before creating persistent output. The prior reviewed checkout remains untouched.

Next single improvement: clearer Toxic Bloom warning/recovery guidance in Tahoe using existing artwork and attack timing, after physical-phone validation of this input repair. It is not implemented in this pass.

**Owner review only. No merge, deployment, new worlds or app integration.**
