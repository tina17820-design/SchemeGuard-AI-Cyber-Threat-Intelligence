from app import app


def test_main_pages_render():
    client = app.test_client()

    index_response = client.get("/")
    schemes_response = client.get("/schemes")

    assert index_response.status_code == 200
    assert "SchemeGuard" in index_response.get_data(as_text=True)
    assert "/static/css/style.css" in index_response.get_data(as_text=True)

    assert schemes_response.status_code == 200
    assert "Scheme Name" in schemes_response.get_data(as_text=True)


def test_health_endpoint():
    client = app.test_client()
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.get_json() == {"status": "online"}


def test_check_job_returns_fake_for_keyword_match():
    client = app.test_client()
    response = client.post(
        "/api/check-job",
        json={"title": "Urgent Offer", "description": "Win money from home"},
    )

    assert response.status_code == 200
    assert response.get_json() == {"prediction": "FAKE", "confidence": 92.0}


def test_check_job_returns_genuine_for_neutral_text():
    client = app.test_client()
    response = client.post(
        "/api/check-job",
        json={
            "title": "Software Engineer",
            "description": "Build internal tools for an established operations team.",
        },
    )

    assert response.status_code == 200
    assert response.get_json() == {"prediction": "GENUINE", "confidence": 85.5}


def test_scheme_suggestions_match_query_and_limit_results():
    client = app.test_client()
    response = client.get("/api/schemes?q=kisan")
    data = response.get_json()

    assert response.status_code == 200
    assert isinstance(data, list)
    assert len(data) <= 5
    assert data
    assert all("kisan" in item.lower() for item in data)


def test_scheme_suggestions_return_empty_for_blank_query():
    client = app.test_client()
    response = client.get("/api/schemes?q=")

    assert response.status_code == 200
    assert response.get_json() == []


def test_api_cors_header_is_present():
    client = app.test_client()
    response = client.get("/api/health", headers={"Origin": "http://localhost:3000"})

    assert response.status_code == 200
    assert response.headers.get("Access-Control-Allow-Origin") == "http://localhost:3000"
