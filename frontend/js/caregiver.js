// MEDHIRA - Caregiver view (read only)
function read(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (error) {
        return fallback;
    }
}

function make(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

const today = new Date().toDateString();
document.getElementById("care-water").textContent = water.date === today ? water.glasses : 0;
const meds = read("medhira-meds", []);


document.getElementById("care-water").textContent = water.date === today ? water.glasses : 0;
document.getElementById("care-ticked").textContent =
    meds.filter(med => med.takenOn === today).length + " / " + meds.length;


function showGames(games) {
    document.getElementById("care-count").textContent =
        games.filter(game => game.date.toDateString() === today).length;

    const chart = document.getElementById("care-chart");
    const recent = games.slice(-7);
    const longest = Math.max(1, ...recent.map(game => game.seconds));

    recent.forEach(game => {
        const column = make("div", "", "column");
        const bar = make("div", "", "bar");
        bar.style.height = Math.max(4, game.seconds / longest * 150) + "px";
        const level = game.level.charAt(0).toUpperCase() + game.level.slice(1);
        const date = game.date.toLocaleDateString("en-IN", { day: "numeric", month: "numeric" });
        column.append(make("strong", game.seconds), bar, make("div", date), make("div", level));
        chart.appendChild(column);
    });
    if (!recent.length) chart.appendChild(make("p", "No games played yet."));
}

fetch("/api/results")
    .then(response => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
    })
    .then(rows => showGames(rows.map(r => ({ ...r, date: new Date(r.played_at.replace(" ", "T") + "Z") }))))
    .catch(error => {
        console.warn(error);
        document.getElementById("care-chart").textContent = "Results could not be loaded.";
    });

    // Water count from the server
fetch("/api/water")
    .then(response => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
    })
    .then(data => document.getElementById("care-water").textContent = data.glasses)
    .catch(error => {
        console.warn(error);
        document.getElementById("care-water").textContent = "–";
    });