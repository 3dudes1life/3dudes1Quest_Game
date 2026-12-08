# Material slice performance observations

Sequential same-browser before/after, 300 RAF draws per world/viewport, exact PR19 baseline. Values are milliseconds; each cell is before / after. Static renderer fixtures do not measure simulation, gameplay input latency, phone thermals, GPU residency or sustained memory. Other local regression browsers were running during this observation; differences must not be interpreted as a statistically isolated speedup or regression.

| World | Width | Median draw CPU | P95 draw CPU | First slice draw |
|---|---:|---:|---:|---:|
| socal | 1280 | 0.80 / 0.90 | 1.10 / 1.50 | 1.00 / 2.40 |
| socal | 844 | 0.80 / 0.80 | 1.20 / 1.00 | 21.80 / 16.70 |
| socal | 740 | 0.70 / 1.00 | 0.90 / 1.20 | 17.10 / 16.90 |
| tahoe | 1280 | 0.30 / 0.20 | 1.00 / 0.80 | 15.30 / 19.70 |
| tahoe | 844 | 0.30 / 0.50 | 0.50 / 0.80 | 10.20 / 11.40 |
| tahoe | 740 | 0.40 / 0.40 | 0.60 / 0.60 | 16.50 / 11.50 |

All measured RAF medians were about16.7ms; no observed frame exceeded33ms in these fixtures. Largest observed candidate draw P95 was1.5ms. First-slice costs include tile creation and whole-scene/browser first-use work, not only new materials. A20ms first-use observation is not a claim of hitch-free startup. Retained `performance.json` contains raw statistics.

Runtime transfer delta:5,552 raw bytes / about1,941 theoretical gzip bytes across active HTML/JS/worker files. No new raster asset or dependency; cache at most5 small64x32 RGBA tiles (40,960 pixel bytes) plus per-context pattern handles in a WeakMap. No per-frame readback, new animation or unbounded effect pool. Browser/OS cache and GPU overhead are not bounded by that pixel count.

Physical iPhone Safari / Android Chrome performance: NOT TESTED. Owner should check actual phone readability, startup and scrolling before approving release.
