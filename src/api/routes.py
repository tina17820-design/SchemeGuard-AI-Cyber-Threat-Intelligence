# Location: src/api/routes.py

import numpy as np
from flask import Blueprint, request, jsonify
from src.api.model_loader import get_job_model, get_url_model, get_vectorizer
from src.preprocessing.text_cleaner import clean_text
from src.preprocessing.url_features import extract_url_features
from src.preprocessing.feature_extractor import extract_job_features
from src.models.credibility_scorer import compute_credibility_score
from src.utils.helpers import get_logger

logger  = get_logger(__name__)
api_bp  = Blueprint('api', __name__)

# ── Health Check ──────────────────────────────────────────────
@api_bp.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status':     'online',
        'job_model':  get_job_model() is not None,
        'url_model':  get_url_model() is not None,
    })

# ── Check Job Posting ─────────────────────────────────────────
@api_bp.route('/api/check-job', methods=['POST'])
def check_job():
    try:
        data        = request.get_json()
        title       = data.get('title', '')
        description = data.get('description', '')
        company     = data.get('company', '')
        salary      = data.get('salary', '')

        # Clean and vectorize text
        combined    = f"{title} {description} {company}"
        cleaned     = clean_text(combined)
        vectorizer  = get_vectorizer()
        model       = get_job_model()

        if not model or not vectorizer:
            return jsonify({'error': 'Model not loaded'}), 500

        # TF-IDF features
        tfidf_feat  = vectorizer.transform([cleaned]).toarray()

        # Engineered features
        import pandas as pd
        row = pd.Series({
            'title': title, 'description': description,
            'company_profile': company, 'requirements': '',
            'salary_range': salary, 'location': ''
        })
        eng_feat = np.array(list(extract_job_features(row).values())).reshape(1, -1)

        # Combine
        X           = np.hstack([tfidf_feat, eng_feat])
        proba       = model.predict_proba(X)[0]
        fake_prob   = float(proba[1])

        # Credibility score
        job_result  = {
            'is_fake':             fake_prob > 0.5,
            'fake_probability':    round(fake_prob, 4),
            'genuine_probability': round(float(proba[0]), 4)
        }
        score_result = compute_credibility_score(
            job_result=job_result,
            raw_text=combined
        )

        return jsonify({
            'input':      {'title': title, 'description': description[:100]},
            'prediction': job_result,
            'credibility': score_result
        })

    except Exception as e:
        logger.error(f'check-job error: {e}')
        return jsonify({'error': str(e)}), 500

# ── Check URL ─────────────────────────────────────────────────
@api_bp.route('/api/check-url', methods=['POST'])
def check_url():
    try:
        data      = request.get_json()
        url       = data.get('url', '')
        model     = get_url_model()

        if not model:
            return jsonify({'error': 'URL model not loaded'}), 500

        features  = np.array(list(extract_url_features(url).values())).reshape(1, -1)
        proba     = model.predict_proba(features)[0]
        phish_prob = float(proba[1])

        url_result = {
            'is_phishing':          phish_prob > 0.5,
            'phishing_probability': round(phish_prob, 4),
            'safe_probability':     round(float(proba[0]), 4)
        }
        score_result = compute_credibility_score(
            url_result=url_result,
            raw_url=url
        )

        return jsonify({
            'input':       {'url': url},
            'prediction':  url_result,
            'credibility': score_result
        })

    except Exception as e:
        logger.error(f'check-url error: {e}')
        return jsonify({'error': str(e)}), 500

# ── Check Message ─────────────────────────────────────────────
@api_bp.route('/api/check-message', methods=['POST'])
def check_message():
    try:
        data    = request.get_json()
        message = data.get('message', '')

        # Use rule-based scoring since BERT model is optional
        from src.preprocessing.feature_extractor import extract_message_features
        from src.utils.constants import SCAM_KEYWORDS, URGENCY_KEYWORDS

        text_lower  = message.lower()
        scam_count  = sum(1 for kw in SCAM_KEYWORDS if kw in text_lower)
        urgency_count = sum(1 for kw in URGENCY_KEYWORDS if kw in text_lower)
        fake_prob   = min(0.95, (scam_count * 0.15) + (urgency_count * 0.10))

        message_result = {
            'is_scam':            fake_prob > 0.5,
            'scam_probability':   round(fake_prob, 4),
            'genuine_probability': round(1 - fake_prob, 4)
        }
        score_result = compute_credibility_score(
            message_result=message_result,
            raw_text=message
        )

        return jsonify({
            'input':       {'message': message[:100]},
            'prediction':  message_result,
            'credibility': score_result
        })

    except Exception as e:
        logger.error(f'check-message error: {e}')
        return jsonify({'error': str(e)}), 500

# ── Get Schemes ───────────────────────────────────────────────
@api_bp.route('/api/schemes', methods=['GET'])
def get_schemes():
    try:
        import pandas as pd
        df = pd.read_csv('data/schemes/verified_schemes.csv')
        schemes = df.fillna('').to_dict(orient='records')
        return jsonify({'total': len(schemes), 'schemes': schemes})
    except Exception as e:
        return jsonify({'error': str(e)}), 500