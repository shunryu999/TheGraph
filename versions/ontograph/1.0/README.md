# Ontograph: involution, step by step (roadmap #24)

A teaching animation of the Ontograph, the Phylograph's pair. One line of water comes in from off the page, folds into energy, matter, life and mind, winds itself into a knot, is unwound in zazen, and is then tipped forward to show that its loops never overlapped.

Open `http://localhost:8000/prototypes/ontograph/` after `python3 -m http.server 8000`. It is one HTML file with no build step and no libraries.

## The sixteen steps

| Movement | Steps |
|---|---|
| Involution | Energy · Matter · Life · Mind |
| Mind | You are here · Heaven and hell (六道輪廻) · Suffering · Finding ourselves |
| Zazen | Zazen is not meditation · Zazen (坐禅) · The limitless whole |
| Perspective | The Ambassadors · From the front · The same line, tipped · Polishing the mirror · Just the Ontograph (只管打坐) |

Each step has its own link, for example `#mind`, `#zazen` or `#tipped`.

## In a lecture

| Key | Does |
|---|---|
| → or Space or Page Down | next step (a tap on the figure does the same) |
| ← or Page Up | back |
| P | play through by itself |
| H | hide the text; the figure takes the whole screen |
| F | fullscreen |
| N | night or paper |

In the steps with a viewpoint, drag the figure or use the slider to move yourself by hand.

## What is true in the geometry

- **One line, one rigid object.** The four loops are a real coil in three dimensions, all the same width (the tests hold this to 2%). Seen from the front they shrink only because they are farther away: *the inner loops are not smaller; they are farther.*
- **The pinch is the vanishing point.** The eye looks straight through the point the loops share, so travel along that line of sight cannot be seen from the front. That is the flat Ontograph of Plate O-IV.
- **Tipping moves the viewer, not the line.** From above the coil is a wave that crosses itself nowhere. `tests/browser/ontograph.spec.js` counts the crossings: some from the front, none from above.
- **"You are here" is not a trick zoom.** Four more loops open inside Mind and the eye travels in along the axis. Because the folds are evenly spaced, the view from inside has the same form as the view from outside.
- **The skull is computed.** It is drawn as seen from the side, then cast back onto the picture plane along the eye's lines of sight. The picture is a diagram after Holbein, not a copy.

## Where it departs from the conventions

- **Night by default.** The rest of the site follows the reader's system setting. This one opens dark because water needs a dark ground; *Paper* switches to the book's ground.
- **The line shimmers.** `docs/conventions.md` rules out glows and gradients. The brief for this piece asks for a living fountain, so the line is six fine strands that braid and catch light. There is still no glow, blur or shading. When the water is still, the strands lie down into one ruled line.
- **Vermilion** keeps its meaning, the reader's own line: it begins where the reader does, inside Mind.
- **Pinched, not concentric.** The loops share one point, as in the notebook (ON-138) and Plate O-IV. For rings about a common center, the eye would have to look through the middle of the loops instead of the pinch.

## Changing it

- Words: `STEPS`. What the line does in each step, for how long, and how lively the water is: `PLAN`.
- Shapes: `build()`. Spacing of the folds: `PITCH`. How fast the loops shrink from the front: `PITCH / D`.
- `window.ontograph` steps the clock by hand (`manual()`, `advance(seconds)`), which is how to film it frame by frame.

## For later

- **Upward:** the camera moves from the side view to the top. **Downward:** to below. Each is one more entry in `CAMS`, plus a step that sweeps to it.
- The last step's caption is provisional; the sentence in the brief about 只管打坐 breaks off after "perfect vibrant".
