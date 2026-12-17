# Direct character selection

Production 4.0.0 at `5758958c52b1a4c28c2c09a1baead8857ebfb796` is the baseline and rollback reference. GitHub Pages reported that commit as built. PR #22's final candidate `8cb8998eb2dcc9687734f8efd57a7e0586ef2c94` has the same tree. The new worktree started clean. Uncommitted storage guards in the canonical checkout and preview repairs in the qualification checkout remain in their own worktrees.

The baseline's Survival portraits were display-only. Tapping Caleb left Will active at 932 × 430, 844 × 390, 740 × 280 and 740 × 240. Legacy lacked a selectable roster. Tahoe and Alaska inferred cycling from the requested index, so a numbered selection for the next knocked-out character could skip to a different character. SoCal and Tahoe also restricted pinch zoom in the menus.

The same roster buttons serve the desktop HUD and the phone action rail. The landscape rail fits the three portraits, jump, power and the existing cycle button in its existing side gutter. Each portrait shows the active selection and, in Survival, health and contribution. OUT remains visible. Direct input uses the same switch handlers as the number keys. Each handler distinguishes a direct request from a cycle and avoids replaying switch feedback for the current character.

The jump and movement algorithms retain the existing fixed step, nine-tick jump buffer and eight-tick ledge allowance. Browser gestures are suppressed on the playfield and controls. Help, settings and other menus allow pinch zoom. The draft has its own offline cache revision and retains the 4.0.0 public version number.

## 60-second owner smoke test

1. Open the local candidate and start a fresh SoCal adventure in landscape.
2. Hold right, jump, and select **Caleb**, then **Daniel**, before landing. Hold Power through another swap. Position, movement and held input should carry through.
3. Tap the active portrait several times. Try **1**, **3**, **2** on desktop and click the portraits with the mouse.
4. Rotate to portrait and back, then use the resume prompt. Repeat by backgrounding and returning. Movement and Power should be released before resuming.
5. Open the pause menu, try your preferred hand and button size, save, then resume. Confirm the three portraits stay within reach and the playfield remains clear.

## Extended checks

- Play a boss in each world and check that warnings, objectives, portraits and charge remain visible.
- In a disposable Survival run, lose one character. Try the OUT portrait and its number key. Cycle with Switch and confirm it skips OUT. Land contributions and use team power.
- Save at a checkpoint, reload, and continue with the selected character. Try offline after the service worker finishes caching all worlds.
- Repeat on physical iPhone Safari and Android Chrome. Check browser bars, rotation, thumb reach and audio after interruptions. Record the device and browser version. Physical-device checks are unverified unless observed on a device.

The before/after layouts, measurements, campaign results and CI links are in the draft PR handoff. Its local preview uses an isolated browser origin.


## Campaign continuation

- From the SoCal victory summary, choose **Continue to Lake Tahoe** once. From the Tahoe summit victory summary, choose **Continue to Alaska** once. The destination introduction runs briefly and then gameplay starts. Skip works as soon as the destination is ready.
- Select Caleb before a Continue. Verify Caleb is ready at the destination. Survival carries its existing roster, individual hearts, charge, contributions, and achievements. The source score stays in its world save and the destination uses its own checkpoint and score.
- Reload during the arrival card, or rotate to portrait and back. Gameplay waits for the destination to be ready and for focus and landscape to return. Try both transitions after the service worker has cached the worlds.
- The regular Tahoe and Alaska opening screens still serve direct visits from the hub. Alaska shows its ending and score. The route has no playable destination beyond Alaska in this review.

The reviewed baseline asks for three confirmations into Tahoe. Enter the Portal, Enter Lake Tahoe, and Start Tahoe. Walking into the Tahoe summit portal previously opened the Alaska title screen for one more confirmation. Both new victories now have one labeled Continue, followed by an automatic arrival.
