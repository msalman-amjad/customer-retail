import json
import os
from contextlib import asynccontextmanager
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from threadpoolctl import threadpool_limits

ROOT = Path(__file__).resolve().parent


class CustomerMetrics(BaseModel):
    recency_days: int = Field(ge=0, le=36500)
    order_count: int = Field(ge=1, le=1000000)
    total_spend: float = Field(gt=0, le=1000000000, allow_inf_nan=False)


class Prediction(BaseModel):
    cluster: int
    segment: str


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.segments = json.loads((ROOT / "segment_summary.json").read_text(encoding="utf-8"))
    app.state.bundle = joblib.load(ROOT / "retail_model.joblib")
    with threadpool_limits(limits=1):
        yield


app = FastAPI(
    title="Retail Lens API",
    description="Customer segmentation with RFM features and a fitted K-Means model.",
    version="1.0.0",
    lifespan=lifespan,
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip().rstrip("/") for origin in origins.split(",") if origin.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/segments")
def get_segments(request: Request):
    return request.app.state.segments


@app.post("/predict", response_model=Prediction)
def predict(customer: CustomerMetrics, request: Request):
    bundle = request.app.state.bundle
    features = pd.DataFrame(
        [{
            "Recency": customer.recency_days,
            "Monetory": customer.total_spend,
            "frequency": customer.order_count,
        }],
        columns=bundle["feature_columns"],
    )
    scaled = bundle["scaler"].transform(features)
    cluster = int(bundle["model"].predict(scaled)[0])
    return Prediction(cluster=cluster, segment=bundle["segment_names"][cluster])
