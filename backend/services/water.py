import sqlite3
from contextlib import closing
from datetime import date
from pathlib import Path

from flask import Blueprint, jsonify

DATABASE = Path(__file__).resolve().parent.parent / "medhira.db"

water_bp = Blueprint("water", __name__)


def connect():
    db = sqlite3.connect(DATABASE)
    db.execute(
        "CREATE TABLE IF NOT EXISTS water (day TEXT PRIMARY KEY, glasses INTEGER NOT NULL)"
    )
    return db


def glasses_today(db):
    row = db.execute(
        "SELECT glasses FROM water WHERE day = ?", (date.today().isoformat(),)
    ).fetchone()
    return row[0] if row else 0


@water_bp.get("/api/water")
def get_water():
    with closing(connect()) as db:
        return jsonify(glasses=glasses_today(db))


@water_bp.post("/api/water")
def add_glass():
    with closing(connect()) as db, db:
        db.execute(
            """INSERT INTO water (day, glasses) VALUES (?, 1)
               ON CONFLICT(day) DO UPDATE SET glasses = glasses + 1""",
            (date.today().isoformat(),),
        )
        return jsonify(glasses=glasses_today(db))