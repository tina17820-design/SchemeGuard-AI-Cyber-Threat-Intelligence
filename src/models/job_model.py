# Location: src/models/job_model.py
# Random Forest + XGBoost ensemble for fake job detection

import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.svm import SVC
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
from src.utils.constants import RANDOM_STATE, JOB_MODEL_PATH
from src.utils.helpers import save_model, load_model, get_logger

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# Model definitions
# ---------------------------------------------------------------------------

def build_random_forest() -> RandomForestClassifier:
    return RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight="balanced",   # handles class imbalance
        random_state=RANDOM_STATE,
        n_jobs=-1,
    )

def build_xgboost() -> XGBClassifier:
    return XGBClassifier(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=10,       # handles class imbalance
        random_state=RANDOM_STATE,
        use_label_encoder=False,
        eval_metric="logloss",
        verbosity=0,
    )

def build_ensemble() -> VotingClassifier:
    """Soft voting ensemble of Random Forest + XGBoost."""
    rf  = build_random_forest()
    xgb = build_xgboost()
    return VotingClassifier(
        estimators=[("rf", rf), ("xgb", xgb)],
        voting="soft",
        weights=[1, 1],
    )

# ---------------------------------------------------------------------------
# Train
# ---------------------------------------------------------------------------

def train_job_model(X_train: np.ndarray, y_train: np.ndarray,
                    save_path: str = JOB_MODEL_PATH):
    """
    Train the ensemble job fraud detector.

    Args:
        X_train:   Feature matrix (TF-IDF + engineered features)
        y_train:   Labels (0 = genuine, 1 = fake)
        save_path: Where to save the .pkl file

    Returns:
        Trained VotingClassifier
    """
    logger.info("Training job fraud detection model...")
    model = build_ensemble()
    model.fit(X_train, y_train)
    save_model(model, save_path)
    logger.info("Job model training complete.")
    return model

# ---------------------------------------------------------------------------
# Evaluate
# ---------------------------------------------------------------------------

def evaluate_model(model, X_test: np.ndarray, y_test: np.ndarray) -> dict:
    """Evaluate model and return metrics dict."""
    y_pred = model.predict(X_test)
    metrics = {
        "accuracy":  round(accuracy_score(y_test, y_pred) * 100, 2),
        "precision": round(precision_score(y_test, y_pred, zero_division=0) * 100, 2),
        "recall":    round(recall_score(y_test, y_pred, zero_division=0) * 100, 2),
        "f1_score":  round(f1_score(y_test, y_pred, zero_division=0) * 100, 2),
    }
    logger.info(f"Job Model Results: {metrics}")
    print(classification_report(y_test, y_pred, target_names=["Genuine", "Fake"]))
    return metrics

# ---------------------------------------------------------------------------
# Predict
# ---------------------------------------------------------------------------

def predict_job(features: np.ndarray, model=None) -> dict:
    """
    Predict if a job posting is fake.

    Args:
        features: Feature vector (1D numpy array or 2D row)
        model:    Loaded model (loads from disk if None)

    Returns:
        {"is_fake": bool, "fake_probability": float, "genuine_probability": float}
    """
    if model is None:
        model = load_model(JOB_MODEL_PATH)
        if model is None:
            return {"error": "Job model not found. Run training first."}

    if features.ndim == 1:
        features = features.reshape(1, -1)

    proba      = model.predict_proba(features)[0]
    fake_prob  = float(proba[1])
    genuine_prob = float(proba[0])

    return {
        "is_fake":            fake_prob > 0.5,
        "fake_probability":   round(fake_prob, 4),
        "genuine_probability": round(genuine_prob, 4),
    }