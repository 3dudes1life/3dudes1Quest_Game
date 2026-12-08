# Alaska — proposal only, not implemented

Inspected active `js/core/quest-adventure.js` draw path and `js/world-alaska.js` route data. The ground, thin-ice rectangles, route platforms, objective DOM, and victory aurora are already separate presentation layers.

1. **Safe platforms:** retain existing white top and collision dimensions, introduce a3px pale-blue rim then a dark-blue underside; small faceted64×32 tile inside the existing24px platform body. Avoid icicle silhouettes below the ledge because they could imply hazards.
2. **Thin ice:** retain existing danger spans and THIN ICE text. Replace isolated rectangular crack marks with sparse2px stepped diagonal branches, dark-blue gaps and one pale broken edge. Distinguish danger by both crack shape and color; do not change collision or damage.
3. **Depth:** mute only the new near/far material accents, preserve the approved aurora/scenery atlas. Brightest horizontal edge belongs to safe landing surfaces.
4. **Opening instructions:** retain full relay/shield directions in the existing opening card and accessible objective panel. A future reviewed layout could collapse the secondary tip after deliberate dismissal, restoring it from Help; never automatically remove required objectives.
5. **Victory aurora:** preserve existing approved asset and rainbow identity. A future rendering-only prototype could quantize the existing6 ribbon bands to12px steps, reduce band opacity and keep their brightest area above actor heads. Freeze phase under reduced motion; no bloom/postprocessing, no new art or story.

Approval requested before any Alaska implementation. Neither Alaska runtime nor data/artwork changed in this slice.
