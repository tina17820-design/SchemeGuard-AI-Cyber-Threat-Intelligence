# Location: src/models/train_models.py
# Master training script — run this to train ALL models end to end

import os
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE

from src.preprocessing.text_cleaner import clean_text, clean_for_bert
from src.preprocessing.feature_extractor import (
    build_feature_matrix, fit_tfidf, extract_job_features_df
)
from src.preprocessing.url_features import extract_url_features_list
from src.models.job_model import train_job_model, evaluate_model
from src.models.url_model import train_url_model, evaluate_url_model
from src.models.message_model import train_message_model
from src.utils.constants import (
    CLEAN_JOBS_PATH, CLEAN_URLS_PATH,
    TRAIN_PATH, VAL_PATH, TEST_PATH,
    RANDOM_STATE, TEST_SIZE, VAL_SIZE
)
from src.utils.helpers import get_logger, ensure_dir

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# Step 1: Train Job Fraud Model
# ---------------------------------------------------------------------------

def train_job_detector():
    logger.info("=" * 50)
    logger.info("STEP 1: Training Job Fraud Detector")
    logger.info("=" * 50)

    df = pd.read_csv(CLEAN_JOBS_PATH)
    logger.info(f"Loaded {len(df)} job records")

    # Clean text
    df["text_clean"] = (
        df["title"].fillna("") + " " +
        df["description"].fillna("") + " " +
        df["company_profile"].fillna("")
    ).apply(clean_text)

    # Build feature matrix
    X, vectorizer = build_feature_matrix(df, "text_clean", mode="job")
    y = df["fraudulent"].values

    # Save vectorizer for use in API
    ensure_dir("data/models")
    joblib.dump(vectorizer, "data/models/job_tfidf_vectorizer.pkl")

    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
    )

    # SMOTE to balance classes
    logger.info("Applying SMOTE to balance classes...")
    smote   = SMOTE(random_state=RANDOM_STATE)
    X_train, y_train = smote.fit_resample(X_train, y_train)
    logger.info(f"After SMOTE: {np.bincount(y_train)} samples per class")

    # Train and evaluate
    model = train_job_model(X_train, y_train)
    evaluate_model(model, X_test, y_test)

    logger.info("Job model training DONE\n")
    return model

# ---------------------------------------------------------------------------
# Step 2: Train URL Phishing Model
# ---------------------------------------------------------------------------

def train_url_detector():
    logger.info("=" * 50)
    logger.info("STEP 2: Training URL Phishing Detector")
    logger.info("=" * 50)

    df = pd.read_csv(CLEAN_URLS_PATH)
    logger.info(f"Loaded {len(df)} URL records")

    # Extract 54 features for each URL
    logger.info("Extracting URL features (this may take a few minutes)...")
    feature_dicts = extract_url_features_list(df["url"].tolist())
    X = np.array([list(f.values()) for f in feature_dicts])
    y = df["label"].values   # 0=legitimate, 1=phishing

    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
    )

    # Train and evaluate
    model = train_url_model(X_train, y_train)
    evaluate_url_model(model, X_test, y_test)

    logger.info("URL model training DONE\n")
    return model

# ---------------------------------------------------------------------------
# Step 3: Train BERT Message Classifier
# ---------------------------------------------------------------------------

def train_message_classifier():
    logger.info("=" * 50)
    logger.info("STEP 3: Training BERT Message Classifier")
    logger.info("=" * 50)

    # Load scam messages dataset if available
    msg_path = "data/raw/scam_messages.csv"
    if not os.path.exists(msg_path):
        logger.warning(f"Scam messages dataset not found at {msg_path}")
        logger.warning("Skipping BERT training. Create the dataset first.")
        return None

    df = pd.read_csv(msg_path)
    logger.info(f"Loaded {len(df)} messages")

    df["text_clean"] = df["message"].fillna("").apply(clean_for_bert)

    X = df["text_clean"].tolist()
    y = df["label"].tolist()

    # Split
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=TEST_SIZE + VAL_SIZE,
        random_state=RANDOM_STATE, stratify=y
    )
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.5,
        random_state=RANDOM_STATE
    )

    logger.info(f"Train: {len(X_train)}, Val: {len(X_val)}, Test: {len(X_test)}")

    model, tokenizer = train_message_model(X_train, y_train, X_val, y_val)
    logger.info("BERT model training DONE\n")
    return model

# ---------------------------------------------------------------------------
# Main entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    logger.info("=" * 60)
    logger.info("FAKE SCHEME DETECTOR - MODEL TRAINING PIPELINE")
    logger.info("=" * 60)

    ensure_dir("data/models")

    # Train all models
    train_job_detector()
    train_url_detector()
    train_message_classifier()

    logger.info("=" * 60)
    logger.info("ALL MODELS TRAINED SUCCESSFULLY")
    logger.info("Check data/models/ for saved .pkl files")
    logger.info("=" * 60)