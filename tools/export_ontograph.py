"""Bundle the Ontograph-Alt teaching edition for use without a web server."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "prototypes" / "ontograph-alt"


def bundle():
    html = (SOURCE / "index.html").read_text(encoding="utf-8")
    css = (SOURCE / "style.css").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
    for name in ("thread", "score", "fountain", "player"):
        code = (SOURCE / f"{name}.js").read_text(encoding="utf-8")
        html = html.replace(f'<script src="{name}.js"></script>', f"<script>{code}</script>")
    art = b64encode((SOURCE / "ambassadors.jpg").read_bytes()).decode("ascii")
    html = html.replace('src="ambassadors.jpg"', f'src="data:image/jpeg;base64,{art}"')
    if "<script src" in html or 'rel="stylesheet"' in html or 'src="ambassadors.' in html:
        raise ValueError("An external resource remains in the teaching edition")
    return html


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    with args.output.open("x", encoding="utf-8") as handle:
        handle.write(bundle())
    print(args.output)
