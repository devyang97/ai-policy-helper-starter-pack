from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

def test_ingest_returns_counts():
    r = client.post("/api/ingest")
    assert r.status_code == 200
    data = r.json()
    assert data["indexed_docs"] >= 1
    assert data["indexed_chunks"] >= 1

def test_ask_returns_answer_and_citations():
    client.post("/api/ingest")
    r = client.post("/api/ask", json={"query": "What is the refund window?"})
    assert r.status_code == 200
    data = r.json()
    assert "answer" in data
    assert isinstance(data["citations"], list)
    assert isinstance(data["chunks"], list)
    assert len(data["chunks"]) > 0

def test_ask_blender_cites_correct_docs():
    client.post("/api/ingest")
    r = client.post("/api/ask", json={"query": "Can a customer return a damaged blender after 20 days?"})
    assert r.status_code == 200
    titles = [c["title"] for c in r.json()["citations"]]
    titles_joined = " ".join(titles).lower()
    assert "returns" in titles_joined or "refund" in titles_joined

def test_metrics_endpoint():
    r = client.get("/api/metrics")
    assert r.status_code == 200
    data = r.json()
    assert "total_chunks" in data
    assert "avg_retrieval_latency_ms" in data
    assert "embedding_model" in data