import tempfile
from pathlib import Path

from fastapi.testclient import TestClient

from backend.core.config import Settings
from backend.main import create_app


def test_vercel_database_path_uses_writable_temp_directory(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("ROADGUARD_API_DATABASE_PATH", "instance/roadguard.db")

    assert Settings().database_path == (
        Path(tempfile.gettempdir()) / "instance" / "roadguard.db"
    )


def test_backend_health_reports_database_and_simulation_mode(tmp_path, monkeypatch):
    monkeypatch.setenv("ROADGUARD_API_DATABASE_PATH", str(tmp_path / "health.db"))
    monkeypatch.setenv("ROADGUARD_SIMULATION_ENABLED", "false")

    app = create_app()
    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "database": "connected",
        "simulation_enabled": False,
    }


def test_dashboard_and_static_assets_are_served(tmp_path, monkeypatch):
    monkeypatch.setenv("ROADGUARD_API_DATABASE_PATH", str(tmp_path / "dashboard.db"))

    with TestClient(create_app()) as client:
        page = client.get("/")
        stylesheet = client.get("/static/css/intro.css")

    assert page.status_code == 200
    assert "NEXUS AI Road Safety" in page.text
    assert stylesheet.status_code == 200
    assert "text/css" in stylesheet.headers["content-type"]
