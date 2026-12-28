# Ontograph-Alt · Three versions of one lesson

[Teach the current edition](https://twigzistence.shunryugarvey.com/ontograph-alt/) · [Play, compare or download the four cuts](https://twigzistence.shunryugarvey.com/ontograph-alt/editions/) · [Read the current transcript](Ontograph-Alt-v3.1.md)

Follow the line from the lower right. Energy folds into Matter, Life and Mind. When the drawing tips forward, trace the same line all the way back out. The film is silent so the teacher can speak, ask a question or wait.

[![Your inheritance. The crossing rests at the base of the spine and Mind is open around the head.](frames/inheritance.jpg)](https://twigzistence.shunryugarvey.com/ontograph-alt/?step=inheritance)

## The record of 28 December 2026

The three designs survive in four playable cuts. Each HTML file contains its own styles, scripts and drawing assets. Download it and open it in a browser to teach offline. The source links preserve the modular files, credits and original notes for each cut.

| Cut | Duration | Classroom copy | Text and timed captions | Source |
| --- | --- | --- | --- | --- |
| v1.0 · One moving thread | 3:04.4 | [HTML](Ontograph-Alt-v1.0.html) | [Transcript](Ontograph-Alt-v1.0.md) · [VTT](Ontograph-Alt-v1.0.vtt) · [SRT](Ontograph-Alt-v1.0.srt) | [f11a1cb](https://github.com/shunryu999/TheGraph/tree/f11a1cb4c280a5d0f713375bc984108b43e4b697/prototypes/ontograph-alt) |
| v2.0 · The returning helix | 3:22.7 | [HTML](Ontograph-Alt-v2.0.html) | [Transcript](Ontograph-Alt-v2.0.md) · [VTT](Ontograph-Alt-v2.0.vtt) · [SRT](Ontograph-Alt-v2.0.srt) | [ba4ec84](https://github.com/shunryu999/TheGraph/tree/ba4ec84b483b2e9a5a985e729e3c9906789fc53e/prototypes/ontograph-alt) |
| v3.0 · The two tours | 5:03.0 | [HTML](Ontograph-Alt-v3.0.html) | [Transcript](Ontograph-Alt-v3.0.md) · [VTT](Ontograph-Alt-v3.0.vtt) · [SRT](Ontograph-Alt-v3.0.srt) | [a7b5b21](https://github.com/shunryu999/TheGraph/tree/a7b5b21501ba1b996ffd0cabefaca2e4c4a9cea6/prototypes/ontograph-alt) |
| v3.1 · The living thread | 5:03.0 | [HTML](Ontograph-Alt-v3.1.html) | [Transcript](Ontograph-Alt-v3.1.md) · [VTT](Ontograph-Alt-v3.1.vtt) · [SRT](Ontograph-Alt-v3.1.srt) | [dbc793f](https://github.com/shunryu999/TheGraph/tree/dbc793fae3f878667b702e9708061e61dd1a08a4/prototypes/ontograph-alt) |

1. **The fountain · v1.0.** A champagne thread on black changes its shape like water. This cut contains the original breaking point and the Holbein perspective study. The painting credit is in the [original notes](https://github.com/shunryu999/TheGraph/blob/f11a1cb4c280a5d0f713375bc984108b43e4b697/prototypes/ontograph-alt/README.md).
2. **The returning helix · v2.0.** Phase colors separate Energy, Matter, Life and Mind. Agitation spreads through the folds. Three breaths restore symmetry. The side view shows the journey back through the same four phases, with Mind below and both free ends on the right.
3. **Inside Mind · v3.0 and v3.1.** The camera follows each new fold. A seated figure, the Six Realms and two tours locate the lesson in human experience. Mind rises to the top as the drawing tips forward. In the approved v3.1 cut, each bubble and each geometric enclosure folds from the parent line. The return strand now leaves at the upper left.

## Films and clips

The [film archive](https://twigzistence.shunryugarvey.com/ontograph-alt/editions/) includes all four full films, the Step 17 clips for v2.0, v3.0 and v3.1, and the two tours together for v3.1. Select **Load film** or **Load clip** and then **Save MP4**. Each download verifies its parts before playback. All eight movies are silent 1920 × 1080 H.264 at 30 frames per second. The full films include twenty chapter markers and visible captions. The VTT and SRT files supply the same words separately for editing or accessibility.

The [media branch](https://github.com/shunryu999/TheGraph/tree/ontograph-alt-media/media/ontograph-alt/) holds the numbered parts, keeping the website small. [media.json](media.json) pins their commit and records the byte counts and SHA-256 digests of each part and complete film. The [checksums](SHA256SUMS) here cover the small archive files.

From the repository root, run the downloader with Python 3 to list the files, save the approved cut and its clips, or save all eight movies.

```sh
python3 prototypes/ontograph-alt/editions/get_films.py
python3 prototypes/ontograph-alt/editions/get_films.py v31-film v31-tours v31-step17
python3 prototypes/ontograph-alt/editions/get_films.py --all
```

By default the files go into `films/`. To read a local checkout of the media branch, add `--parts-root /path/to/checkout`. The downloader checks the completed files and leaves existing files with different contents untouched.

### How the films were preserved

The v1.0 film and the three approved v3.1 movies are the original exports. The v2.0 film and clip were remuxed from the saved video streams without re-encoding. The v3.0 film and Step 17 clip were rendered again from the saved source. The v3.0 film matches the earlier 9,090 frames in duration and has the same chapter boundaries. Its encoded bytes differ from the first export. The four HTML editions are independent of the movies.

[Original merge, PR #15](https://github.com/shunryu999/TheGraph/pull/15) · [Teaching and player controls](../README.md)
