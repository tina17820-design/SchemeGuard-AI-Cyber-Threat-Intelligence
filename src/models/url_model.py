# Location: src/models/url_model.py
# SVM-based phishing URL detector

import numpy as np
import pandas as pd
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
from src.utils.constants import RANDOM_STATE, URL_MODEL_PATH
from src.utils.helpers import save_model, load_model, get_logger
from src.preprocessing.url_features import extract_url_features

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# Model definition
# ---------------------------------------------------------------------------

def build_url_model() -> Pipeline:
    """
    SVM with StandardScaler in a pipeline.
    Scaling is critical for SVM performance.
    """
    return Pipeline([
        ("scaler", StandardScaler()),
        ("svm", SVC(
            kernel="rbf",
            C=10,
            gamma="scale",
            probability=True,        # needed for predict_proba
            class_weight="balanced",
            random_state=RANDOM_STATE,
        )),
    ])

# ---------------------------------------------------------------------------
# Train
# ---------------------------------------------------------------------------

def train_url_model(X_train: np.ndarray, y_train: np.ndarray,
                    save_path: str = URL_MODEL_PATH):
    """
    Train the phishing URL detector.

    Args:
        X_train:   Feature matrix (54 URL features per row)
        y_train:   Labels (0 = legitimate, 1 = phishing)
        save_path: Where to save .pkl file

    Returns:
        Trained Pipeline
    """
    logger.info("Training URL phishing detection model...")
    model = build_url_model()
    model.fit(X_train, y_train)
    save_model(model, save_path)
    logger.info("URL model training complete.")
    return model

# ---------------------------------------------------------------------------
# Evaluate
# ---------------------------------------------------------------------------

def evaluate_url_model(model, X_test: np.ndarray, y_test: np.ndarray) -> dict:
    y_pred = model.predict(X_test)
    metrics = {
        "accuracy":  round(accuracy_score(y_test, y_pred) * 100, 2),
        "precision": round(precision_score(y_test, y_pred, zero_division=0) * 100, 2),
        "recall":    round(recall_score(y_test, y_pred, zero_division=0) * 100, 2),
        "f1_score":  round(f1_score(y_test, y_pred, zero_division=0) * 100, 2),
    }
    logger.info(f"URL Model Results: {metrics}")
    print(classification_report(y_test, y_pred, target_names=["Legitimate", "Phishing"]))
    return metrics

# ---------------------------------------------------------------------------
# Predict
# ---------------------------------------------------------------------------

def predict_url(url: str, model=None) -> dict:
    """
    Predict if a URL is phishing.

    Args:
        url:   Raw URL string
        model: Loaded model (loads from disk if None)

    Returns:
        {
          "url": str,
          "is_phishing": bool,
          "phishing_probability": float,
          "safe_probability": float,
          "features_extracted": int
        }
    """
    if model is None:
        model = load_model(URL_MODEL_PATH)
        if model is None:
            return {"error": "URL model not found. Run training first."}

    features_dict = extract_url_features(url)
    features      = np.array(list(features_dict.values())).reshape(1, -1)

    proba         = model.predict_proba(features)[0]
    phish_prob    = float(proba[1])
    safe_prob     = float(proba[0])

    return {
        "url":                   url,
        "is_phishing":           phish_prob > 0.5,
        "phishing_probability":  round(phish_prob, 4),
        "safe_probability":      round(safe_prob, 4),
        "features_extracted":    len(features_dict),
    }