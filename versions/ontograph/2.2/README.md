# Ontograph: involution, step by step (roadmap #24)

A teaching animation of the Ontograph, the Phylograph's pair. It opens with the Big Bang. One luminous line comes in from off the page and folds, like a twisted rubber band, into four nested loops: energy, matter, life and mind. It winds itself up until the whole thread shakes and frays, is restored breath by breath in zazen, and is then tipped forward to show what it was all along: a double helix. While the line folds, slowly, a small chart at the left fills quickly with the history of the universe.

Open `http://localhost:8000/prototypes/ontograph/` after `python3 -m http.server 8000`. It is one HTML file with no build step and no libraries. It needs WebGL 2, and falls back to a plain line without it.

## The sixteen steps

| Movement | Steps |
|---|---|
| Involution | 1 Big Bang · 2 Energy · 3 Matter · 4 Life · 5 Mind |
| Mind | 6 You are here · 7 Heaven and hell (六道輪廻) · 8 Suffering · 9 Finding ourselves |
| Zazen | 10 Zazen is not meditation · 11 Zazen (坐禅) · 12 The limitless whole |
| Perspective | 13 From the front · 14 Tipped forward · 15 Polishing the mirror · 16 Just the Ontograph (只管打坐) |

The step number is at the top right. Each step has its own link, for example `#mind`, `#zazen` or `#tipped`.

## In a lecture

| Key | Does |
|---|---|
| → or Space or Page Down | next step (a tap on the figure does the same) |
| ← or Page Up | back |
| P | play through by itself |
| H | hide the text; the figure takes the whole screen |
| F | fullscreen |

In steps 14 to 16, drag the figure down or use the slider to tip it by hand.

## The geometry

- **One thread, in and back out.** It winds inward half a turn to a level, turns round at Mind, and comes back out as the mirror image of the way in. So each loop is half inbound and half outbound.
- **A level is born at a crossing.** The two halves cross once between one level and the next. The color changes there: red energy, orange matter, green life, light blue mind. Each level is named beside the crossing it came from.
- **The fold is a rubber band.** Pull the closed end taut, give it half a twist so that the band crosses itself, and lay the small loop down inside the large one. Unfolding is the same motion run backwards.
- **Upright,** the loops are symmetric and nested, each inside the last.
- **Tipped forward a quarter turn,** the same rigid line is a double helix. The figure's height (y) turns to point at the viewer and its depth (z) stands up, so Mind, the deepest loop, is uppermost. The line comes in from the right at the level of energy, climbs to mind, turns, and comes back down and off to the left. The crossings that were at the top of the upright figure are now nearest the viewer, and those at the bottom farthest.
- **The numbers are measured, not written in.** Each loop's apparent width is shown against the first: 1.00, 0.68, 0.49 and 0.37 upright, all 1.00 when tipped. The inner loops were never smaller, only farther away.
- The strands pass over and under each other by turns and never quite touch.
- `tests/browser/ontograph.spec.js` checks each of these on the geometry itself.

## The chart of the universe

A block of spacetime as a physics textbook draws it, with time running upward from the Big Bang to now. It stands beside the figure in steps 1 to 6 and then clears away.

- **The time axis is linear and to scale.** So matter, stars and planets crowd together at the bottom, which is where they belong.
- **The outline is the measured expansion of the universe,** computed from the Planck 2018 values (`expansion` in the code), not a drawn bell.
- **Inside it each level is a cup** that opens where the level first appears. The cups are as wide against one another as the loops of the Ontograph, so the slice at the top, now, is four rings one inside another: the same figure. Those inner widths are a scheme, not a measurement.
- **From Earth on there is one bright worldline up the middle.** The notebook says why: with life "this transition takes the Graph local, as we only know of one instance of life in the universe."
- **The specks are galaxies,** each keeping its place while the whole expands. They are invented, but they light up at roughly the rate the universe formed its stars, most of them early.
- **The numerals are base four, one place for each level.** Strokes at the left of a stem count fours and strokes at the right count ones, so the signs up the axis read 1 to 13 billion years. The row under the clock is the same time in years, two places to a sign.

| Mark | Placed at | Dated by |
|---|---|---|
| Big Bang | 0 | the universe is 13.787 billion years old ([Planck 2018](https://arxiv.org/abs/1807.06209)) |
| matter | 380,000 years | the first atoms ([NASA](https://science.nasa.gov/Universe/overview)) |
| stars | 200 million years | the first stars ([NASA](https://science.nasa.gov/resource/history-of-the-universe)); estimates run from about 180 to 400 million |
| planets | 1 billion years | the oldest known planet ([NASA](https://science.nasa.gov/missions/hubble/hubble-helps-confirm-oldest-known-planet/)); earlier ones may well have formed |
| Earth | 9.2 billion years | 4.54 billion years ago |
| life | 9.6 billion years | the last common ancestor of everything alive, 4.2 billion years ago ([Moody et al. 2024](https://www.ucl.ac.uk/mathematical-physical-sciences/news/2024/jul/insight-one-lifes-earliest-ancestors-revealed-new-study)); the oldest undisputed fossils are about 3.5 billion |
| oxygen | 11.4 billion years | oxygen in the air, about 2.4 billion years ago ([Eos](https://eos.org/science-updates/how-great-was-the-great-oxidation-event)) |
| complex cells | 12.1 billion years | the oldest undisputed fossils of cells with nuclei, about 1.7 billion years ago (same source) |
| mind | 13.3 billion years | the oldest known fossil brain, 525 million years ago ([Strausfeld et al. 2022](https://news.arizona.edu/news/525-million-year-old-fossil-defies-textbook-explanation-brain-evolution)) |

From Earth to mind is therefore 4.0 billion years. The chart runs ahead of the figure: it reaches Earth just as the step on life begins. Where it is at each second of a step is `chart` in `PLAN`; the marks are `EVENTS`.

The Big Bang is one flash of about three seconds, fading once. It does not play where the system asks for reduced motion.

## Trouble and repair

- In step 8 the view pulls back as the trouble inside Mind runs outward through the whole thread, which loses its symmetry and frays. A dotted trace shows where it would lie true.
- In step 10 a new and flawless figure forms inside Mind while everything around it stays frayed. The three figures are nearly a seal, nearly a high cross and nearly a yantra, and none of them is the real thing: a seven-pointed star, a cross whose center is an eight-petaled flower, and three triangles in a ring of nine petals.
- In step 11 each breath puts one level right, in the order it went wrong: Mind, Life, Matter, Energy.

## The look

A planetarium film, or a hall in a natural history museum: a measured diagram in fine line over the edge of a gridded world, among stars. The wink to early computer graphics is in the bones of it, the ruled globe and the five regular solids in hairline, and nowhere else. No particles, no bounce.

The solids are Plato's five. One arrives with each level, in that level's color, and the fifth with what lies past Mind.

Two sheets are drawn, one over the other: the scene (WebGL) and the draftsman's marks (axis, crossings, leaders, widths, the turning axes, the angle of tilt, and the chart of the universe).

This departs from `docs/conventions.md` in its dark ground, its four level colors and the soft light on the line. The brief for this piece asks for them.

## Changing it

- Words: `STEPS`. What the line does in each step, for how long, and how far the trouble spreads: `PLAN`.
- Colors: `RGB` for the line and the `:root` variables for the text. Sizes of the loops: `RADII`. Depth: `D`.
- The figures Mind makes: `FIGURES`.
- `window.ontograph` steps the clock by hand (`manual()`, `advance(seconds)`), which is how to film it frame by frame.

## For later

**Upward:** the camera moves from the tipped view toward the top. **Downward:** toward the bottom. Each is one more entry in `CAMS`, plus a step that sweeps to it.
