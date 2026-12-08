# 1992 play-layer direction

Original 16-bit platformer materials, within the existing rendering architecture. No new illustration pack or rendering dependency.

- Preserve the 1280×720 simulation, native desktop buffer and existing 640×360 touch buffer, nearest-neighbor presentation and original cast proportions.
- Use a 64×32 staggered tile, 32×16 surface courses, 3–5 shades per main material, discrete 3-pixel highlights and dark undersides. Existing materials retain their silhouettes; pixel detail stays inside collision bounds.
- Roof: navy-plum recess, slate-purple face, mauve bevel, existing warm gold top. Pavement: charcoal seams, slate face, pale stone curb. Bright top and dark underside communicate landing edges without labels.
- Building trim follows existing skyline coordinates and original window positions. No landmarks, signage wording, backdrop packs or parallax are moved.
- Sparse drain slots and two broken muted reflection strips below the walking edge. Static detail: no particle emitter, timer or animation. No blur, glow, CRT filter, procedural noise or full-frame readback.
- Paint scenery first, actors and existing telegraphs afterward. Ground is darker than warm enemies and bright projectiles. Avoid high-contrast face noise competing with silhouettes.
- Cache small tiles once and CanvasPatterns per context; visible platform/building culling. No unbounded cache and no changes to simulation random state.

Owner should judge captures at actual size. At740×240 the preserved logical scene is only about216×122 CSS pixels: extra detail cannot make that existing scale readable as a full desktop scene. This phase does not change the viewport layout or camera to conceal that limit.
