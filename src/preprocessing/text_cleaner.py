# Location: src/preprocessing/text_cleaner.py
# Clean and normalize raw text for ML model input

import re
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize

# Download required NLTK data (runs only once)
nltk.download("punkt",     quiet=True)
nltk.download("stopwords", quiet=True)
nltk.download("wordnet",   quiet=True)
nltk.download("omw-1.4",   quiet=True)

STOP_WORDS  = set(stopwords.words("english"))
LEMMATIZER  = WordNetLemmatizer()

# ---------------------------------------------------------------------------
# Core cleaning functions
# ---------------------------------------------------------------------------

def to_lowercase(text: str) -> str:
    """Convert all characters to lowercase."""
    return text.lower()

def remove_urls(text: str) -> str:
    """Remove all URLs from text."""
    return re.sub(r"https?://\S+|www\.\S+", " ", text)

def remove_emails(text: str) -> str:
    """Remove email addresses."""
    return re.sub(r"\S+@\S+", " ", text)

def remove_phone_numbers(text: str) -> str:
    """Remove phone numbers (Indian format aware)."""
    return re.sub(r"(\+91[\s\-]?)?[6-9]\d{9}", " ", text)

def remove_special_characters(text: str) -> str:
    """Remove punctuation and special characters, keep letters and numbers."""
    return re.sub(r"[^a-z0-9\s]", " ", text)

def remove_extra_whitespace(text: str) -> str:
    """Collapse multiple spaces into one and strip."""
    return re.sub(r"\s+", " ", text).strip()

def remove_stopwords(tokens: list) -> list:
    """Remove common English stopwords."""
    return [t for t in tokens if t not in STOP_WORDS and len(t) > 1]

def lemmatize(tokens: list) -> list:
    """Reduce words to their root form."""
    return [LEMMATIZER.lemmatize(t) for t in tokens]

def tokenize(text: str) -> list:
    """Split text into word tokens."""
    return word_tokenize(text)

# ---------------------------------------------------------------------------
# Main pipeline
# ---------------------------------------------------------------------------

def clean_text(text: str, remove_stops: bool = True, lemmatize_words: bool = True) -> str:
    """
    Full text cleaning pipeline.

    Steps:
        1. Lowercase
        2. Remove URLs, emails, phone numbers
        3. Remove special characters
        4. Tokenize
        5. Remove stopwords (optional)
        6. Lemmatize (optional)
        7. Rejoin into clean string

    Args:
        text:             Raw input text
        remove_stops:     Whether to remove stopwords (default True)
        lemmatize_words:  Whether to lemmatize tokens (default True)

    Returns:
        Cleaned text string
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    text = to_lowercase(text)
    text = remove_urls(text)
    text = remove_emails(text)
    text = remove_phone_numbers(text)
    text = remove_special_characters(text)
    text = remove_extra_whitespace(text)

    tokens = tokenize(text)

    if remove_stops:
        tokens = remove_stopwords(tokens)

    if lemmatize_words:
        tokens = lemmatize(tokens)

    return " ".join(tokens)


def clean_for_bert(text: str) -> str:
    """
    Lighter cleaning for BERT — keeps punctuation and stopwords
    because BERT's tokenizer handles them better on its own.
    Only removes URLs, emails, phone numbers, and extra spaces.
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    text = to_lowercase(text)
    text = remove_urls(text)
    text = remove_emails(text)
    text = remove_phone_numbers(text)
    text = remove_extra_whitespace(text)

    # Truncate to 512 characters (BERT token limit)
    return text[:512]


def clean_dataframe_column(df, column: str, output_column: str = None,
                            bert_mode: bool = False):
    """
    Apply cleaning to an entire DataFrame column.

    Args:
        df:            pandas DataFrame
        column:        name of column to clean
        output_column: name of output column (default: column + '_clean')
        bert_mode:     use BERT-friendly cleaning instead of full pipeline

    Returns:
        DataFrame with new cleaned column added
    """
    if output_column is None:
        output_column = column + "_clean"

    cleaner = clean_for_bert if bert_mode else clean_text
    df[output_column] = df[column].fillna("").apply(cleaner)
    return df


# ---------------------------------------------------------------------------
# Quick test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    samples = [
        "URGENT!! Apply NOW for PM Kisan Yojana. Visit http://pmkisan-fake.tk or call +919876543210. Registration fee only ₹500!",
        "We are hiring a Software Engineer. Must have 3+ years experience in Python. Apply at careers@company.com",
        "Congratulations! You have WON a lottery of Rs 50,00,000. Send your bank details to claim your PRIZE immediately.",
    ]

    print("=" * 60)
    print("TEXT CLEANER TEST")
    print("=" * 60)
    for i, sample in enumerate(samples, 1):
        print(f"\nSample {i} (original):\n  {sample}")
        print(f"Sample {i} (cleaned):\n  {clean_text(sample)}")
        print(f"Sample {i} (bert):\n  {clean_for_bert(sample)}")