import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Blueprint, jsonify, request

DATABASE = Path(__file__).resolve().parent.parent / "medhira.db"
LEVELS = ("easy", "medium", "hard")

results_bp = Blueprint("results", __name__)


def connect():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    db.execute(
        """CREATE TABLE IF NOT EXISTS results (
               id INTEGER PRIMARY KEY,
               level TEXT NOT NULL,
               moves INTEGER NOT NULL,
               seconds INTEGER NOT NULL,
               played_at TEXT DEFAULT CURRENT_TIMESTAMP
           )"""
    )
    return db


@results_bp.get("/api/results")
def list_results():
    with closing(connect()) as db:
        rows = db.execute("SELECT * FROM results ORDER BY id").fetchall()
    return jsonify([dict(row) for row in rows])


@results_bp.post("/api/results")
def save_result():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="Expected JSON"), 400

    level = data.get("level")
    moves = data.get("moves")
    seconds = data.get("seconds")

    if level not in LEVELS or not all(
        type(value) is int and value >= 0 for value in (moves, seconds)
    ):
        return jsonify(error="Invalid result"), 400

    with closing(connect()) as db, db:
        db.execute(
            "INSERT INTO results (level, moves, seconds) VALUES (?, ?, ?)",
            (level, moves, seconds),
        )
    return jsonify(saved=True), 201