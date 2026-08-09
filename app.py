from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
import time

app = Flask(__name__, template_folder="templates", static_folder="static")
CORS(app)

# Mock Data & Keywords
FAKE_KEYWORDS = ["free", "urgent", "lottery", "win money", "click now", "guaranteed", "no experience required", "act fast"]
SCHEMES = [
    "PM Kisan Samman Nidhi Yojana",
    "Ayushman Bharat Pradhan Mantri Jan Arogya Yojana",
    "Digital India Scheme",
    "Startup India",
    "Make in India",
    "Pradhan Mantri Awas Yojana",
    "Beti Bachao Beti Padhao",
    "Atal Pension Yojana",
    "Pradhan Mantri Mudra Yojana",
    "Sukanya Samriddhi Yojana"
]

@app.route("/")
@app.route("/index.html")
def index():
    return render_template("index.html")

@app.route("/schemes")
@app.route("/schemes.html")
def schemes_page():
    return render_template("schemes.html")

@app.route("/api/health")
def health():
    return jsonify({"status": "online"})

@app.route("/api/check", methods=["POST"])
def check_item():
    """Generic check endpoint for Jobs, URLs, and Messages."""
    data = request.get_json(silent=True) or {}
    text_content = str(data.get("content", "")).strip().lower()
    
    if not text_content:
        return jsonify({"error": "Content is required for analysis."}), 400

    # Simulate processing delay
    time.sleep(1)

    is_fake = any(keyword in text_content for keyword in FAKE_KEYWORDS)
    
    if is_fake:
        return jsonify({
            "prediction": "FAKE", 
            "confidence": 92.5,
            "message": "High risk detected! This content contains common scam indicators."
        })

    return jsonify({
        "prediction": "GENUINE", 
        "confidence": 88.0,
        "message": "Looks safe. However, always exercise caution and verify sources."
    })

@app.route("/api/schemes")
def scheme_suggestions():
    query = request.args.get("q", "").strip().lower()
    if not query:
        return jsonify([])

    matches = [scheme for scheme in SCHEMES if query in scheme.lower()]
    return jsonify(matches[:5])

if __name__ == "__main__":
    app.run(debug=True, port=5000)
