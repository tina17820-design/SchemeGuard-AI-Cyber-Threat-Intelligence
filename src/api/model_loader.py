# Location: src/api/model_loader.py
# Loads all trained models once when Flask starts

import joblib
import os
import sys
sys.path.insert(0, os.path.abspath('.'))

from src.utils.helpers import get_logger
logger = get_logger(__name__)

# Global model variables
job_model       = None
url_model       = None
job_vectorizer  = None

def load_all_models():
    """Call this once when Flask app starts."""
    global job_model, url_model, job_vectorizer

    try:
        job_model = joblib.load('data/models/job_detector.pkl')
        logger.info('Job model loaded')
    except Exception as e:
        logger.error(f'Job model failed: {e}')

    try:
        url_model = joblib.load('data/models/url_detector.pkl')
        logger.info('URL model loaded')
    except Exception as e:
        logger.error(f'URL model failed: {e}')

    try:
        job_vectorizer = joblib.load('data/models/job_tfidf_vectorizer.pkl')
        logger.info('Vectorizer loaded')
    except Exception as e:
        logger.error(f'Vectorizer failed: {e}')

    logger.info('All models loaded successfully!')

def get_job_model():
    return job_model

def get_url_model():
    return url_model

def get_vectorizer():
    return job_vectorizer