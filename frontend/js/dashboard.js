// MEDHIRA - Dashboard report from saved game results
let results = [];
try {
    results = JSON.parse(localStorage.getItem("medhira-results")) || [];
} catch (error) {
    console.warn("Results could not be read", error);
}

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
    const count = results.filter(r => new Date(r.date).toDateString() === day.toDateString()).length;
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
