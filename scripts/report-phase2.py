"""Generate a source-backed Phase2 report; no application build or dependency install."""
import importlib.util, json, pathlib, subprocess

root = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('storage_guard', '/Volumes/OutAt Mac Mini/Development & Production/ChatGPT Projects/External Development Support/storage-guard/v1/physical-storage-guard.py')
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)
out = root / 'docs/evolution-phase2'
guard.validate(str(out))
read = lambda name: json.loads((out / name).read_text())
capture = read('captures.json')['results']
busy = read('busy-performance.json')
cold = read('cold-materials.json')
integrity = read('integrity.json')
source = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip()
f = lambda v: f'{v:.2f}'
lines = [
    '# Phase 2 — 1992 Visual Evolution & Official Rebrand',
    '',
    '**3Dudes1Life: The Quest** · **3Dudes1Life Creative**',
    '',
    'Three Dudes. Five Worlds. One Adventure.',
    '',
    'Recommendation: **GO for owner review; NO-GO for merge/deployment until explicit approval and physical-phone acceptance.** Draft PR #21 targets the approved Phase1 branch. The draft chain #16 → #17 → #18 → #19 → #20 remains intact. No draft has been merged or deployed by this work.',
    '',
    'Starting baseline: `913298cfb774b25b11efe871b89f0d45b0f90879` (PR #20).',
    f'Runtime/title source checkpoint: `{source}`. The final evidence commit and exact-head CI results are recorded on [PR #21](https://github.com/3dudes1life/3dudes1Quest_Game/pull/21) and in the final chat handoff; this report does not self-reference its own Git commit.',
    '',
    '## Changes and modified implementation files',
    '',
    '| Area | Files / resulting behavior |',
    '| --- | --- |',
    '| Identity and menus | `index.html`, `tahoe.html`, `alaska.html`, `manifest.webmanifest`, `js/pwa241.js`, `js/core/quest-release.js`, `js/core/quest-story.js`, `README.md`: exact public title, developer, metadata, share/install/accessibility copy. Original SVG lettering in `icons/quest-wordmark.svg`; approved crew portraits restored in title selection. |',
    '| SoCal | `js/app109.js`: bounded district-specific ground/platform palettes, façade depth/trim and Pride details; existing Hillcrest sign, Downtown signage, City Hall, sky/artwork and Queen showcase retained. Title readiness also waits for the SVG; photo filename uses the new title. |',
    '| Tahoe | `js/tahoe253.js`: natural banks/roots extend through the whole route; timber/rock shelves; existing Bloom landing warnings preserved. Restrained pixel lake ripples follow the existing Bloom-complete state. Forest infestation/restoration logic is unchanged. |',
    '| Alaska | `js/core/quest-adventure.js`: pale safe-ice rims/facets, stepped cracks only on existing dangerous spans/ice patches, snow and steel industrial surfaces. Existing aurora gets separated thinner ribbons and reduced-motion freezing. Opening tip moves into its side rail; live hazard messages stay intact. |',
    '| Shared presentation | `js/core/quest-materials.js`, `js/core/quest-viewport.js`, `css/evolution1992.css`, `js/core/quest-survival.js`: fixed palette caches, culling, compact information rows, numerical per-character HP plus accessible full text, larger playfield and adjustable gutter controls. Survival only gains presentation attributes, not schema/rule changes. |',
    '| Cache / tests | `service-worker.js` precaches the new CSS/SVG. Cache revision is `visual-evolution-phase2-1`; release remains3.4.1. `tests/phase2-{presentation,layout}.cjs`, browser/cross-platform imports, SVG MIME fixes in test servers and two normal-route scripts, artifact workflow path. |',
    '| Evidence tooling | `scripts/{phase2-harness,capture-phase2,profile-phase2,build-phase2-review,verify-phase2}.cjs`, `scripts/report-phase2.py`, `docs/evolution-phase2/`. No new dependency. |',
    '',
    'The existing branding assertion intentionally follows the approved new developer name. The Alaska dense-layout assertion replaces obsolete fixed margins with actual essential-HUD separation,16:9 world geometry, minimum enlarged dimensions and viewport bounds; its normal-height contract is retained. Other required assertions/jobs remain enabled.',
    '',
    'See [BRANDING.md](BRANDING.md) for the active-versus-historical naming inventory. Technical storage keys, repository/domain and approved embedded raster lettering remain unchanged.',
    '',
    '## Playfield measurements',
    '',
    'Measured screenshot canvas CSS dimensions. No change to1280×720 logical rendering, physics, camera, collision geometry or artwork aspect ratio. All three worlds share the same dimensions below.',
    '',
    '| Viewport | Mode | Phase1 CSS world | Phase2 CSS world |',
    '| --- | --- | --- | --- |',
]
for viewport in [(1280,800),(932,430),(844,390),(740,280),(740,240)]:
    for survival in [False,True]:
        sizes=[]
        for label in ['before','after']:
            rows=[r for r in capture if r['label']==label and r['survival']==survival and (r['viewport']['width'],r['viewport']['height'])==viewport and r['name'] in ['la','bloom','ice']]
            values={(round(r['fixture']['canvas']['width'],1),round(r['fixture']['canvas']['height'],1)) for r in rows}
            assert len(values)==1, (viewport,survival,label,values)
            sizes.append(' × '.join(str(x) for x in values.pop()))
        lines.append(f'| {viewport[0]} × {viewport[1]} | {"Survival" if survival else "Legacy"} | {sizes[0]} | {sizes[1]} |')
lines += [
    '',
    'At740×240, Legacy gains about49% in linear size (2.23× area); Survival gains86% (3.46× area). Dense mode is limited to touch landscape with usable width≥680px and height≤300px. Smaller usable widths retain the established layout.44px minimum targets, hand/size/inset/lift/reset preferences, essential objectives, warnings, charge and HP remain covered by regression tests.',
    '',
    'The geometry suite also guards fixed shells against focus-induced scrolling. Actual menu/dialog content retains its own scroller. Movement groups now consistently opt into their existing left-side preference class; charged Triangle positioning accounts for movement lift.',
    '',
    '## Matched static draw CPU and frame pacing',
    '',
    'Sequential local Chromium, fixed seeded camera/state;180 draws per scene and179 RAF intervals. These draw samples exclude simulation. Numbers are observations on this Mac, not hardware certification or a general speedup claim.',
    '',
    '| World / width (height) | CPU p95 before / after, ms | RAF p95 before / after, ms | Intervals >33ms before / after |',
    '| --- | --- | --- | --- |',
]
for a in [r for r in capture if r['label']=='after' and r['perf']]:
    b=next(r for r in capture if r['label']=='before' and r['world']==a['world'] and r['viewport']==a['viewport'] and r['perf'])
    lines.append(f'| {a["world"]} / {a["viewport"]["width"]} ({a["viewport"]["height"]}) | {f(b["perf"]["drawCpuMs"]["p95"])} / {f(a["perf"]["drawCpuMs"]["p95"])} | {f(b["perf"]["rafMs"]["p95"])} / {f(a["perf"]["rafMs"]["p95"])} | {b["perf"]["over33"]} / {a["perf"]["over33"]} |')
lines += ['', '### First use, transfer and memory', '']
for label in ['before','after']:
    rows=[r for r in capture if r['label']==label]
    worst=max(rows,key=lambda r:r['fixture']['firstSliceDrawMs'])
    first=worst['fixture'];c=[r for r in cold if r['label']==label]
    coldmax=max(x['coldMs'] for r in c for x in r['rows'])
    warmmax=max(x['warmMeanMs'] for r in c for x in r['rows'])
    lines.append(f'- {label}: worst observed first whole slice **{f(first["firstSliceDrawMs"])}ms** ({worst["world"]}/{worst["name"]}, {worst["viewport"]["width"]}×{worst["viewport"]["height"]}); instrumented material calls within that slice **{f(first["firstSliceMaterialObserver"]["ms"])}ms**. Fresh-module cold tile creation/draw maximum across three repeats **{f(coldmax)}ms**; largest30-draw warm mean **{f(warmmax)}ms**. Timers have finite resolution.')
lines += [
    '',
    'The historical24.5ms first-slice observation is not evidence of24.5ms tile creation. Current whole-slice and isolated-helper measurements separate those costs: remaining time includes the existing scene/image/browser drawing path. These samples do not isolate GPU upload or prove a particular image decoder is responsible. Transient cold work remains; no fake warm-up, asset-quality reduction or speedup claim was introduced.',
    '',
    'Cache keys are limited to14 fixed64×32 tiles: at most114,688 RGBA pixel bytes, excluding browser/GPU pattern bookkeeping. Context patterns are weakly held. The raw files record used tile counts, heap observations and transferSize/encoded/decoded totals at every captured scene. Zero transfer for browser-cached entries is not zero asset size. Approved artwork/audio bytes match; changes in transfer come from code/presentation metadata, not degraded assets. Heap is GC-dependent and is not a retained-memory leak proof.',
    '',
    '## Busy encounters',
    '',
    'The established demanding-encounter probe runs sequential baseline/candidate conditions at1280×800,844×390 and740×240. It uses controlled existing prerequisites and actual native T activation after a full-charge fixture. Includes real boss updates, projectiles, particles and team effects. It is not a natural-victory or long-duration thermal test.',
    '',
    '| Boss / viewport | RAF p95 before / after, ms | Maximum before / after, ms | >33ms before / after |',
    '| --- | --- | --- | --- |',
]
for run in busy['runs']:
    for a in [r for r in run['results'] if r['label']=='candidate']:
        b=next(r for r in run['results'] if r['label']=='baseline' and r['name']==a['name'] and r['mobile']==a['mobile'])
        size='740×240' if run['compact'] else '844×390' if a['mobile'] else '1280×800'
        lines.append(f'| {a["name"]} / {size} | {f(b["sample"]["p95"])} / {f(a["sample"]["p95"])} | {f(b["sample"]["max"])} / {f(a["sample"]["max"])} | {b["sample"]["over33"]} / {a["sample"]["over33"]} |')
lines += [
    '',
    'Raw evidence: [captures and first-slice/transfer data](captures.json), [static draw profiles](performance.json), [cold material probes](cold-materials.json), [busy encounter profiles](busy-performance.json). A dedicated performance release should be justified by reproducible target-device bottlenecks; this work does not automatically start another build.',
    '',
    '## Regression and compatibility evidence',
    '',
    '- Unit suite:23/23, no skipped tests. [Output](local-unit.txt).',
    '- Full local browser suite passed: native controls, saves/migration/quota, audio signals, offline installed adventures, safe-update pause/save approval, three-world rendering,42 boss configurations including18 sole-survivor fights, all powers and compact six-boss layouts. [Output](local-browser.txt). The suite began before the final layout/title-only adjustments; final exact-head CI rechecks the complete candidate.',
    '- Continuous native-keyboard Survival campaign: one run/roster through SoCal→Tahoe→Alaska; real contributions and team activation, exact state handoffs. [Evidence](continuous-survival.json).',
    '- Three-world Legacy and Survival audits passed. [Legacy](local-legacy-world-audits.txt) · [Survival](local-survival-world-audits.txt).',
    '- Local Chromium and WebKit cross-platform run passed18 world/profile cases plus focused branding/layout/Queen/input/Bloom checks. Local Firefox launch is BLOCKED by its host sandbox/framebuffer launch failure; it was not reported as a pass. CI keeps Chromium/WebKit/Firefox strict, without ALLOW_ENGINE_BLOCKED. [Results](local-cross-platform.json).',
    '- Cinematic regression: natural55s/seven scenes, two complete desktop/touch recordings, exact approved face-pixel checks and negative control, pause/rotation/replay/offline. [Composition](story-composition.json).',
    '- CI first run found a test synchronization race: WebKit raised the valid orientation-pause dialog after the fixture checked visibility. The fixture now waits for the layout manager to report the requested viewport, lets orientation events settle and explicitly resumes before menu interactions. Required geometry and native rotation assertions are retained. Final exact-head CI must pass all four jobs: gameplay, cross-platform, queen-normal-route, bloom-normal-route.',
    '',
    f'Asset preservation: **{integrity["approvedAssets"]}/{integrity["approvedAssets"]} approved hashes match**; all original assets/audio, shared core contracts, story timing/drawing/music and five owner-modified canonical guard scripts are unchanged. Manifest ID/start URL/scope/icons/shortcuts/share target match. [Integrity](integrity.json).',
    '',
    '## Reproduce and review',
    '',
    'Open [review.html](review.html) locally. JSON is embedded, so it works without fetch/CORS or a persistent server. Default images retain actual screenshot size; fit-to-panel is optional. Search by region/world/boss/mode/viewport. The page includes a physical-device checklist.',
    '',
    'Use the installed pinned Node/Playwright environment, guarded external TMPDIR, existing CHROME_PATH and NODE_PATH. Set P2_BASELINE to the clean approved Phase1 worktree. Reproduce with:',
    '',
    '```sh',
    'node --test tests/runtime.test.cjs',
    'node tests/browser.cjs',
    'node tests/audit-playthroughs.cjs all',
    'SURVIVAL=1 node tests/audit-playthroughs.cjs all',
    'node tests/cross-platform.cjs # strict; all three engines required',
    'node scripts/verify-phase2.cjs',
    'P2_PERF=1 P2_BOSSES=1 node scripts/capture-phase2.cjs',
    'node scripts/profile-phase2.cjs',
    'node scripts/build-phase2-review.cjs',
    'python3 -B scripts/report-phase2.py',
    '```',
    '',
    '## Remaining limitations and owner gate',
    '',
    'No iPhone/Android physical-device verification, GPU-memory measurement or sustained phone thermal/battery certification occurred. Validate notches, live Safari/Chrome toolbar changes, installed-PWA display-name updates, repeated rotation, multitouch and the smallest text/Queen contribution labels on actual phones. Portrait and narrow safe-area fallback remain intentionally conservative. Whole-scene first-use spikes remain observable. Existing approved raster lettering/share artwork is preserved, rather than silently regenerated.',
    '',
    'Do not merge or deploy this PR or its dependency stack without explicit owner approval. Do not start Hawaii, Costa Rica or another build automatically.',
]
extra=['Fresh 1280×800 context asset transfer (encoded body bytes; no compression/quality changes):', '', '| World | Before bytes / requests | After bytes / requests |', '| --- | --- | --- |']
for world,name in [('socal','home'),('tahoe','shore'),('alaska','opening')]:
    rows=[next(r for r in capture if r['label']==label and r['world']==world and r['name']==name and not r['survival'] and r['viewport']=={'width':1280,'height':800})['fixture']['transfer'] for label in ['before','after']]
    extra.append(f'| {world} | {rows[0]["encodedBodyBytes"]:,} / {rows[0]["requests"]} | {rows[1]["encodedBodyBytes"]:,} / {rows[1]["requests"]} |')
extra += ['']
for label in ['before','after']:
    heaps=[r['perf'][k]/1024**2 for r in capture if r['label']==label and r['perf'] for k in ['memoryBefore','memoryAfter'] if r['perf'].get(k)]
    extra.append(f'- {label} observed static-profile JS heap range: {min(heaps):.2f}–{max(heaps):.2f} MiB. Short-run samples without forced GC or retained-object analysis.')
extra.append('')
i=lines.index('## Busy encounters');lines[i:i]=extra
guard.validate(str(out / 'REPORT.md'))
text='\n'.join(lines)+'\n'
for old,new in [('remains3.4.1','remains 3.4.1'),('to1280','to 1280'),('At740','At 740'),('about49','about 49'),('gains86','gains 86'),('layout.44','layout. 44'),('state;180','state; 180'),('and179','and 179'),('largest30','largest 30'),('historical24.5','historical 24.5'),('of24.5','of 24.5'),('to14 fixed64','to 14 fixed 64'),('most114','most 114'),('at1280','at 1280'),('suite:23','suite: 23'),('including18','including 18'),('passed18','passed 18'),('natural55','natural 55')]:text=text.replace(old,new)
(out / 'REPORT.md').write_text(text)
print('Wrote Phase2 report from verified capture/profile/integrity evidence')
