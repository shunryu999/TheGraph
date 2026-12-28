# Ontograph: involution, step by step (roadmap #24)

A teaching animation of the Ontograph, the Phylograph's pair. One luminous line comes in from off the page and folds, like a twisted rubber band, into four nested loops: energy, matter, life and mind. It winds itself up until the whole thread shakes and frays, is restored breath by breath in zazen, and is then tipped forward to show what it was all along: a double helix.

Open `http://localhost:8000/prototypes/ontograph/` after `python3 -m http.server 8000`. It is one HTML file with no build step and no libraries. It needs WebGL 2, and falls back to a plain line without it.

## The fifteen steps

| Movement | Steps |
|---|---|
| Involution | 1 Energy · 2 Matter · 3 Life · 4 Mind |
| Mind | 5 You are here · 6 Heaven and hell (六道輪廻) · 7 Suffering · 8 Finding ourselves |
| Zazen | 9 Zazen is not meditation · 10 Zazen (坐禅) · 11 The limitless whole |
| Perspective | 12 From the front · 13 Tipped forward · 14 Polishing the mirror · 15 Just the Ontograph (只管打坐) |

The step number is at the top right. Each step has its own link, for example `#mind`, `#zazen` or `#tipped`.

## In a lecture

| Key | Does |
|---|---|
| → or Space or Page Down | next step (a tap on the figure does the same) |
| ← or Page Up | back |
| P | play through by itself |
| H | hide the text; the figure takes the whole screen |
| F | fullscreen |

In steps 13 to 15, drag the figure down or use the slider to tip it by hand.

## The geometry

- **One thread, in and back out.** It winds inward half a turn to a level, turns round at Mind, and comes back out as the mirror image of the way in. So each loop is half inbound and half outbound.
- **A level is born at a crossing.** The two halves cross once between one level and the next. The color changes there: red energy, orange matter, green life, light blue mind. Each level is named beside the crossing it came from.
- **The fold is a rubber band.** Pull the closed end taut, give it half a twist so that the band crosses itself, and lay the small loop down inside the large one. Unfolding is the same motion run backwards.
- **Upright,** the loops are symmetric and nested, each inside the last.
- **Tipped forward a quarter turn,** the same rigid line is a double helix. The figure's height (y) turns to point at the viewer and its depth (z) stands up, so Mind, the deepest loop, is uppermost. The line comes in from the right at the level of energy, climbs to mind, turns, and comes back down and off to the left. The crossings that were at the top of the upright figure are now nearest the viewer, and those at the bottom farthest.
- **The numbers are measured, not written in.** Each loop's apparent width is shown against the first: 1.00, 0.68, 0.49 and 0.37 upright, all 1.00 when tipped. The inner loops were never smaller, only farther away.
- The strands pass over and under each other by turns and never quite touch.
- `tests/browser/ontograph.spec.js` checks each of these on the geometry itself.

## Trouble and repair

- In step 7 the view pulls back as the trouble inside Mind runs outward through the whole thread, which loses its symmetry and frays. A dotted trace shows where it would lie true.
- In step 9 a new and flawless figure forms inside Mind while everything around it stays frayed. The three figures are nearly a seal, nearly a high cross and nearly a yantra, and none of them is the real thing: a seven-pointed star, a cross whose center is an eight-petaled flower, and three triangles in a ring of nine petals.
- In step 10 each breath puts one level right, in the order it went wrong: Mind, Life, Matter, Energy.

## The look

A planetarium film, or a hall in a natural history museum: a measured diagram in fine line over the edge of a gridded world, among stars. The wink to early computer graphics is in the bones of it, the ruled globe and the five regular solids in hairline, and nowhere else. No particles, no bounce.

The solids are Plato's five. One arrives with each level, in that level's color, and the fifth with what lies past Mind.

Two sheets are drawn, one over the other: the scene (WebGL) and the draftsman's marks (axis, crossings, leaders, widths, the turning axes, the angle of tilt).

This departs from `docs/conventions.md` in its dark ground, its four level colors and the soft light on the line. The brief for this piece asks for them.

## Changing it

- Words: `STEPS`. What the line does in each step, for how long, and how far the trouble spreads: `PLAN`.
- Colors: `RGB` for the line and the `:root` variables for the text. Sizes of the loops: `RADII`. Depth: `D`.
- The figures Mind makes: `FIGURES`.
- `window.ontograph` steps the clock by hand (`manual()`, `advance(seconds)`), which is how to film it frame by frame.

## For later

**Upward:** the camera moves from the tipped view toward the top. **Downward:** toward the bottom. Each is one more entry in `CAMS`, plus a step that sweeps to it.
