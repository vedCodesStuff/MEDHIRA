import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "backend"))

from app import app
from games import results
from services import medicines, water


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Use a temporary database so real records are not touched
    for module in (results, water, medicines):
        monkeypatch.setattr(module, "DATABASE", tmp_path / "test.db")
    return app.test_client()


def test_save_and_list_result(client):
    response = client.post("/api/results", json={"level": "easy", "moves": 12, "seconds": 40})
    assert response.status_code == 201
    assert client.get("/api/results").get_json()[0]["moves"] == 12


def test_invalid_result_is_rejected(client):
    response = client.post("/api/results", json={"level": "extreme", "moves": -1, "seconds": 5})
    assert response.status_code == 400


def test_water_count_goes_up(client):
    client.post("/api/water")
    client.post("/api/water")
    assert client.get("/api/water").get_json()["glasses"] == 2


def test_medicine_add_tick_remove(client):
    client.post("/api/medicines", json={"name": "Test", "time": "09:00"})
    medicine = client.get("/api/medicines").get_json()[0]

    client.patch(f"/api/medicines/{medicine['id']}", json={"taken": True})
    assert client.get("/api/medicines").get_json()[0]["taken"] is True

    client.delete(f"/api/medicines/{medicine['id']}")
    assert client.get("/api/medicines").get_json() == []