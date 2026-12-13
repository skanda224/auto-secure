
from pathlib import Path

import joblib
import numpy as np
import pandas as pd


# ==========================================
# 1. MODEL DIRECTORY
# ==========================================

MODEL_DIR = (
    Path(__file__).resolve().parents[1]
    / "models"
    / "trained"
)


# ==========================================
# 2. LOAD TRAINED MODELS
# ==========================================

feature_names = joblib.load(
    MODEL_DIR / "feature_names.pkl"
)

scaler = joblib.load(
    MODEL_DIR / "scaler.pkl"
)

models = {
    "random_forest": joblib.load(
        MODEL_DIR / "random_forest.pkl"
    ),

    "decision_tree": joblib.load(
        MODEL_DIR / "decision_tree.pkl"
    ),

    "logistic_regression": joblib.load(
        MODEL_DIR / "logistic_regression.pkl"
    )
}


# ==========================================
# 3. PREPARE FEATURES
# ==========================================

def prepare_features(flow):

    if not isinstance(flow, dict):
        raise ValueError("Flow must be a dictionary")

    missing = [
        name for name in feature_names
        if name not in flow
    ]

    if missing:
        raise ValueError(
            f"Missing features: {missing}"
        )

    try:
        values = [
            float(flow[name])
            for name in feature_names
        ]

    except (TypeError, ValueError):
        raise ValueError(
            "All network-flow features must be numeric"
        )

    features = pd.DataFrame(
        [values],
        columns=feature_names
    )

    if not np.isfinite(features.to_numpy()).all():
        raise ValueError(
            "Features contain invalid numeric values"
        )

    return features


# ==========================================
# 4. PREDICT USING ALL THREE MODELS
# ==========================================

def predict_all(flow):

    raw_features = prepare_features(flow)

    scaled_features = scaler.transform(raw_features)

    results = {}

    for model_name, model in models.items():

        if model_name == "logistic_regression":
            model_features = scaled_features
        else:
            model_features = raw_features

        prediction = int(
            model.predict(model_features)[0]
        )

        probabilities = model.predict_proba(
            model_features
        )[0]

        attack_index = list(model.classes_).index(1)

        attack_probability = float(
            probabilities[attack_index]
        )

        results[model_name] = {
            "prediction": prediction,
            "classification": (
                "Attack" if prediction == 1
                else "Benign"
            ),
            "attack_probability": round(
                attack_probability, 4
            )
        }

    return results
