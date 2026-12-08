# Owner physical-device acceptance

No physical-phone certification has been performed by Codex. Automation and touch emulation are separate evidence.

Use the private preview URL/password in the owner-only `.artifacts/private-preview-*/access.json` record or the final chat handoff. The preview lasts four hours; keep the Mac awake, online and the external SSD mounted. Its origin and saves are separate from production. Keep the existing production installation and production saves intact. Use synthetic test progress in the preview.

Record device model, OS, browser/version, date, result and a screenshot/video for failures. Android is conditional on hardware availability; record UNAVAILABLE rather than claiming a pass.

| Check | iPhone Safari | Android Chrome | Installed preview PWA | Desktop |
| --- | --- | --- | --- | --- |
| Open HTTPS preview, log in; confirm exact new game/developer names | Pending | Pending | Pending | Pending |
| Start/Continue in Legacy and Survival; recognizable approved crew and 55-second story | Pending | Pending | Pending | Pending |
| Landscape, portrait→landscape and landscape→portrait; move browser bars; notch/safe-area edges | Pending | Pending | Pending | N/A |
| Hold movement+jump+power simultaneously; switch character; release/cancel and resume after rotation | Pending | Pending | Pending | Keyboard equivalent |
| Adjust hand/size/inset/lift; reset; reach pause/menus/dialogue and read HP/objectives/warnings | Pending | Pending | Pending | Pending |
| Play SoCal, Tahoe and Alaska; inspect light/dark scenes and compact playfield readability | Pending | Pending | Pending | Pending |
| Check Queen, Court 1→3→9, Bloom cores, Pine Queen, Pipeline and Frost warnings/hits | Pending | Pending | Pending | Pending |
| Save/reload and resume; Survival roster/knockouts and team charge persist | Pending | Pending | Pending | Pending |
| After complete first load, airplane/offline launch and resume; restore connection safely | Pending | Pending | Pending | Pending |
| Interrupt audio with phone call/app switch/screen lock; resume, mute and volume settings | Pending | Pending | Pending | Tab/focus equivalent |
| Play 15–30 minutes; note frame drops, heat, battery/low-power behavior and touch comfort | Pending | Pending | Pending | Pending |

Install the preview only as a separate test PWA; a new temporary hostname is a new test origin. iOS may require preview login again in the installed app. Backend expiry does not erase locally cached test content. No production save transfer or browser-profile cleanup is part of qualification.

Release gate: owner records the available hardware results, accepts or resolves failures, decides the preserved old-art lettering exception, approves the version number, and separately authorizes merge/deployment.
