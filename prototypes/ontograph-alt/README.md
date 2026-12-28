# Ontograph-Alt

A silent teaching companion to the [Ontograph plates](../ontograph-plates/). The Phylograph follows evolution. This piece follows **involution** in twenty steps. The continuous film runs 5 minutes 3 seconds. The captions leave space for the teacher’s voice.

[Compare the four cuts and download the films](https://twigzistence.shunryugarvey.com/ontograph-alt/editions/) · [Browse versioned classroom files and transcripts](editions/README.md)

Open `index.html` directly, or serve the repository and visit [the local prototype](http://localhost:8000/prototypes/ontograph-alt/). The site build includes the directory at `/ontograph-alt/`. The player needs no external images, font downloads or libraries.

## Leading a session

| Steps | Start in film | What to watch | A question to leave open |
| --- | --- | --- | --- |
| 01–05 | 0:00 | A line comes from the lower right. Red Energy folds into orange Matter, green Life and light blue Mind. The view closes in with each fold. | What carries forward as each form takes shape? |
| 06–07 | 0:39 | Pull back to the Ontographic Present. A seated figure appears, with its head inside Mind and its spine rooted at the crossing of Energy. | Where is the person who is looking at the drawing? |
| 08–09 | 0:59 | The blue rim turns inward, crosses itself and opens again. The six realms, 六道輪廻, gather around 心. | How many worlds could we live in together in this room? |
| 10 | 1:21 | Follow each loop back to the arc it came from. The folds press against one another until a red enclosure takes over the frame. The crowding repeats faster inside it. | Can you remember the blue loop from here? |
| 11–12 | 1:51 | Rewind to the whole. The bottom of Mind folds into a granite square. Its left edge curls into a gold triangle. The base of the triangle becomes a jewel that repeats inward. Let the camera rest before it draws back. | How far in would we have to go to reach the center? |
| 13–15 | 2:45 | The original view returns. Red bubbles jostle in Mind. A tremor clouds Mind, Life, Matter and finally Energy. Finding ourselves and meditation follow. | When did you first feel the whole picture change? |
| 16 | 3:33 | Allow three breaths for zazen. Each outbreath gives the thread more room. 解脱, 心身脱落 and 放下着 appear as the loops settle. | What is left after all that unwinding? |
| 17 | 4:04 | Tip the upper crossings toward the viewer. At 90°, follow one drop from the upper right to Energy, up through Matter and Life to Mind, then down through the same phases and out at the upper left. | Where did it ever leave the whole? |
| 18–20 | 4:30 | The whole, polishing the mirror and just sitting, 只管打坐. The original view returns. | What do you see now? |

**Right arrow** plays the next movement and holds its shape. **Left arrow** returns to the preceding settled view. **Space** plays, pauses or resumes. The current keeps moving in a held view, while Pause freezes the water too. The speed button cycles through 1×, 1.5×, 2×, 0.5× and 0.75×.

**C** opens Chapters. **N** opens the note for this step. **H** clears the interface for projection. Tap the picture or press H to restore it. **F** toggles fullscreen where supported. **Home** returns to the opening. With reduced motion enabled, selecting a step goes straight to its settled view. Play still runs the full sequence.

On Steps 10–13 and 16, drag **Time** to revisit a particular moment. Step 17 has a **Tilt** control instead. Keep it at 90° for at least eleven seconds to see the drop complete its journey. A direct link opens a settled pose. Press **R** to replay the step.

- [The figure](./?step=inheritance)
- [A Tour of Hell](./?step=hell)
- [A Tour of Heaven](./?step=heaven)
- [The tremor](./?step=suffering)
- [The front](./?step=perspective&angle=0), [the turn](./?step=perspective&angle=60) and [the side](./?step=perspective&angle=90)

To make a single-file classroom copy, run the following command from the repository root with a new output filename.

```sh
python3 tools/export_ontograph.py Ontograph-Alt.html
```

## How the animation works

- `thread.js` samples one open curve. The two arms project onto complementary halves of nested loops. Mind’s frontal diameter is two thirds of its original size. Each apparent crossing has distinct depths. The camera tips the same four pairs of arcs through 90°. Canvas y points down, so at 90° the original y coordinate becomes distance from the viewer, while increasing depth goes up. The free leads rise on opposite sides of the helix.
- `score.js` holds the captions, teaching notes, timing and camera movements. The outward tremor takes 17 seconds. During zazen each breath has a 2.6-second expansion and a 3.9-second release.
- `sitting.js` draws an original translucent contour. The seated posture, folded legs and oval of the thumbs draw on the illustrations in [Sōtō Zen’s guide to zazen, sections 4–6](https://www.sotozen.com/eng/library/leaflet/practice/pdf/practice_of_zazen.pdf). The player does not load the guide.
- `mind.js` replaces a span of the projected Mind curve with two tangent shoulders and an open turn. The next fold takes its span from the previous one. Returning the borrowed arc removes the fold. Contact between neighboring folds changes their contours, and the position of each one is a function of elapsed time so the camera can retrace the journey.
- `jewel.js` uses the normals of that same curve to build tapered stone and gold bevels. Facets fill the jewel as the last fold becomes round. Each smaller ring rotates relative to the last, down to the pixel limit.
- `fountain.js` animates color, champagne highlights and moving drops along the thread. `space.js` caches the layered sky and curved horizon, then animates the blue grid, nearby stars and rotating octahedra. `player.js` handles playback, notes and projection.

After the repository’s Playwright setup, run `npx playwright test tests/browser/ontograph-alt.spec.js`. The tests cover framing, projection, phase order, both tours, path continuity at each fold, timing, the tremor, three breaths, playback and narrow screens.
