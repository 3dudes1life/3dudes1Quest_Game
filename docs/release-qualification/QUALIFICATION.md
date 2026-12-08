# Consolidated release qualification — 3Dudes1Life: The Quest

## Candidate and dependency chain

Owner-approved source is PR #21 at `871dfcd91d52793ff29fd08246201921aaa51a2a`. The isolated branch `codex/consolidated-release-qualification` starts with its exact tree and contains the approved heads of PRs #16–#21 as ancestors. One consolidated draft PR targets `main`; historical PRs and branches stay open and intact. No stacked PR was independently merged, squashed, closed or force-pushed.

| PR | Approved improvement | Verification |
| --- | --- | --- |
|16 | Cross-platform controls / refresh / safe gutters | Ancestor `2cd82798bd58f9c739fab025a3bc9b10a6e78f99`; existing Build45, refresh and cross-platform suites retained |
|17 | Queen of Beige showcase | Ancestor `60a11b40cdc0270c59776da71e919ef0229a95b3`; showcase module, warnings and tests retained |
|18 | Completed-tap/input reliability | Ancestor `c422f957a3bc2a617e1ab1c2721d6c755d6eee1c`; input-queue regression retained |
|19 | Brand ownership / Toxic Bloom | Ancestor `cb079662251bd655face82f51f6ad7962e8bf740`; brand/Bloom timing, cores, warnings and contribution tests retained |
|20 |1992 materials Phase1 | Ancestor `913298cfb774b25b11efe871b89f0d45b0f90879`; shared renderer/native detail and preservation tests retained |
|21 | Phase2 three-world evolution / official identity | Exact approved source; title, 14 bounded materials, all-world compact layout and branding tests retained |

The game, artwork, soundtrack, story, existing tests and source files remain byte-identical to PR #21. Only qualification support is added: a pinned-source CI fetch and additional tests, private preview/verification tools and evidence. `source-integrity.json` records every original file hash; `baseline.json` records initial tree equivalence and dependency heads. The final candidate SHA and exact-head CI run are recorded in the draft PR and final handoff, avoiding a self-referential report commit.

## Production baseline and rollback

GitHub Pages uses `main` at `0ca1a2bc79246a08e567dfc92f28052b611a2c81`. Eleven live HTML/runtime/worker/manifest/version/package responses match that commit byte for byte. `CNAME` returns 404 as a Pages configuration file; domain/source routing is verified through the Pages API and repository, not inferred from that URL.

Verified local rollback tag: `rollback/production-before-consolidated-20261208-0ca1a2b`. Independently verified, self-contained Git bundle and source archive are retained externally in `.artifacts/production-rollback.bundle` and `.artifacts/production-rollback.tar`; sizes and SHA-256 values are in `baseline.json`. The production branch/deployment and the owner's existing modifications remain untouched.

## Verification evidence

Run all existing 23 unit tests, the full browser suite, both three-world Legacy/Survival audits, continuous same-roster Survival, all 42 boss/survivor configurations, the three team tiers, audio/story/176-artwork checks, mobile controls and all four existing CI jobs. Required Chromium/WebKit/Firefox tests stay strict. Qualification adds three preview-security unit tests and six actual-production upgrade cases. The final handoff records completed results and exact-head CI status; no hardware success is inferred from them.

The production-upgrade test installs the **actual pinned production HTML, JavaScript, worker and full offline cache** on an isolated origin, then changes that same origin to the candidate. It creates genuine production-format saves through production save handlers, with controlled partial-progress prerequisites. It checks updates initiated from each world in Legacy and Survival, waiting-worker behavior, real save-quota refusal/retry, input release, retained old caches, identity/settings, independent Legacy data, partial boss progress, checkpoints/collectibles, the same Survival roster including a permanent knockout, charge/contributions, offline navigation and subsequent native movement.

Simulation is frozen only during saved-state comparisons to distinguish migration from legitimate combat damage; a separate unfrozen input pass follows. This is an upgrade replay, not a claim to have deployed the candidate or altered a real player's production browser. Existing full native campaigns and boss tests remain separate.

Local evidence is in `.artifacts/*-qualification.log` and `test-results/release-qualification/production-upgrade.json`; CI uploads the gameplay and cross-platform evidence. The preserved Phase2 package contains 99 before/after comparisons,198 screenshots, performance measurements and all approved-asset hashes in `docs/evolution-phase2/`.

## Official identity and preserved historical lettering

Game: **3Dudes1Life: The Quest**. Developer: **3Dudes1Life Creative**. Website: **https://3dudes1quest.com/**. Tagline: **Three Dudes. Five Worlds. One Adventure.**

Active page titles, text branding, menus, accessibility labels, share/install copy, developer credits and manifest display names follow that identity. Domain/repository, PWA ID/start URL/scope/icon URLs, storage keys and save schemas stay unchanged.

Preserved old-art exceptions, visually inspected and deliberately **not replaced**:

- `assets/share-card.jpg`: embedded **3DUDES / 1QUEST** lettering and historical Tahoe-era sharing copy. Referenced by SoCal/Tahoe Open Graph images.
- `icons/icon-192.png`, `icons/icon-512.png`, `icons/apple-touch-icon.png`: embedded **3DUDES / 1QUEST** lettering and existing icon artwork. Existing favicon derivatives remain unchanged.
- Historical source comments/console prefixes and archived HTML/JS/docs retain old names; save keys/domain/internal identifiers are technical compatibility identifiers.

These artwork exceptions need owner acceptance or separately authorized artwork work. No unauthorized raster/character replacement occurs in this release preparation.

## Temporary phone-accessible preview

The preview wrapper serves only allowlisted shipped browser resources, preserving their exact approved bytes and checking their fingerprints on every response. The worker's already-public `package.json` version metadata is included because the unchanged offline worker requires it. It blocks `.git`, environment files, development scripts/tests/docs/evidence, directory listings and QA/storyqa queries. A unique password creates a Secure, HttpOnly, SameSite=Strict cookie; login requires the explicitly pinned HTTPS origin. Credentials remain in an owner-only external file and are absent from Git/PRs and request logs.

The local origin binds only 127.0.0.1; an anonymous temporary Cloudflare HTTPS relay exposes that restricted origin for four hours. No production Cloudflare/Pages resource or domain is changed, and no existing service credential is passed to the relay. Expiry or SIGINT closes only this task-owned preview. Changing a shipped byte fails closed. The external SSD and Mac must remain available. Actual URL/password/expiry are supplied privately in the final handoff/local access record, never in this public report.

Preview verification checks native HTTPS login, exact HTML, denied debug/development routes, service-worker installation and all three worlds offline using touch emulation. This does not certify an iPhone or Android device. See [PHYSICAL-ACCEPTANCE.md](PHYSICAL-ACCEPTANCE.md).

## Version recommendation

Recommend **4.0.0** for the substantial product identity and three-world quality milestone, subject to explicit owner approval. This recommendation does not imply a save-format break. Public and candidate release metadata remain **3.4.1**, exactly as approved; no version publication or metadata bump is performed.

After approval of 4.0.0, prepare a separate version-only commit synchronizing authoritative `QuestRelease`, checked mirrors/active fallback labels and a unique cache revision, then rerun exact-head CI, upgrade and rollback checks and refresh the preview. This current qualification must not be represented as having tested an uncreated 4.0.0 commit.

## Production deployment procedure — not executed

1. Owner finishes available-device acceptance, accepts/resolves preserved-art exceptions, and approves the release number.
2. If the number changes, qualify the version-only candidate as above; record its exact SHA and all four green jobs.
3. Recheck current main/Pages baseline, rollback bundle/tag and source equivalence. If main changed, reconcile deliberately in the isolated release branch and requalify; do not blindly merge the historical stack.
4. Obtain separate explicit owner authorization to merge this one consolidated PR and deploy its exact qualified SHA. Preserve historical branches/PRs.
5. Use a normal reviewed merge to main. Pages currently deploys the repository root from main. Verify the Pages deployment commit plus live HTML, release metadata, worker/cache revision, identities and game assets against the approved merge.
6. Exercise fresh and existing saves through the real save/accept update flow and offline recovery on production. Record the production commit and acceptance results.
7. If rollback is authorized, make a normal reviewed revert of the release merge/squash as appropriate, preserving history, saves and the safe-update flow; verify source against the retained production baseline and recheck deployment. Do not use force-push/reset or destructive client-cache/save clearing.

## Verdict and remaining gates

**GO for owner acceptance/release review when final exact-head qualification is green. NO-GO for production deployment until physical-device results, preserved-art/version decisions and separate owner merge/deployment authorization are recorded.**

Remaining limits: physical phones and installed-PWA OS behavior are owner-operated; tiny compact text/readability and 15–30-minute heat/battery behavior need actual devices. PWA display-name refresh timing is browser-controlled. Cold scene/image work measured in Phase2 remains; no GPU/thermal certification or general speedup is claimed. Temporary preview saves are isolated and its hostname expires. No Hawaii/Costa Rica development or additional feature/redesign has begun.

## Completed local results

| Check | Result |
| --- | --- |
| Existing runtime units plus preview security |26/26 PASS, zero skipped |
| Full browser regression suite | PASS, including continuous same-roster campaign, 42 boss configurations, all team tiers, natural cinematic playback, audio, saves and offline updates |
| Legacy world audits |3/3 PASS |
| Survival world audits |3/3 PASS |
| Actual production-worker upgrade replay |6/6 PASS: update initiated from each world in both modes |
| Temporary HTTPS preview | Native login, exact HTML, denied debug/development routes and 3-world offline loading PASS in Chromium touch emulation |
| Physical-phone acceptance | PENDING owner-operated hardware evidence |

Raw local logs, upgrade cases/screenshots and sanitized preview verification are beside this report. Final exact-head CI completion is recorded in the consolidated PR and final handoff; all four required jobs must be green.
