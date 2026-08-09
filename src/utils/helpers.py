# Location: src/utils/helpers.py
# Shared utility functions used across the project

import os
import json
import joblib
import logging
from datetime import datetime
from src.utils.constants import CREDIBILITY_THRESHOLDS, VERDICT_LABELS, VERDICT_COLORS

# ---------------------------------------------------------------------------
# Logging setup
# ---------------------------------------------------------------------------
def get_logger(name: str) -> logging.Logger:
    """Returns a configured logger for any module."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    return logging.getLogger(name)

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# Model save / load
# ---------------------------------------------------------------------------
def save_model(model, path: str) -> None:
    """Save a trained sklearn/joblib model to disk."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    joblib.dump(model, path)
    logger.info(f"Model saved to {path}")

def load_model(path: str):
    """Load a saved model from disk. Returns None if file not found."""
    if not os.path.exists(path):
        logger.warning(f"Model file not found: {path}")
        return None
    model = joblib.load(path)
    logger.info(f"Model loaded from {path}")
    return model

# ---------------------------------------------------------------------------
# Credibility scoring helpers
# ---------------------------------------------------------------------------
def score_to_verdict(score: float) -> dict:
    """
    Convert a numeric credibility score (0-100) to a verdict dict.

    Returns:
        {
            "score": 72,
            "verdict": "GENUINE",
            "color": "green",
            "label": "genuine"
        }
    """
    score = max(0, min(100, round(score)))  # clamp to 0-100

    for label, (low, high) in CREDIBILITY_THRESHOLDS.items():
        if low <= score <= high:
            return {
                "score":   score,
                "verdict": VERDICT_LABELS[label],
                "color":   VERDICT_COLORS[label],
                "label":   label,
            }

    # Fallback (should never reach here)
    return {"score": score, "verdict": "UNKNOWN", "color": "gray", "label": "unknown"}

def probability_to_score(fake_probability: float) -> float:
    """
    Convert model's fake probability (0.0–1.0) to credibility score (0–100).
    Higher fake probability → lower credibility score.
    """
    return round((1 - fake_probability) * 100, 2)

# ---------------------------------------------------------------------------
# Text utilities
# ---------------------------------------------------------------------------
def truncate_text(text: str, max_length: int = 500) -> str:
    """Truncate text for display purposes."""
    if len(text) <= max_length:
        return text
    return text[:max_length] + "..."

def safe_str(value) -> str:
    """Convert any value to string safely, handling None and NaN."""
    if value is None:
        return ""
    try:
        import math
        if math.isnan(float(value)):
            return ""
    except (TypeError, ValueError):
        pass
    return str(value).strip()

# ---------------------------------------------------------------------------
# File utilities
# ---------------------------------------------------------------------------
def ensure_dir(path: str) -> None:
    """Create directory if it doesn't exist."""
    os.makedirs(path, exist_ok=True)

def save_json(data: dict, path: str) -> None:
    """Save a dict as JSON file."""
    ensure_dir(os.path.dirname(path))
    with open(path, "w") as f:
        json.dump(data, f, indent=2)
    logger.info(f"JSON saved to {path}")

def load_json(path: str) -> dict:
    """Load JSON file. Returns empty dict if not found."""
    if not os.path.exists(path):
        return {}
    with open(path, "r") as f:
        return json.load(f)

# ---------------------------------------------------------------------------
# Timestamp
# ---------------------------------------------------------------------------
def now_str() -> str:
    """Return current timestamp as string."""
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")