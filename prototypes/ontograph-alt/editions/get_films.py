#!/usr/bin/env python3
"""Save the selected original MP4s from GitHub, or reassemble a local media checkout."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import tempfile
from urllib.request import urlopen

WEB = "https://twigzistence.shunryugarvey.com/ontograph-alt/editions/"
REPO = "shunryu999/TheGraph"


def catalogue():
    local = Path(__file__).with_name("media.json")
    if local.exists():
        return json.loads(local.read_text(encoding="utf-8"))
    with urlopen(WEB + "media.json", timeout=60) as src:
        return json.load(src)


def restore(movie, commit, output, parts_root):
    name = movie["name"]
    if Path(name).name != name or not name.endswith(".mp4"):
        raise ValueError("Invalid film name")
    output.mkdir(parents=True, exist_ok=True)
    dest = output / name
    if dest.exists():
        with dest.open("rb") as fp:
            check = sha256()
            for block in iter(lambda: fp.read(1024 * 1024), b""):
                check.update(block)
        if check.hexdigest() == movie["sha256"]:
            print("Already verified", dest)
            return
        raise FileExistsError(f"{dest} exists with different contents")
    url = f"https://raw.githubusercontent.com/{REPO}/{commit}/"
    check = sha256()
    with tempfile.TemporaryDirectory(dir=output) as folder:
        temp = Path(folder) / "download"
        with temp.open("wb") as fp:
            for part in movie["parts"]:
                path = part["path"]
                if not path.startswith("media/ontograph-alt/") or ".." in path.split("/"):
                    raise ValueError("Invalid media path")
                if parts_root:
                    buf = (parts_root / path).read_bytes()
                else:
                    with urlopen(url + path, timeout=120) as src:
                        buf = src.read(part["bytes"] + 1)
                if len(buf) != part["bytes"] or sha256(buf).hexdigest() != part["sha256"]:
                    raise ValueError(f"Incomplete or incorrect part {path}")
                fp.write(buf)
                check.update(buf)
        if check.hexdigest() != movie["sha256"] or temp.stat().st_size != movie["bytes"]:
            raise ValueError(f"Incorrect film checksum for {name}")
        temp.rename(dest)
    print("Saved and verified", dest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Film IDs, e.g. v31-film v31-tours")
    parser.add_argument("--all", action="store_true", help="Restore every film and clip")
    parser.add_argument("--output", type=Path, default=Path("films"))
    parser.add_argument("--parts-root", type=Path, help="Root of an ontograph-alt-media checkout")
    args = parser.parse_args()
    data = catalogue()
    films = {f["id"]: f for f in data["files"]}
    if not args.ids and not args.all:
        for key, f in films.items():
            print(f"{key:<15} {f['bytes'] / 1e6:>6.1f} MB  {f['name']}")
        return
    for key in args.ids:
        if key not in films:
            parser.error(f"Unknown film {key}")
    for key in (films if args.all else args.ids):
        restore(films[key], data["commit"], args.output, args.parts_root)


if __name__ == "__main__":
    main()
