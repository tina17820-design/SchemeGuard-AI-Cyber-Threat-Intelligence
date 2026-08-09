from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "Server is running!"

@app.route('/api/check-job', methods=['POST'])
def check_job():
    try:
        data = request.json
        print("Received:", data)

        title = data.get('title', '')
        description = data.get('description', '')

        if not title or not description:
            return jsonify({"error": "Missing fields"}), 400

        # Dummy logic
        prediction = "GENUINE"
        confidence = 87.5

        return jsonify({
            "prediction": prediction,
            "confidence": confidence
        })

    except Exception as e:
        print("Error:", str(e))
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)