# AI-Powered Fake Government Scheme & Job Detection System

> Detect fake government schemes, fraudulent job postings, and phishing URLs using NLP and Machine Learning.

## Team
| Role | Responsibility |
|------|---------------|
| Team Leader / ML Specialist | ML models, preprocessing, notebooks |
| Backend Developer | Flask API, database, model integration |
| Frontend Developer | Web UI, HTML/CSS/JS |
| Data Engineer | Datasets, cleaning, SMOTE balancing |

## Tech Stack
- **ML/AI:** scikit-learn, XGBoost, BERT (HuggingFace), TensorFlow
- **Backend:** Python, Flask, PostgreSQL
- **Frontend:** HTML, CSS, JavaScript, Bootstrap
- **NLP:** NLTK, spaCy, TF-IDF

## Project Structure
```
fake-scheme-detector/
├── data/               # Datasets (raw, processed, models)
├── src/
│   ├── preprocessing/  # Text cleaning, feature extraction
│   ├── models/         # ML model code
│   ├── api/            # Flask backend
│   └── utils/          # Shared helpers
├── frontend/           # HTML, CSS, JS
├── notebooks/          # Jupyter EDA and training notebooks
├── tests/              # Unit tests
└── docs/               # Documentation
```

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/your-team/fake-scheme-detector.git
cd fake-scheme-detector
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
python -m nltk.downloader punkt stopwords wordnet omw-1.4
python -m spacy download en_core_web_sm
```

### 3. Configure environment
```bash
cp .env .env.local
# Edit .env with your database password
```

### 4. Run the application
```bash
python run.py
```

## Running Order (Week by Week)
1. **Week 1-2:** Data Engineer runs notebooks/01_data_exploration.ipynb
2. **Week 2:** Team Leader runs notebooks/02_preprocessing.ipynb
3. **Week 3:** Team Leader runs notebooks/03_model_training.ipynb
4. **Week 4:** Backend Dev starts Flask API (python run.py)
5. **Week 5:** Open frontend/templates/index.html in browser

## Target Performance
- Accuracy: 85%+
- F1-Score: 85%+
- API Response Time: < 2 seconds