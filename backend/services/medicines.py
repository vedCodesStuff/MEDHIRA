import sqlite3
from contextlib import closing
from datetime import date
from pathlib import Path

from flask import Blueprint, jsonify, request

DATABASE = Path(__file__).resolve().parent.parent / "medhira.db"

medicines_bp = Blueprint("medicines", __name__)


def connect():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    db.execute(
        """CREATE TABLE IF NOT EXISTS medicines (
               id INTEGER PRIMARY KEY,
               name TEXT NOT NULL,
               time TEXT NOT NULL,
               taken_on TEXT
           )"""
    )
    return db


@medicines_bp.get("/api/medicines")
def list_medicines():
    today = date.today().isoformat()
    with closing(connect()) as db:
        rows = db.execute("SELECT * FROM medicines ORDER BY time").fetchall()
    return jsonify([
        {"id": r["id"], "name": r["name"], "time": r["time"], "taken": r["taken_on"] == today}
        for r in rows
    ])


@medicines_bp.post("/api/medicines")
def add_medicine():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    time = str(data.get("time", "")).strip()
    if not name or not time:
        return jsonify(error="Name and time are required"), 400

    with closing(connect()) as db, db:
        db.execute("INSERT INTO medicines (name, time) VALUES (?, ?)", (name, time))
    return jsonify(saved=True), 201


@medicines_bp.patch("/api/medicines/<int:medicine_id>")
def tick_medicine(medicine_id):
    data = request.get_json(silent=True) or {}
    taken_on = date.today().isoformat() if data.get("taken") else None
    with closing(connect()) as db, db:
        db.execute("UPDATE medicines SET taken_on = ? WHERE id = ?", (taken_on, medicine_id))
    return jsonify(saved=True)


@medicines_bp.delete("/api/medicines/<int:medicine_id>")
def remove_medicine(medicine_id):
    with closing(connect()) as db, db:
        db.execute("DELETE FROM medicines WHERE id = ?", (medicine_id,))
    return jsonify(removed=True)