# Ontograph: every version

The Ontograph animation (roadmap #24) went through three major versions on 28 December 2026. Each folder here holds one version exactly as it stood in the commit named: the page (`index.html`), its notes (`README.md`) and stills.

A version is major when the line itself was rebuilt, and minor when the look or the material around it changed.

| Version | Time (JST) | What it was | Steps | Commit |
|---|---|---|---|---|
| [1.0](1.0/) | 12:01 | **The first draft.** A pale line of water on dark paper. Loops nested on one shared pinch, a knot, and a perspective lesson after Holbein's *Ambassadors*. | 16 | `d67886c` |
| [2.0](2.0/) | 18:16 | **The folded band.** The line rebuilt as a twisted rubber band, with a crossing between levels, and as a double helix from the side. Spectrum colors, and a neon look from 1990s computer films. | 15 | `d3a86bd` |
| [2.1](2.1/) | 19:06 | The same line redrawn as a measured diagram, in the manner of a planetarium film. It tips forward a quarter turn, with Mind uppermost. | 15 | `02fd56b` |
| [2.2](2.2/) | 19:44 | The Big Bang opens it, and a scale chart of the universe fills in beside it. | 16 | `bd695b0` |
| [3.0](3.0/) | 21:38 | **The seventeen steps.** One continuous line that can fold any part of itself. The view goes into each loop. A meditator, tours of hell and heaven, the brush circle, the standing helix. | 17 | `a053f46` |

## Opening one

Serve the repository (`python3 -m http.server 8000`) and open, for example, `http://localhost:8000/versions/ontograph/2.0/`. Each is one HTML file with no build step.

Only the current version is published, at `/ontograph/`, from [`prototypes/ontograph/`](../../prototypes/ontograph/). Nothing in this folder goes to the site.

## Stills

- 1.0 to 2.2 have one sheet each, `stills.jpg`.
- 3.0 has one sheet for each step, in [`3.0/stills/`](3.0/stills/), with the text hidden.

## Adding a version

When the published page changes, copy `prototypes/ontograph/index.html` and its `README.md` into a new folder and add a row above. Do not edit the older folders.
