# Ontograph-Alt

A teaching companion to the [Ontograph plates](../ontograph-plates/). The Phylograph traces evolution. This piece follows the other movement, **involution**. Twenty stops take about three minutes in continuous play. The animation is silent so the teacher can speak over it.

Open `index.html` directly, or serve the repository and visit [the local prototype](http://localhost:8000/prototypes/ontograph-alt/). It needs no libraries, font downloads or server requests at runtime. The Pages workflow picks it up at `/ontograph-alt/` after merge. The original plates and their generator are unchanged.

## Leading a session

| Stops | Movement | A question to hold |
| --- | --- | --- |
| 01–05 | Involution, Energy, Matter, Life, Mind | Follow the strand coming from the lower right. Where did the new loop come from? |
| 06–10 | Mind sees Mind, six realms, suffering, the possible break, finding ourselves | Can we see the world we have made while we are inside it? |
| 11–13 | Meditation on an object, zazen, letting go | What unwinds? Count the folds that remain. |
| 14–15 | Holbein and anamorphosis | What changes when we move to the right? |
| 16–18 | Practice, one thread, the whole | Do the apparent crossings survive a quarter turn? |
| 19–20 | Polishing the mirror, just sitting | Can the fountain run freely without adding another turn? |

**Right arrow** plays the next movement and holds its shape. **Left arrow** returns to the previous settled view. **Space** plays continuously or freezes playback. The dots and **Chapters** jump to an individual movement. **R** replays a movement, and the speed control cycles through 1×, 1.5×, 2×, 0.5× and 0.75×. With reduced motion enabled, choosing a stop presents its settled view. Play still offers the full animation.

**N** opens the current teaching note. **C** opens the chapter list. **H** hides the interface. Tap the picture or press H to restore it. **F** toggles fullscreen where supported. Use **Home** to reset. At the painting and the 90° reveal, the slider holds any intermediate viewpoint. Try [the turn at 60°](./?step=perspective&angle=60) or [the painting](./?step=ambassadors).

For travel, make a single-file classroom copy from the repository root. Choose a new output filename.

```sh
python3 tools/export_ontograph.py Ontograph-Alt.html
```

## What moves

* `thread.js` samples one open curve. A fold grows out of the outgoing part of the preceding turn. At rest the circular parts have unit radius and successive crowns lie at increasing depth. The short bends join the leads to the turns. Their frontal crossing has two distinct depths.
* Through the reveal the geometry is fixed. A camera rotates forward about the horizontal axis. The viewing distance increases to an orthographic side view, where the four spans are equal and depth increases along the wire. Framing keeps the turns on screen. The red bead follows the thread.
* `fountain.js` draws fine filaments, short highlights and moving drops along that curve. The dark ground and vermilion accent come from the book. The moving water and near-circular turns are specific to this alternate drawing.
* `score.js` holds the timing, captions and teaching notes. The rosette is a schematic reading of 六道輪廻 with 心 at its center. The break is a possible outcome. The next stop backs up to the unbroken knot. Zazen releases the additional turns while leaving Energy, Matter, Life and Mind intact.
* `player.js` handles playback, slides between viewpoints of the same painting and supports direct links by cue ID. Upward and downward extensions are left for a later study.

## Image and tests

Hans Holbein the Younger, *The Ambassadors*, 1533, [National Gallery, London, NG1314](https://www.nationalgallery.org.uk/paintings/hans-holbein-the-younger-the-ambassadors). The local JPEG is a 1000 × 986 rendition of the [public-domain reproduction via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Holbein-ambassadors.jpg), sourced there to the Web Gallery of Art. The oblique view applies a projective transformation to the full painting. The framing approximates the optical effect in a browser.

After the repository's normal Playwright setup, run `npx playwright test tests/browser/ontograph-alt.spec.js`. The checks cover the shape and depth of the thread, the temporary break, the four remaining folds, controls, the painting and a narrow-screen view.
