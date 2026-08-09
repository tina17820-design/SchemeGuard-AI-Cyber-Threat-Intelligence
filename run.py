import os

from app import app


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    print("=" * 50)
    print("SchemeGuard demo server starting")
    print(f"App running at: http://localhost:{port}")
    print("=" * 50)
    app.run(host="0.0.0.0", port=port, debug=True, use_reloader=False)
