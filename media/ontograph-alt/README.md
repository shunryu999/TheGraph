# Ontograph-Alt · Film masters

[Watch or save the films](https://twigzistence.shunryugarvey.com/ontograph-alt/editions/) · [Open the version index and transcripts](https://github.com/shunryu999/TheGraph/tree/main/prototypes/ontograph-alt/editions) · [Check the complete files](SHA256SUMS)

This branch stores four silent films and four excerpts as numbered, byte-for-byte parts. The website assembles the requested movie in your browser. Keep this branch available for future downloads. The copy on main pins the media commit.

| Cut | Film | Excerpts |
| --- | --- | --- |
| [v1.0](v1.0/) | 3:04.4 | |
| [v2.0](v2.0/) | 3:22.7 | Step 17 |
| [v3.0](v3.0/) | 5:03.0 | Step 17 |
| [v3.1](v3.1/) | 5:03.0 | Tours of Hell and Heaven, Step 17 |

For the full archive, use the [Python downloader](https://github.com/shunryu999/TheGraph/blob/main/prototypes/ontograph-alt/editions/get_films.py) from main with `--all`. Add `--parts-root /path/to/this/checkout` for a local copy. No additional packages are needed.

To assemble the approved film manually, work from this directory in a checkout of this branch. Concatenate the numbered parts in ascending order.

```sh
cat v3.1/Ontograph-Alt-v3.1.mp4.??? > Ontograph-Alt-v3.1.mp4
grep '  Ontograph-Alt-v3.1.mp4$' SHA256SUMS | shasum -a 256 -c -
```

The v1.0 and v3.1 exports are original files. The v2.0 files were remuxed from saved streams. The two v3.0 movies were rendered again from the archived source. See the version index for details.
