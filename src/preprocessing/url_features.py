# Location: src/preprocessing/url_features.py
# Extract 54 URL features for phishing detection

import re
import math
import urllib.parse
from src.utils.constants import SUSPICIOUS_TLDS, URL_SHORTENERS, LEGITIMATE_GOVT_DOMAINS

# ---------------------------------------------------------------------------
# Lexical / structural URL features
# ---------------------------------------------------------------------------

def get_url_length(url: str) -> int:
    return len(url)

def get_domain(url: str) -> str:
    try:
        parsed = urllib.parse.urlparse(url)
        return parsed.netloc.lower()
    except Exception:
        return ""

def get_path(url: str) -> str:
    try:
        return urllib.parse.urlparse(url).path
    except Exception:
        return ""

def count_dots(url: str) -> int:
    return url.count(".")

def count_hyphens(url: str) -> int:
    return url.count("-")

def count_underscores(url: str) -> int:
    return url.count("_")

def count_slashes(url: str) -> int:
    return url.count("/")

def count_question_marks(url: str) -> int:
    return url.count("?")

def count_equals(url: str) -> int:
    return url.count("=")

def count_at_symbols(url: str) -> int:
    return url.count("@")

def count_ampersands(url: str) -> int:
    return url.count("&")

def count_percent(url: str) -> int:
    return url.count("%")

def count_digits_in_url(url: str) -> int:
    return sum(c.isdigit() for c in url)

def digit_ratio(url: str) -> float:
    return count_digits_in_url(url) / max(len(url), 1)

def count_special_chars(url: str) -> int:
    special = set("!#$%^&*()+=[]{}|;':\"<>?,`~")
    return sum(1 for c in url if c in special)

def url_entropy(url: str) -> float:
    """Shannon entropy — high entropy = more random = suspicious."""
    if not url:
        return 0.0
    prob = [url.count(c) / len(url) for c in set(url)]
    return -sum(p * math.log2(p) for p in prob if p > 0)

# ---------------------------------------------------------------------------
# Domain-based features
# ---------------------------------------------------------------------------

def uses_ip_address(url: str) -> int:
    """1 if URL uses IP instead of domain name."""
    domain = get_domain(url)
    ip_pattern = r"^\d{1,3}(\.\d{1,3}){3}$"
    return int(bool(re.match(ip_pattern, domain)))

def has_https(url: str) -> int:
    return int(url.startswith("https://"))

def subdomain_count(url: str) -> int:
    domain = get_domain(url)
    parts = domain.split(".")
    return max(0, len(parts) - 2)

def domain_length(url: str) -> int:
    return len(get_domain(url))

def path_length(url: str) -> int:
    return len(get_path(url))

def is_url_shortener(url: str) -> int:
    domain = get_domain(url)
    return int(any(s in domain for s in URL_SHORTENERS))

def has_suspicious_tld(url: str) -> int:
    url_lower = url.lower()
    return int(any(url_lower.endswith(tld) or f"{tld}/" in url_lower
                   for tld in SUSPICIOUS_TLDS))

def has_govt_domain(url: str) -> int:
    """1 if URL is an official Indian government domain."""
    domain = get_domain(url)
    return int(any(g in domain for g in LEGITIMATE_GOVT_DOMAINS))

def is_fake_govt_url(url: str) -> int:
    """
    1 if URL contains 'gov' or 'india' but is NOT a legitimate govt domain.
    Classic phishing pattern.
    """
    domain   = get_domain(url)
    has_govt = any(kw in domain for kw in ["gov", "india", "pm", "yojana"])
    is_legit = bool(has_govt_domain(url))
    return int(has_govt and not is_legit)

def count_gov_keywords_in_url(url: str) -> int:
    keywords = ["gov", "india", "pm", "yojana", "scheme", "official",
                "digital", "bharat", "kisan", "ayushman"]
    url_lower = url.lower()
    return sum(1 for kw in keywords if kw in url_lower)

def has_redirect(url: str) -> int:
    """1 if URL contains redirect indicators."""
    return int("redirect" in url.lower() or "url=" in url.lower() or
               "link=" in url.lower())

def has_multiple_subdomains(url: str) -> int:
    return int(subdomain_count(url) >= 3)

def path_depth(url: str) -> int:
    """Number of path segments."""
    path = get_path(url)
    return len([p for p in path.split("/") if p])

def query_string_length(url: str) -> int:
    try:
        return len(urllib.parse.urlparse(url).query)
    except Exception:
        return 0

def count_query_params(url: str) -> int:
    try:
        query = urllib.parse.urlparse(url).query
        return len(urllib.parse.parse_qs(query))
    except Exception:
        return 0

def has_hex_in_url(url: str) -> int:
    return int(bool(re.search(r"%[0-9a-fA-F]{2}", url)))

def has_double_slash(url: str) -> int:
    """Check for // other than in protocol."""
    return int("//" in url.replace("://", ""))

def contains_sensitive_word(url: str) -> int:
    sensitive = ["login", "signin", "verify", "secure", "account",
                 "update", "banking", "confirm", "password", "otp",
                 "kyc", "aadhar", "pan", "wallet"]
    url_lower = url.lower()
    return int(any(s in url_lower for s in sensitive))

def has_port(url: str) -> int:
    try:
        port = urllib.parse.urlparse(url).port
        return int(port is not None and port not in [80, 443])
    except Exception:
        return 0

# ---------------------------------------------------------------------------
# Main extractor — all 54 features
# ---------------------------------------------------------------------------

def extract_url_features(url: str) -> dict:
    """
    Extract all 54 URL features for phishing detection.

    Returns a flat dict of feature_name → numeric value.
    All values are int or float (ready for ML).
    """
    if not isinstance(url, str) or not url.strip():
        return {f"f{i}": 0 for i in range(54)}

    # Ensure URL has a scheme for parsing
    if not url.startswith(("http://", "https://")):
        url = "http://" + url

    features = {
        # Group 1: Length features (5)
        "url_length":              get_url_length(url),
        "domain_length":           domain_length(url),
        "path_length":             path_length(url),
        "query_length":            query_string_length(url),
        "url_entropy":             round(url_entropy(url), 4),

        # Group 2: Count features (14)
        "count_dots":              count_dots(url),
        "count_hyphens":           count_hyphens(url),
        "count_underscores":       count_underscores(url),
        "count_slashes":           count_slashes(url),
        "count_question_marks":    count_question_marks(url),
        "count_equals":            count_equals(url),
        "count_at":                count_at_symbols(url),
        "count_ampersand":         count_ampersands(url),
        "count_percent":           count_percent(url),
        "count_digits":            count_digits_in_url(url),
        "count_special_chars":     count_special_chars(url),
        "count_subdomains":        subdomain_count(url),
        "path_depth":              path_depth(url),
        "count_query_params":      count_query_params(url),

        # Group 3: Ratio features (2)
        "digit_ratio":             round(digit_ratio(url), 4),
        "letter_ratio":            round(sum(c.isalpha() for c in url) / max(len(url), 1), 4),

        # Group 4: Binary security features (12)
        "has_https":               has_https(url),
        "uses_ip_address":         uses_ip_address(url),
        "is_url_shortener":        is_url_shortener(url),
        "has_suspicious_tld":      has_suspicious_tld(url),
        "has_govt_domain":         has_govt_domain(url),
        "is_fake_govt_url":        is_fake_govt_url(url),
        "has_redirect":            has_redirect(url),
        "has_multiple_subdomains": has_multiple_subdomains(url),
        "has_hex_encoding":        has_hex_in_url(url),
        "has_double_slash":        has_double_slash(url),
        "has_non_std_port":        has_port(url),
        "contains_sensitive_word": contains_sensitive_word(url),

        # Group 5: Content features (10)
        "has_login_word":     int("login" in url.lower()),
        "has_verify_word":    int("verify" in url.lower()),
        "has_update_word":    int("update" in url.lower()),
        "has_secure_word":    int("secure" in url.lower()),
        "has_account_word":   int("account" in url.lower()),
        "has_bank_word":      int("bank" in url.lower()),
        "has_free_word":      int("free" in url.lower()),
        "has_win_word":       int("win" in url.lower() or "prize" in url.lower()),
        "has_otp_word":       int("otp" in url.lower()),
        "has_kyc_word":       int("kyc" in url.lower() or "aadhar" in url.lower()),

        # Group 6: Indian govt context features (6)
        "govt_keyword_count":      count_gov_keywords_in_url(url),
        "has_gov_in_domain":       int(".gov.in" in url.lower()),
        "has_nic_in_domain":       int(".nic.in" in url.lower()),
        "has_india_keyword":       int("india" in get_domain(url).lower()),
        "has_pm_keyword":          int("pm" in get_domain(url).lower() or
                                       "pradhan" in url.lower()),
        "has_yojana_keyword":      int("yojana" in url.lower() or
                                       "scheme" in url.lower()),

        # Group 7: Structure anomaly features (5)
        "has_consecutive_digits":  int(bool(re.search(r"\d{5,}", url))),
        "has_long_subdomain":      int(len(get_domain(url).split(".")[0]) > 20),
        "has_brand_in_subdomain":  int(any(b in get_domain(url).split(".")[0]
                                           for b in ["paypal","google","amazon","sbi","hdfc"])),
        "tld_in_path":             int(any(tld in get_path(url) for tld in [".com",".in",".gov"])),
        "has_multiple_protocols":  int(url.lower().count("http") > 1),
    }

    # Verify we have exactly 54 features
    assert len(features) == 54, f"Expected 54 features, got {len(features)}"
    return features


def extract_url_features_list(urls: list) -> list:
    """Extract features for a list of URLs. Returns list of dicts."""
    return [extract_url_features(url) for url in urls]


# ---------------------------------------------------------------------------
# Quick test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    test_urls = [
        "https://pmkisan.gov.in/",
        "http://pmkisan-free-money.tk/register?fee=500&otp=verify",
        "http://192.168.1.1/login",
        "https://bit.ly/3xAbc12",
        "https://sbi.co.in/",
        "http://sbi-update-kyc-aadhar.xyz/verify/account",
    ]

    print("=" * 70)
    print("URL FEATURE EXTRACTOR TEST")
    print("=" * 70)
    for url in test_urls:
        f = extract_url_features(url)
        print(f"\nURL: {url}")
        print(f"  Total features: {len(f)}")
        print(f"  has_https={f['has_https']}, uses_ip={f['uses_ip_address']}, "
              f"is_fake_govt={f['is_fake_govt_url']}, "
              f"suspicious_tld={f['has_suspicious_tld']}, "
              f"has_kyc={f['has_kyc_word']}")