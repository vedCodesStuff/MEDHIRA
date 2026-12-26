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
const water = read("medhira-water", {});
const meds = read("medhira-meds", []);
const games = read("medhira-results", []);

document.getElementById("care-water").textContent = water.date === today ? water.glasses : 0;
document.getElementById("care-ticked").textContent =
    meds.filter(med => med.takenOn === today).length + " / " + meds.length;
document.getElementById("care-count").textContent =
    games.filter(game => new Date(game.date).toDateString() === today).length;

const list = document.getElementById("care-meds");
meds.forEach(med => {
    const done = med.takenOn === today;
    const item = make("li", "", done ? "done" : "");
    item.append(make("span", med.time + "  " + med.name), make("strong", done ? "✅ Ticked" : "⏳ Not ticked"));
    list.appendChild(item);
});
if (!meds.length) list.appendChild(make("li", "No medicines added."));

const chart = document.getElementById("care-chart");
const recent = games.slice(-7);
const longest = Math.max(1, ...recent.map(game => game.seconds));
recent.forEach(game => {
    const column = make("div", "", "column");
    const bar = make("div", "", "bar");
    bar.style.height = Math.max(4, game.seconds / longest * 150) + "px";
    const level = game.level.charAt(0).toUpperCase() + game.level.slice(1);
    const date = new Date(game.date).toLocaleDateString("en-IN", { day: "numeric", month: "numeric" });
    column.append(make("strong", game.seconds), bar, make("div", date), make("div", level));
    chart.appendChild(column);
});
if (!recent.length) chart.appendChild(make("p", "No games played yet."));
