# Location: src/preprocessing/feature_extractor.py
# TF-IDF vectorization and keyword-based feature engineering

import numpy as np
import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from src.utils.constants import (
    URGENCY_KEYWORDS, SCAM_KEYWORDS, GOVT_SCHEME_KEYWORDS,
    MAX_TFIDF_FEATURES
)
from src.preprocessing.text_cleaner import clean_text

# ---------------------------------------------------------------------------
# TF-IDF Vectorizer
# ---------------------------------------------------------------------------

def build_tfidf_vectorizer(max_features: int = MAX_TFIDF_FEATURES,
                            ngram_range: tuple = (1, 2)) -> TfidfVectorizer:
    """
    Create a TF-IDF vectorizer.
    ngram_range=(1,2) captures both single words and bigrams.
    """
    return TfidfVectorizer(
        max_features=max_features,
        ngram_range=ngram_range,
        sublinear_tf=True,          # apply log normalization
        min_df=2,                   # ignore terms in < 2 documents
        max_df=0.95,                # ignore terms in > 95% documents
        strip_accents="unicode",
        analyzer="word",
    )

def fit_tfidf(texts: list, save_path: str = None) -> TfidfVectorizer:
    """Fit TF-IDF on training texts. Optionally save the fitted vectorizer."""
    vectorizer = build_tfidf_vectorizer()
    vectorizer.fit(texts)
    if save_path:
        joblib.dump(vectorizer, save_path)
        print(f"TF-IDF vectorizer saved to {save_path}")
    return vectorizer

def transform_tfidf(texts: list, vectorizer: TfidfVectorizer) -> np.ndarray:
    """Transform texts using a fitted TF-IDF vectorizer."""
    return vectorizer.transform(texts).toarray()

# ---------------------------------------------------------------------------
# Keyword feature counting
# ---------------------------------------------------------------------------

def count_keywords(text: str, keyword_list: list) -> int:
    """Count how many keywords from a list appear in text."""
    text_lower = text.lower()
    return sum(1 for kw in keyword_list if kw in text_lower)

def has_keyword(text: str, keyword_list: list) -> int:
    """Return 1 if ANY keyword from list appears in text, else 0."""
    return int(count_keywords(text, keyword_list) > 0)

# ---------------------------------------------------------------------------
# Job posting feature extraction
# ---------------------------------------------------------------------------

def extract_job_features(row: pd.Series) -> dict:
    """
    Extract structured features from a single job posting row.

    Expected columns in row: title, description, company_profile,
                              requirements, salary_range, location,
                              employment_type, required_experience

    Returns a dict of numeric features.
    """
    title        = str(row.get("title", ""))
    description  = str(row.get("description", ""))
    company      = str(row.get("company_profile", ""))
    requirements = str(row.get("requirements", ""))
    salary       = str(row.get("salary_range", ""))
    location     = str(row.get("location", ""))

    full_text    = f"{title} {description} {company} {requirements}"

    features = {
        # Length-based features
        "desc_length":          len(description),
        "desc_word_count":      len(description.split()),
        "title_length":         len(title),
        "requirements_length":  len(requirements),

        # Presence-based features
        "has_company_name":     int(len(company.strip()) > 0),
        "has_salary":           int(len(salary.strip()) > 0),
        "has_location":         int(len(location.strip()) > 0),
        "has_requirements":     int(len(requirements.strip()) > 0),

        # Contact info detection
        "has_email_in_desc":    int("@" in description),
        "has_phone_in_desc":    int(any(c.isdigit() for c in description[::1][:20])),
        "has_whatsapp":         int("whatsapp" in description.lower()),

        # Scam indicator features
        "urgency_count":        count_keywords(full_text, URGENCY_KEYWORDS),
        "scam_keyword_count":   count_keywords(full_text, SCAM_KEYWORDS),
        "has_urgency":          has_keyword(full_text, URGENCY_KEYWORDS),
        "has_scam_keywords":    has_keyword(full_text, SCAM_KEYWORDS),

        # Salary analysis
        "salary_too_high":      int("lakh" in salary.lower() and
                                    any(str(n) in salary for n in range(10, 100))),
        "has_guaranteed":       int("guaranteed" in full_text.lower()),
        "no_experience_needed": int("no experience" in full_text.lower() or
                                    "fresher" in full_text.lower()),

        # Grammar / quality indicators
        "has_excessive_caps":   int(sum(1 for c in full_text if c.isupper()) >
                                    len(full_text) * 0.3),
        "exclamation_count":    full_text.count("!"),
        "question_count":       full_text.count("?"),
    }
    return features

def extract_job_features_df(df: pd.DataFrame) -> pd.DataFrame:
    """Apply job feature extraction to entire DataFrame."""
    features = df.apply(extract_job_features, axis=1)
    return pd.DataFrame(list(features))

# ---------------------------------------------------------------------------
# Message feature extraction
# ---------------------------------------------------------------------------

def extract_message_features(text: str) -> dict:
    """
    Extract features from a raw message (SMS/WhatsApp scam detection).
    """
    text_lower = text.lower()

    features = {
        "msg_length":           len(text),
        "word_count":           len(text.split()),
        "urgency_count":        count_keywords(text_lower, URGENCY_KEYWORDS),
        "scam_count":           count_keywords(text_lower, SCAM_KEYWORDS),
        "govt_keyword_count":   count_keywords(text_lower, GOVT_SCHEME_KEYWORDS),
        "has_url":              int("http" in text_lower or "www." in text_lower),
        "has_phone":            int(any(c.isdigit() for c in text)),
        "exclamation_count":    text.count("!"),
        "caps_ratio":           sum(1 for c in text if c.isupper()) / max(len(text), 1),
        "has_prize":            int("prize" in text_lower or "winner" in text_lower or
                                    "won" in text_lower),
        "has_fee":              int("fee" in text_lower or "payment" in text_lower or
                                    "deposit" in text_lower),
        "has_govt_impersonation": has_keyword(text_lower, GOVT_SCHEME_KEYWORDS),
    }
    return features

# ---------------------------------------------------------------------------
# Combined feature builder for ML
# ---------------------------------------------------------------------------

def build_feature_matrix(df: pd.DataFrame, text_column: str,
                          vectorizer: TfidfVectorizer = None,
                          mode: str = "job") -> tuple:
    """
    Build final feature matrix combining TF-IDF + engineered features.

    Args:
        df:           DataFrame with text and structured columns
        text_column:  column containing cleaned text for TF-IDF
        vectorizer:   fitted TF-IDF vectorizer (fit if None)
        mode:         'job' or 'message'

    Returns:
        (X_combined, vectorizer)
    """
    texts = df[text_column].fillna("").tolist()

    # TF-IDF features
    if vectorizer is None:
        vectorizer = fit_tfidf(texts)
    tfidf_matrix = transform_tfidf(texts, vectorizer)

    # Engineered features
    if mode == "job":
        eng_features = extract_job_features_df(df).values
    else:
        eng_features = pd.DataFrame(
            [extract_message_features(t) for t in df[text_column].fillna("")]
        ).values

    # Combine
    X_combined = np.hstack([tfidf_matrix, eng_features])
    return X_combined, vectorizer


# ---------------------------------------------------------------------------
# Quick test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    sample_jobs = pd.DataFrame([
        {
            "title": "URGENT Work From Home Job!",
            "description": "Earn 50000 per month guaranteed! No experience needed. Immediate joining. Registration fee Rs 500. WhatsApp now!",
            "company_profile": "",
            "requirements": "",
            "salary_range": "50000-100000",
            "location": "",
        },
        {
            "title": "Software Engineer",
            "description": "We are looking for a Python developer with 3 years experience. Competitive salary. Apply with resume.",
            "company_profile": "Tech Solutions Pvt Ltd",
            "requirements": "Python, Flask, 3 years exp",
            "salary_range": "6-10 LPA",
            "location": "Bangalore",
        },
    ])

    print("=" * 60)
    print("FEATURE EXTRACTOR TEST")
    print("=" * 60)
    features_df = extract_job_features_df(sample_jobs)
    print(features_df.T)