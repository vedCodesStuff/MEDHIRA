// MEDHIRA - Dashboard

// Start of the day, a given number of days ago
function dayStart(daysAgo) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    return d;
}

const average = (list, key) => list.reduce((sum, r) => sum + r[key], 0) / list.length;
const time = s => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
const show = (id, text) => document.getElementById(id).textContent = text;

// Game report, using results saved on the server
function showReport(results) {
    const thisWeek = results.filter(r => r.date >= dayStart(6));
    const lastWeek = results.filter(r => r.date >= dayStart(13) && r.date < dayStart(6));

    show("games", thisWeek.length);
    if (thisWeek.length) {
        show("avg-moves", Math.round(average(thisWeek, "moves")));
        show("avg-time", time(Math.round(average(thisWeek, "seconds"))));
        show("best-time", time(Math.min(...thisWeek.map(r => r.seconds))));
    }

    for (let i = 6; i >= 0; i--) {
        const day = dayStart(i);
        const count = results.filter(r => r.date.toDateString() === day.toDateString()).length;
        const item = document.createElement("li");
        const name = document.createElement("span");
        const total = document.createElement("strong");
        name.textContent = day.toLocaleDateString("en-IN", { weekday: "long" });
        total.textContent = count;
        item.append(name, total);
        document.getElementById("days").appendChild(item);
    }

    if (thisWeek.length && lastWeek.length) {
        const change = Math.round(average(lastWeek, "moves") - average(thisWeek, "moves"));
        show("progress", change > 0
            ? "You needed " + change + " fewer moves on average than last week."
            : "Your moves are about the same or higher than last week. Every practice counts.");
    } else {
        show("progress", "Your progress will be compared once you have games from two weeks.");
    }

    show("tip", thisWeek.length === 0
        ? "Play your first game to start your report."
        : average(thisWeek, "moves") > 14
            ? "Try saying each fruit's name as you turn a card. It can help you remember its place."
            : "Nicely done. When you feel ready, try the next level.");
}

fetch("/api/results")
    .then(response => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
    })
    // The database stores UTC, so convert to local time
    .then(rows => showReport(rows.map(r => ({ ...r, date: new Date(r.played_at.replace(" ", "T") + "Z") }))))
    .catch(error => {
        console.warn(error);
        show("progress", "Results could not be loaded.");
    });

// Water tracker: the count starts again each day
const today = new Date().toDateString();
let water = { date: today, glasses: 0 };

try {
    const saved = JSON.parse(localStorage.getItem("medhira-water"));
    if (saved && saved.date === today) water = saved;
} catch (error) {
    console.warn("Water count could not be read", error);
}

show("water-count", water.glasses);

document.getElementById("water-btn").addEventListener("click", function () {
    water.glasses++;
    show("water-count", water.glasses);
    try {
        localStorage.setItem("medhira-water", JSON.stringify(water));
    } catch (error) {
        console.warn("Water count could not be saved", error);
    }
});

// Medicine list: names stay saved, ticks reset each day
let meds = [];
try {
    meds = JSON.parse(localStorage.getItem("medhira-meds")) || [];
} catch (error) {
    console.warn("Medicines could not be read", error);
}

function saveMeds() {
    try {
        localStorage.setItem("medhira-meds", JSON.stringify(meds));
    } catch (error) {
        console.warn("Medicines could not be saved", error);
    }
}

function showMeds() {
    const list = document.getElementById("med-list");
    list.textContent = "";
    meds.sort((a, b) => a.time.localeCompare(b.time));

    meds.forEach(med => {
        const item = document.createElement("li");
        const label = document.createElement("label");
        const tick = document.createElement("input");
        const remove = document.createElement("button");

        tick.type = "checkbox";
        tick.checked = med.takenOn === today;
        tick.addEventListener("change", () => {
            med.takenOn = tick.checked ? today : "";
            saveMeds();
        });
        label.append(tick, med.time + "  " + med.name);

        remove.type = "button";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => {
            meds.splice(meds.indexOf(med), 1);
            saveMeds();
            showMeds();
        });

        item.append(label, remove);
        list.appendChild(item);
    });
}

document.getElementById("med-add").addEventListener("click", () => {
    const name = document.getElementById("med-name");
    const time = document.getElementById("med-time");
    if (!name.value.trim() || !time.value) {
        alert("Please enter both a name and a time.");
        return;
    }
    meds.push({ name: name.value.trim(), time: time.value, takenOn: "" });
    saveMeds();
    showMeds();
    name.value = "";
    time.value = "";
});

showMeds();

// Pattern game summary (last 7 days), added as its own card
fetch("/api/pattern-results")
    .then(response => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
    })
    .then(rows => {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - 6);
        const week = rows.filter(r => new Date(r.played_at.replace(" ", "T") + "Z") >= start);

        const card = document.createElement("section");
        card.className = "card wide";
        const title = document.createElement("h2");
        title.textContent = "Pattern Game";
        card.appendChild(title);

        const lines = week.length ? ["easy", "medium", "hard"].map(level => {
            const games = week.filter(r => r.level === level);
            if (!games.length) return "";
            const average = games.reduce((sum, r) => sum + r.mistakes, 0) / games.length;
            const name = level.charAt(0).toUpperCase() + level.slice(1);
            return name + ": " + games.length + " game(s), " + average.toFixed(1) + " mistakes on average";
        }).filter(Boolean) : ["No pattern games in the last 7 days."];

        lines.forEach(text => {
            const line = document.createElement("p");
            line.textContent = text;
            card.appendChild(line);
        });
        document.querySelector("main").appendChild(card);
    })
    .catch(error => console.warn("Pattern results could not be loaded", error));
