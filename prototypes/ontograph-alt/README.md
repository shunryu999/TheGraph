# Ontograph-Alt

A silent teaching companion to the [Ontograph plates](../ontograph-plates/). The Phylograph follows evolution. This piece follows **involution** through twenty stops. Continuous play takes 3 minutes 23 seconds.

Open `index.html` directly, or serve the repository and visit [the local prototype](http://localhost:8000/prototypes/ontograph-alt/). No font downloads, libraries or server requests are needed. The site build includes this directory at `/ontograph-alt/`.

## Leading a session

| Steps | What to watch | A question for the room |
| --- | --- | --- |
| 01–05 | One line comes in from the lower right. Energy glows red, Matter orange, Life green and Mind light blue. The current leaves at the lower left. | Where did the new loop come from? |
| 06–07 | The view enters Mind. A smaller drawing appears, followed by the six realms, 六道輪廻, around 心. | How many worlds could we live in, here in this one room? |
| 08–10 | Pull back. A disturbance in blue travels outward until the whole picture is fraying. After the possible break, return to the intact knot. | What changes when I notice that I’m caught? |
| 11–13 | A world gathers around an object. During zazen, watch three breaths release the tangle. | What unwinds? |
| 14–16 | Count the folds that remain. Pick up the gold drop at the right edge and follow it through the crossings. | Which parts of the thread actually touch? |
| 17 | Tilt forward 90°. The gold drop comes in at upper right, descends the double helix, curls through Mind and climbs back through Life, Matter and Energy. It leaves at upper right. | Where did it ever leave the whole? |
| 18–20 | The whole, polishing the mirror, and just sitting, 只管打坐. The original view returns. | What do you see now? |

**Right arrow** plays the next movement and holds its shape. **Left arrow** returns to the previous settled view. **Space** runs or pauses continuous play. A held shape keeps shimmering. Pause freezes the water too. Press **R** to replay a movement. With reduced motion enabled, selecting a step goes straight to the settled view. Play still runs the full animation.

**C** opens Chapters. **N** opens the teaching note. **H** hides the interface for projection. Tap the picture or press H to restore it. **F** toggles fullscreen where supported. **Home** returns to the opening. The speed button cycles through 1×, 1.5×, 2×, 0.5× and 0.75×.

On Step 17, drag **Tilt** to hold any intermediate view. Try [the front](./?step=perspective&angle=0), [the turn](./?step=perspective&angle=60) or [the side](./?step=perspective&angle=90). Let the side view run for at least eleven seconds to see the full journey of the drop.

To make a single-file classroom copy, run the following command from the repository root with a new output filename.

```sh
python3 tools/export_ontograph.py Ontograph-Alt.html
```

## How the animation works

- `thread.js` samples an open curve in travel order. Opposite arms project onto complementary halves of the four nested loops. The apparent intersections have distinct depths. At Mind the curve turns smoothly back toward the viewer. The camera tips around the same four paired arcs, easing from a graded frontal perspective to an orthographic side view. The free tails beyond Energy swing around separately to bring both ends to the upper right.
- `score.js` contains the captions, teaching notes, timing and motion. The wave spreads from Mind toward Energy. Zazen has three 6.5-second cycles. Expansion takes 2.6 seconds and release takes 3.9 seconds. Each release pays out more thread and reduces the distortion.
- `fountain.js` places colored light, fine filaments, champagne highlights and moving droplets along the curve. The gold drop follows distance along the projected thread, including both leads.
- `space.js` draws the star field, moving perspective grid and rotating octahedra. The horizon stays level as the Ontograph turns.
- `player.js` handles playback, step selection, notes, scrubbing and projection. Views from above and below are left for a later study.

After the repository’s Playwright setup, run `npx playwright test tests/browser/ontograph-alt.spec.js`. The tests cover symmetry, phase order, depth and return, both leads, the traveling disturbance, three breaths, the reversible break, playback and mobile controls.
