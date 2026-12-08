from index import summary_path
import json
from pathlib import Path

from fastapi import FastAPI

app = FastAPI()

# read the precomputed segment stats saved next to this file
summary_path = Path(__file__).with_name("segment_summary.json")


# expose customer segment summaries over GET /segments
@app.get("/segments")
def get_segments():
    return json.loads(summary_path.read_text(encoding="utf-8"))