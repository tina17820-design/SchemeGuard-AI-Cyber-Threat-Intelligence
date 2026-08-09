# Location: src/utils/constants.py
# Shared constants used across the entire project

# ---------------------------------------------------------------------------
# Model thresholds
# ---------------------------------------------------------------------------
CREDIBILITY_THRESHOLDS = {
    "genuine":    (70, 100),   # score 70-100 → GENUINE
    "suspicious": (40, 69),    # score 40-69  → SUSPICIOUS
    "fake":       (0,  39),    # score 0-39   → FAKE
}

# ---------------------------------------------------------------------------
# Labels
# ---------------------------------------------------------------------------
VERDICT_LABELS = {
    "genuine":    "GENUINE",
    "suspicious": "SUSPICIOUS",
    "fake":       "FAKE / FRAUDULENT",
}

VERDICT_COLORS = {
    "genuine":    "green",
    "suspicious": "orange",
    "fake":       "red",
}

# ---------------------------------------------------------------------------
# Fraud keywords used in feature extraction
# ---------------------------------------------------------------------------
URGENCY_KEYWORDS = [
    "urgent", "immediately", "limited time", "act now", "hurry",
    "last chance", "expires soon", "today only", "apply now",
    "don't miss", "limited slots", "closing soon",
]

SCAM_KEYWORDS = [
    "registration fee", "processing fee", "advance payment",
    "guaranteed job", "work from home", "earn lakhs", "no experience",
    "send money", "wire transfer", "western union", "gift card",
    "click here", "verify now", "confirm your details",
    "your account", "suspended", "blocked", "prize", "winner",
    "lottery", "free money", "investment opportunity",
]

GOVT_SCHEME_KEYWORDS = [
    "pm", "pradhan mantri", "yojana", "scheme", "ministry",
    "government", "india", "bharat", "digital india", "ayushman",
    "kisan", "awas", "ujjwala", "mudra", "jan dhan",
]

PHISHING_KEYWORDS = [
    "verify", "update", "confirm", "suspended", "blocked",
    "click here", "login", "password", "account", "bank",
    "otp", "kyc", "aadhar", "pan card",
]

# ---------------------------------------------------------------------------
# URL feature constants
# ---------------------------------------------------------------------------
SUSPICIOUS_TLDS = [
    ".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top",
    ".club", ".online", ".site", ".website", ".space",
]

URL_SHORTENERS = [
    "bit.ly", "tinyurl.com", "goo.gl", "t.co", "ow.ly",
    "is.gd", "buff.ly", "adf.ly", "short.link",
]

LEGITIMATE_GOVT_DOMAINS = [
    "gov.in", "nic.in", "mygov.in", "india.gov.in",
    "pmkisan.gov.in", "pmjay.gov.in", "digitalindia.gov.in",
    "startupindia.gov.in", "pmaymis.gov.in",
]

# ---------------------------------------------------------------------------
# Data paths
# ---------------------------------------------------------------------------
RAW_JOBS_PATH        = "data/raw/fake_jobs.csv"
RAW_URLS_PATH        = "data/raw/phishing_urls.csv"
SCHEMES_PATH         = "data/schemes/verified_schemes.csv"

CLEAN_JOBS_PATH      = "data/processed/jobs_clean.csv"
CLEAN_URLS_PATH      = "data/processed/urls_clean.csv"
TRAIN_PATH           = "data/processed/train.csv"
VAL_PATH             = "data/processed/val.csv"
TEST_PATH            = "data/processed/test.csv"

JOB_MODEL_PATH       = "data/models/job_detector.pkl"
URL_MODEL_PATH       = "data/models/url_detector.pkl"
MESSAGE_MODEL_PATH   = "data/models/message_classifier.pkl"

# ---------------------------------------------------------------------------
# Model settings
# ---------------------------------------------------------------------------
RANDOM_STATE         = 42
TEST_SIZE            = 0.15
VAL_SIZE             = 0.15
MAX_TFIDF_FEATURES   = 5000
MAX_TEXT_LENGTH      = 512      # BERT token limit
BERT_MODEL_NAME      = "bert-base-uncased"
BERT_EPOCHS          = 3
BERT_LEARNING_RATE   = 2e-5
BERT_BATCH_SIZE      = 16