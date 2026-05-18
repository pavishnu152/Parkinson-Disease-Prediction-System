"""FastAPI web app for dual-modality Parkinson detection (MRI + handwriting).

Run with:
python -m uvicorn app.main:app --reload
"""

from __future__ import annotations

import os
from pathlib import Path

os.environ.setdefault("CUDA_VISIBLE_DEVICES", "-1")

from fastapi import FastAPI, File, Request, UploadFile
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from tensorflow.keras.models import load_model

from src.utils import configure_cpu_only, fusion_from_probabilities, preprocess_image_bytes, probability_to_prediction

app = FastAPI(title="Dual-Modality Parkinson Detection")
templates = Jinja2Templates(directory=str(Path(__file__).resolve().parent / "templates"))

PROJECT_ROOT = Path(__file__).resolve().parent.parent
MRI_MODEL_PATH = PROJECT_ROOT / "models" / "mri_model.h5"
HANDWRITING_MODEL_PATH = PROJECT_ROOT / "models" / "handwriting_model.h5"
LEGACY_MRI_MODEL_PATH = PROJECT_ROOT / "models" / "parkinson_mri_model.h5"

mri_model = None
handwriting_model = None


@app.on_event("startup")
def load_trained_models() -> None:
    global mri_model, handwriting_model

    configure_cpu_only()

    if MRI_MODEL_PATH.exists():
        mri_model = load_model(MRI_MODEL_PATH)
    elif LEGACY_MRI_MODEL_PATH.exists():
        mri_model = load_model(LEGACY_MRI_MODEL_PATH)
    else:
        mri_model = None

    handwriting_model = load_model(HANDWRITING_MODEL_PATH) if HANDWRITING_MODEL_PATH.exists() else None


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request, "result": None})


@app.post("/predict", response_class=HTMLResponse)
async def predict(
    request: Request,
    mri_file: UploadFile = File(...),
    handwriting_file: UploadFile = File(...),
):
    if mri_model is None or handwriting_model is None:
        missing_models = []
        if mri_model is None:
            missing_models.append("models/mri_model.h5")
        if handwriting_model is None:
            missing_models.append("models/handwriting_model.h5")

        return templates.TemplateResponse(
            "index.html",
            {
                "request": request,
                "result": {
                    "error": "Missing model file(s): "
                    + ", ".join(missing_models)
                    + ". Train models first using src/train_mri_model.py and src/train_handwriting_model.py.",
                },
            },
        )

    mri_bytes = await mri_file.read()
    handwriting_bytes = await handwriting_file.read()

    mri_tensor = preprocess_image_bytes(mri_bytes)
    handwriting_tensor = preprocess_image_bytes(handwriting_bytes)

    mri_probability = float(mri_model.predict(mri_tensor, verbose=0)[0][0])
    handwriting_probability = float(handwriting_model.predict(handwriting_tensor, verbose=0)[0][0])

    mri_result = probability_to_prediction(mri_probability)
    handwriting_result = probability_to_prediction(handwriting_probability)
    fusion_result = fusion_from_probabilities(mri_probability, handwriting_probability)

    return templates.TemplateResponse(
        "index.html",
        {
            "request": request,
            "result": {
                "mri": mri_result,
                "handwriting": handwriting_result,
                "fusion": fusion_result,
            },
        },
    )
