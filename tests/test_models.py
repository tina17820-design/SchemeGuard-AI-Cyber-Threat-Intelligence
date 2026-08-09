# Location: tests/test_models.py
# Unit tests for preprocessing and model modules

import pytest
import numpy as np
import sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.preprocessing.text_cleaner import clean_text, clean_for_bert
from src.preprocessing.url_features import extract_url_features
from src.preprocessing.feature_extractor import extract_message_features
from src.models.credibility_scorer import compute_credibility_score, apply_rule_penalties
from src.utils.helpers import score_to_verdict, probability_to_score

# ---------------------------------------------------------------------------
# Text Cleaner Tests
# ---------------------------------------------------------------------------

class TestTextCleaner:

    def test_lowercase(self):
        assert clean_text("HELLO WORLD") == "hello world"

    def test_remove_url(self):
        result = clean_text("Visit http://example.com now")
        assert "http" not in result
        assert "example.com" not in result

    def test_remove_email(self):
        result = clean_text("Contact us at fake@scam.com")
        assert "@" not in result

    def test_empty_string(self):
        assert clean_text("") == ""
        assert clean_text("   ") == ""

    def test_none_handling(self):
        assert clean_text(None) == ""

    def test_bert_mode_keeps_more(self):
        text = "URGENT! Apply NOW!!"
        cleaned_full = clean_text(text)
        cleaned_bert = clean_for_bert(text)
        # BERT mode should keep more content (no stopword removal)
        assert len(cleaned_bert) >= len(cleaned_full)

    def test_bert_truncation(self):
        long_text = "word " * 200
        result = clean_for_bert(long_text)
        assert len(result) <= 512

# ---------------------------------------------------------------------------
# URL Feature Tests
# ---------------------------------------------------------------------------

class TestURLFeatures:

    def test_feature_count(self):
        features = extract_url_features("http://example.com")
        assert len(features) == 54, f"Expected 54 features, got {len(features)}"

    def test_https_detection(self):
        f_https = extract_url_features("https://example.com")
        f_http  = extract_url_features("http://example.com")
        assert f_https["has_https"] == 1
        assert f_http["has_https"] == 0

    def test_ip_detection(self):
        f = extract_url_features("http://192.168.1.1/login")
        assert f["uses_ip_address"] == 1

    def test_legit_govt(self):
        f = extract_url_features("https://pmkisan.gov.in/")
        assert f["has_govt_domain"] == 1
        assert f["is_fake_govt_url"] == 0

    def test_fake_govt(self):
        f = extract_url_features("http://pm-kisan-free.tk/register")
        assert f["has_suspicious_tld"] == 1

    def test_url_shortener(self):
        f = extract_url_features("https://bit.ly/3abc")
        assert f["is_url_shortener"] == 1

    def test_empty_url(self):
        f = extract_url_features("")
        assert isinstance(f, dict)

# ---------------------------------------------------------------------------
# Message Feature Tests
# ---------------------------------------------------------------------------

class TestMessageFeatures:

    def test_scam_message(self):
        msg = "URGENT!! You have won Rs 50 lakh lottery. Send registration fee NOW!"
        f = extract_message_features(msg)
        assert f["urgency_count"] > 0
        assert f["scam_count"] > 0
        assert f["has_prize"] == 1
        assert f["has_fee"] == 1

    def test_legit_message(self):
        msg = "Your OTP for SBI transaction is 123456. Valid for 10 minutes."
        f = extract_message_features(msg)
        assert isinstance(f, dict)
        assert len(f) > 0

# ---------------------------------------------------------------------------
# Credibility Scorer Tests
# ---------------------------------------------------------------------------

class TestCredibilityScorer:

    def test_genuine_result(self):
        result = compute_credibility_score(
            job_result={"is_fake": False, "fake_probability": 0.05, "genuine_probability": 0.95},
        )
        assert result["score"] >= 70
        assert result["label"] == "genuine"
        assert result["color"] == "green"

    def test_fake_result(self):
        result = compute_credibility_score(
            job_result={"is_fake": True, "fake_probability": 0.92, "genuine_probability": 0.08},
            url_result={"is_phishing": True, "phishing_probability": 0.88, "safe_probability": 0.12, "url": "http://fake.tk"},
        )
        assert result["score"] <= 39
        assert result["label"] == "fake"

    def test_rule_penalty_for_fee(self):
        penalty = apply_rule_penalties(text="Send registration fee immediately")
        assert penalty < 0

    def test_rule_bonus_for_govt(self):
        penalty = apply_rule_penalties(url="https://pmkisan.gov.in/")
        assert penalty > 0

    def test_empty_inputs(self):
        result = compute_credibility_score()
        assert "score" in result

    def test_score_verdict_conversion(self):
        assert score_to_verdict(85)["label"] == "genuine"
        assert score_to_verdict(50)["label"] == "suspicious"
        assert score_to_verdict(20)["label"] == "fake"

    def test_probability_to_score(self):
        assert probability_to_score(0.0) == 100.0
        assert probability_to_score(1.0) == 0.0
        assert probability_to_score(0.5) == 50.0

# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    pytest.main([__file__, "-v"])