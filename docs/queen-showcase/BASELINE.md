# Queen showcase baseline and dependency

Verified live GitHub main: `0ca1a2bc79246a08e567dfc92f28052b611a2c81`. PR #16 remains open and draft at exact candidate `2cd82798bd58f9c739fab025a3bc9b10a6e78f99`. Its [exact-commit CI](https://github.com/3dudes1life/3dudes1Quest_Game/actions/runs/39483086446) succeeded.

This branch is based on that exact Build 4.5 candidate and depends on PR #16. Neither PR is merged or deployed. Local rollback tag: `queen-beige-baseline-2cd8279`. Original source checkout and its five uncommitted storage-guard scripts are preserved; hashes and a separate external patch backup were recorded before changes. Approved artwork is reused unchanged.

Baseline validation before gameplay implementation: all 20 runtime unit tests and the complete existing browser suite pass, including the native three-world Survival campaign and offline/safe-update tests. Normal route screenshots/videos use a tracked-source snapshot of the exact candidate, isolated saves, real keyboard/CDP touch inputs, and read-only state observations. They do not teleport, adjust HP, grant invulnerability, set charge or force encounter completion. Physical hardware is not certified.

## Confirmed presentation problems

- In a genuine desktop Survival Queen fight, the full-charge Triangle control stretches from the header to the bottom gutter and covers the center of the arena. Opposing CSS top/bottom rules cause the stretch; screenshot `before/desktop-survival-telegraph.png`.
- Routine secret and taunt banners compete with the warning, and successful hits generate large generic pink clouds that obscure the Queen/player silhouettes. The warning has no stable dedicated priority over those notices.
- The primary attack has an existing 18-frame warning, but its animation can remain on the hurt/transform pose during repeated hits. Existing rain has readable travel time but no ground landing marker.
- The existing team button names missing contributors, but successful-hit status is only a small check mark, and the full team payoff is easy to miss without deliberate switching. The normal touch routes demonstrably earned all three contributions and activated the real full team meter.
- Some delayed Heartfield/cookie notifications do not mark themselves as routine, so they can overwrite the protected victory message. This started as a source-derived risk, rather than an asserted normal-route failure. An identical controlled native delayed-field/landing probe subsequently reproduced both baseline overwrites and verified their correction: `evidence/victory-overwrite.json`.

Changes will remain presentation-only apart from the proven stretched-button layout repair. Attack intervals, HP, damage, collisions, projectiles, saves, shield and contribution contracts remain owned by the existing game.
