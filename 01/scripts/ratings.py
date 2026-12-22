"""Build the personal-use IMDb snapshot from the official ratings download."""
import gzip
import json
import sys
import tempfile
from email.utils import parsedate_to_datetime
from pathlib import Path
from subprocess import run

root = Path(__file__).resolve().parents[1]
url = "https://datasets.imdbws.com/title.ratings.tsv.gz"


def import_scores(source, date):
    titles = json.loads((root / "catalog.json").read_text())["titles"]
    wanted = {title["imdb"] for title in titles.values()}
    scores = {}
    with gzip.open(source, "rt") as lines:
        for line in lines:
            key, score, _votes = line.split()
            if key in wanted:
                scores[key] = float(score)
    if not scores:
        raise ValueError("No catalog titles found in the ratings file.")
    snapshot = {"date": date, "scores": scores}
    (root / "ratings.local.json").write_text(json.dumps(snapshot, indent=2) + "\n")
    print(f"Found {len(scores)} IMDb scores for {len(titles)} titles on {date}.")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        data = Path(tmp) / "ratings.gz"
        headers = Path(tmp) / "headers"
        if len(sys.argv) == 3:
            data, headers = map(Path, sys.argv[1:])
        else:
            run(["curl", "-fsSL", "-D", headers, "-o", data, url], check=True)
        modified = [line.split(":", 1)[1].strip() for line in headers.read_text().splitlines()
                    if line.lower().startswith("last-modified:")][-1]
        import_scores(data, parsedate_to_datetime(modified).date().isoformat())
