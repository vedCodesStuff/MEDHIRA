# MEDHIRA

A cognitive gaming and memory assistance web prototype for elderly users.

## Features
- Memory matching game and pattern game, each with three levels
- User dashboard with water tracker and medicine checklist
- Weekly memory game report and caregiver view
- English, Hindi and Assamese (partial)

## Tech stack
HTML, CSS, JavaScript, Python (Flask), SQLite

## Run locally (Windows)
```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe backend\app.py
```
Then open http://127.0.0.1:5000

## Current limitations
- No login; one shared record on one computer
- Pattern game scores are not saved
- Reports use simple rules, not AI/ML
- Medicine list has no alerts
- Not a medical or diagnostic tool