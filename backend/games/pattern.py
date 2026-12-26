import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Blueprint, jsonify, request

DATABASE = Path(__file__).resolve().parent.parent / "medhira.db"
LEVELS = ("easy", "medium", "hard")

pattern_bp = Blueprint("pattern", __name__)


def connect():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    db.execute(
        """CREATE TABLE IF NOT EXISTS pattern_results (
               id INTEGER PRIMARY KEY,
               level TEXT NOT NULL,
               mistakes INTEGER NOT NULL,
               played_at TEXT DEFAULT CURRENT_TIMESTAMP
           )"""
    )
    return db


@pattern_bp.get("/api/pattern-results")
def list_results():
    with closing(connect()) as db:
        rows = db.execute("SELECT * FROM pattern_results ORDER BY id").fetchall()
    return jsonify([dict(row) for row in rows])


@pattern_bp.post("/api/pattern-results")
def save_result():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="Expected JSON"), 400

    level = data.get("level")
    mistakes = data.get("mistakes")
    if level not in LEVELS or type(mistakes) is not int or mistakes < 0:
        return jsonify(error="Invalid result"), 400

    with closing(connect()) as db, db:
        db.execute(
            "INSERT INTO pattern_results (level, mistakes) VALUES (?, ?)", (level, mistakes)
        )
    return jsonify(saved=True), 201
