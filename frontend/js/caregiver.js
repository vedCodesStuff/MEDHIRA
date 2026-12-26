// MEDHIRA - Caregiver view (read only, data from the server)
function make(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

const show = (id, text) => document.getElementById(id).textContent = text;
const today = new Date().toDateString();

function load(path, render) {
    fetch(path)
        .then(response => {
            if (!response.ok) throw new Error("Server error");
            return response.json();
        })
        .then(render)
        .catch(error => {
            console.warn(path, error);
            alert("Could not load some information. Check that the server is running.");
        });
}

load("/api/water", data => show("care-water", data.glasses));

load("/api/medicines", meds => {
    show("care-ticked", meds.filter(med => med.taken).length + " / " + meds.length);

    const list = document.getElementById("care-meds");
    meds.forEach(med => {
        const item = make("li", "", med.taken ? "done" : "");
        item.append(
            make("span", med.time + "  " + med.name),
            make("strong", med.taken ? "✅ Ticked" : "⏳ Not ticked")
        );
        list.appendChild(item);
    });
    if (!meds.length) list.appendChild(make("li", "No medicines added."));
});

load("/api/results", rows => {
    // The database stores UTC, so convert to local time
    const games = rows.map(r => ({ ...r, date: new Date(r.played_at.replace(" ", "T") + "Z") }));
    show("care-count", games.filter(game => game.date.toDateString() === today).length);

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
});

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
