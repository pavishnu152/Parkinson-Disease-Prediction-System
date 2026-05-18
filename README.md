<<<<<<< HEAD
﻿# Dual-Modality Parkinson Detection (MRI + Handwriting)

This project provides a CPU-friendly research pipeline for Parkinson detection using two imaging modalities:
- Brain MRI scans (CNN)
- Handwriting images (CNN + BiGRU)

The system trains independent models for each modality, then fuses their probabilities for a final decision.

## Project Structure

```text
parkinson_project/
├ dataset/
│  ├ mri/
│  │  ├ Healthy/
│  │  └ Parkinson/
│  └ handwriting/
│     ├ Healthy/
│     └ Parkinson/
│
├ src/
│  ├ train_mri_model.py
│  ├ train_handwriting_model.py
│  ├ fusion_model.py
│  ├ predict_mri.py
│  ├ predict_handwriting.py
│  └ utils.py
│
├ models/
│  ├ mri_model.h5
│  └ handwriting_model.h5
│
├ app/
│  ├ main.py
│  ├ templates/index.html
│  └ static/
│     ├ style.css
│     └ script.js
│
├ requirements.txt
└ README.md
```

## Dataset Preparation

### MRI dataset
Place MRI images in:
- `dataset/mri/Healthy/`
- `dataset/mri/Parkinson/`

### Handwriting dataset
Place handwriting images in:
- `dataset/handwriting/Healthy/`
- `dataset/handwriting/Parkinson/`

Example:

```text
dataset/
  mri/
    Healthy/
      img_001.png
    Parkinson/
      img_101.png
  handwriting/
    Healthy/
      sample_001.png
    Parkinson/
      sample_101.png
```

Notes:
- Keep class names exactly `Healthy` and `Parkinson`.
- Input images are resized to `224x224` during training/inference.
- For handwriting, if your dataset is nested (for example `spiral/.../healthy` and `wave/.../parkinson`), the trainer auto-prepares a temporary merged dataset at `dataset/handwriting_prepared/`.

## Environment Setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Training Commands

### 1) Train MRI CNN model

```bash
python src/train_mri_model.py
```

Outputs:
- `models/mri_model.h5`
- `models/mri_accuracy.png`
- `models/mri_loss.png`

### 2) Train handwriting CNN + BiGRU model

```bash
python src/train_handwriting_model.py
```

Outputs:
- `models/handwriting_model.h5`
- `models/handwriting_accuracy.png`
- `models/handwriting_loss.png`

## Prediction Commands

### MRI-only prediction

```bash
python src/predict_mri.py --image path_to_mri_image
```

### Handwriting-only prediction

```bash
python src/predict_handwriting.py --image path_to_handwriting_image
```

Each script returns:
- `Prediction: Healthy/Parkinson`
- `Confidence: XX.XX %`
- Raw Parkinson probability

## Fusion Command

Fuse two probabilities:

```bash
python src/fusion_model.py --mri-probability 0.72 --handwriting-probability 0.61
```

Fusion rule:

```text
final_score = (mri_probability + handwriting_probability) / 2
if final_score > 0.5 -> Parkinson
else -> Healthy
```

## Run FastAPI Web App

```bash
python -m uvicorn app.main:app --reload
```

Open:
- `http://127.0.0.1:8000`

Web app features:
- Upload MRI image
- Upload handwriting image
- MRI prediction + confidence
- Handwriting prediction + confidence
- Final fused prediction + confidence

## CPU-Only Execution

The project is configured for CPU usage:
- `tensorflow-cpu` dependency
- runtime CPU-only configuration in scripts/app

## Backward Compatibility

Legacy scripts are retained as wrappers:
- `python src/train_model.py` -> MRI training
- `python src/predict_image.py --image ...` -> MRI prediction
=======
# Parkinson-Disease-Prediction-System
>>>>>>> 6a422ff2de21013bd047f8e8786c92216f53d2ec
