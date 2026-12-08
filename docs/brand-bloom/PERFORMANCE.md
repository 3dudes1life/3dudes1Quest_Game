# Matched Toxic Bloom performance observations

Local Chromium 156.0.8078.4. 300 RAF intervals per profile and source; sequential runs with other test browsers closed. Native routes are separate. Controlled arena uses fixed random values, real update/draw and an invulnerable fixture player. No forced victory is used as natural-player evidence.

| Viewport | CPU update/draw p95 before → after | RAF p95 before → after | First draw before → after | Max transient effects before → after |
|---|---|---|---|---|
| 1280×800 | 2.2 → 2.2 ms | 16.8 → 16.7 ms | 9.1 → 9.2 ms | 50 → 50 |
| 844×390 | 2.0 → 2.1 ms | 16.8 → 16.7 ms | 9.4 → 9.2 ms | 50 → 50 |
| 740×240 | 2.0 → 2.1 ms | 16.8 → 16.7 ms | 9.2 → 10.8 ms | 50 → 50 |

A reverse-order repeat checks the first-use difference instead of hiding it: desktop CPU p95 2.0→2.0 ms, first draw 9.1→8.6 ms; compact CPU p95 1.9→2.0 ms, first draw 9.3→9.7 ms. The initial compact first draw rose 1.6 ms; repeat rose 0.4 ms. Added cues have a small CPU cost; these samples show no frame-pacing deterioration but do not prove a general speedup or statistically certify latency. All measured RAF p95 values were 16.7–16.8 ms, no >33 ms intervals or long tasks were observed in these short windows. Existing transient effects peaked at 50 in every run. No new particle queue or audio scheduler was added.

Post-window JS heap was approximately 9.5–9.8 MB in the primary run, with collection occurring during the window; it is GC-dependent, not a retained-heap/leak/GPU/thermal certification. Raw before/after heaps and contour cache counts are in the JSON files. No approved asset changed: 176/176 asset hashes match the baseline. Source/CSS transfer grows modestly; measured resource bytes include every page request and are not compressed release-bundle estimates.

Both [primary](performance.json) and [reverse-order repeat](performance-repeat.json) are retained. No phone frame-time or physical-device success is claimed.
