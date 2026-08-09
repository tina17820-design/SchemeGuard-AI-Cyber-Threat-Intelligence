# Location: src/models/credibility_scorer.py
# Combine outputs from all models into a single credibility score (0-100)

from src.utils.helpers import score_to_verdict, probability_to_score, get_logger
from src.utils.constants import URGENCY_KEYWORDS, SCAM_KEYWORDS, GOVT_SCHEME_KEYWORDS

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# Weights for each detection module
# ---------------------------------------------------------------------------
WEIGHTS = {
    "job_model":     0.40,   # 40% weight — primary fraud signal
    "url_model":     0.35,   # 35% weight — URL is strong phishing indicator
    "message_model": 0.25,   # 25% weight — message text analysis
}

# ---------------------------------------------------------------------------
# Individual scorers
# ---------------------------------------------------------------------------

def score_from_job_result(job_result: dict) -> float:
    """Convert job model output to credibility score."""
    if "error" in job_result:
        return 50.0  # neutral if model unavailable
    fake_prob = job_result.get("fake_probability", 0.5)
    return probability_to_score(fake_prob)

def score_from_url_result(url_result: dict) -> float:
    """Convert URL model output to credibility score."""
    if "error" in url_result or not url_result:
        return 50.0  # neutral if no URL provided
    phish_prob = url_result.get("phishing_probability", 0.5)
    return probability_to_score(phish_prob)

def score_from_message_result(message_result: dict) -> float:
    """Convert message model output to credibility score."""
    if "error" in message_result:
        return 50.0
    scam_prob = message_result.get("scam_probability", 0.5)
    return probability_to_score(scam_prob)

# ---------------------------------------------------------------------------
# Rule-based penalty / bonus system
# ---------------------------------------------------------------------------

def apply_rule_penalties(text: str = "", url: str = "") -> float:
    """
    Apply rule-based adjustments on top of ML scores.
    Returns a penalty value (negative = bad, positive = good).

    These rules catch obvious patterns the ML might miss on small datasets.
    """
    penalty = 0.0
    combined = f"{text} {url}".lower()

    # Strong scam indicators → heavy penalty
    if any(kw in combined for kw in ["registration fee", "processing fee", "send money"]):
        penalty -= 20

    if any(kw in combined for kw in ["win lottery", "you have won", "prize money"]):
        penalty -= 25

    if combined.count("!") > 5:
        penalty -= 10

    if any(kw in combined for kw in ["guaranteed income", "earn lakhs", "no experience needed"]):
        penalty -= 15

    # Phishing URL patterns → penalty
    if url:
        url_lower = url.lower()
        if any(tld in url_lower for tld in [".tk", ".ml", ".xyz", ".top"]):
            penalty -= 20
        if "gov" in url_lower and ".gov.in" not in url_lower:
            penalty -= 25   # fake govt domain
        if "http://" in url_lower and "gov" in url_lower:
            penalty -= 15   # govt site without HTTPS

    # Legitimate signals → small bonus
    if any(domain in url for domain in [".gov.in", ".nic.in"]):
        penalty += 15

    return max(-50, min(20, penalty))  # clamp between -50 and +20

# ---------------------------------------------------------------------------
# Main credibility scorer
# ---------------------------------------------------------------------------

def compute_credibility_score(
    job_result:     dict = None,
    url_result:     dict = None,
    message_result: dict = None,
    raw_text:       str  = "",
    raw_url:        str  = "",
) -> dict:
    """
    Combine all model outputs into a single credibility score.

    Args:
        job_result:     Output from predict_job()
        url_result:     Output from predict_url()
        message_result: Output from predict_message()
        raw_text:       Original text (for rule-based checks)
        raw_url:        Original URL (for rule-based checks)

    Returns:
        {
            "score":         72,
            "verdict":       "GENUINE",
            "color":         "green",
            "label":         "genuine",
            "breakdown":     {"job": 75.0, "url": 80.0, "message": 68.0},
            "rule_penalty":  -5.0,
            "warnings":      ["Contains urgency keywords"]
        }
    """
    scores     = {}
    weights    = {}
    total_w    = 0.0
    weighted_s = 0.0

    if job_result is not None and "error" not in job_result:
        s = score_from_job_result(job_result)
        scores["job"] = s
        weights["job"] = WEIGHTS["job_model"]

    if url_result is not None and "error" not in url_result:
        s = score_from_url_result(url_result)
        scores["url"] = s
        weights["url"] = WEIGHTS["url_model"]

    if message_result is not None and "error" not in message_result:
        s = score_from_message_result(message_result)
        scores["message"] = s
        weights["message"] = WEIGHTS["message_model"]

    if not scores:
        return {**score_to_verdict(50), "breakdown": {}, "rule_penalty": 0, "warnings": []}

    # Normalize weights to sum to 1.0
    total_w = sum(weights.values())
    for key in scores:
        weighted_s += scores[key] * (weights[key] / total_w)

    # Apply rule-based penalties
    rule_penalty = apply_rule_penalties(raw_text, raw_url)
    final_score  = weighted_s + rule_penalty

    # Generate human-readable warnings
    warnings = _generate_warnings(job_result, url_result, message_result, raw_text, raw_url)

    result = score_to_verdict(final_score)
    result["breakdown"]    = {k: round(v, 1) for k, v in scores.items()}
    result["rule_penalty"] = round(rule_penalty, 1)
    result["warnings"]     = warnings

    logger.info(f"Credibility score: {result['score']} → {result['verdict']}")
    return result

# ---------------------------------------------------------------------------
# Warning generator
# ---------------------------------------------------------------------------

def _generate_warnings(job_result, url_result, message_result,
                        text: str, url: str) -> list:
    """Generate list of human-readable warning messages."""
    warnings = []
    text_lower = text.lower()
    url_lower  = url.lower()

    if job_result and job_result.get("is_fake"):
        warnings.append("Job posting shows signs of fraud")

    if url_result and url_result.get("is_phishing"):
        warnings.append("URL shows phishing indicators")

    if message_result and message_result.get("is_scam"):
        warnings.append("Message content matches scam patterns")

    if any(kw in text_lower for kw in ["registration fee", "processing fee"]):
        warnings.append("Asks for upfront payment — red flag")

    if any(kw in text_lower for kw in ["guaranteed", "earn lakhs", "no experience"]):
        warnings.append("Contains unrealistic promises")

    if url and ".gov.in" not in url_lower and "gov" in url_lower:
        warnings.append("URL impersonates a government website")

    if any(tld in url_lower for tld in [".tk", ".ml", ".xyz"]):
        warnings.append("Uses a suspicious domain extension")

    return warnings