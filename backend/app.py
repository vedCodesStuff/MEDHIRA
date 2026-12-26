from pathlib import Path

from flask import Flask, redirect

from games.pattern import pattern_bp
from games.results import results_bp
from services.medicines import medicines_bp
from services.water import water_bp

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"

# Serve the files inside frontend/ (pages, css, js)
app = Flask(__name__, static_folder=FRONTEND, static_url_path="")
app.register_blueprint(results_bp)
app.register_blueprint(water_bp)
app.register_blueprint(medicines_bp)
app.register_blueprint(pattern_bp)


@app.route("/")
def home():
    return redirect("/pages/index.html")


if __name__ == "__main__":
    app.run(debug=True)
