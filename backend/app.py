from pathlib import Path

from flask import Flask, redirect

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"

# Serve the files inside frontend/ (pages, css, js)
app = Flask(__name__, static_folder=FRONTEND, static_url_path="")


@app.route("/")
def home():
    return redirect("/pages/index.html")


if __name__ == "__main__":
    app.run(debug=True)