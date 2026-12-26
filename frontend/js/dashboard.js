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

// Water tracker: the count is saved on the server
const today = new Date().toDateString(); // also used by the medicine list

function updateWater(options) {
    return fetch("/api/water", options)
        .then(response => {
            if (!response.ok) throw new Error("Server error");
            return response.json();
        })
        .then(data => show("water-count", data.glasses))
        .catch(error => {
            console.warn(error);
            alert("Could not reach the server. Please try again.");
        });
}

updateWater();

const waterButton = document.getElementById("water-btn");
waterButton.addEventListener("click", () => {
    waterButton.disabled = true; // prevents accidental double taps
    updateWater({ method: "POST" }).finally(() => waterButton.disabled = false);
});

// Medicine list: saved on the server
function medRequest(path, method = "GET", body) {
    return fetch("/api/medicines" + path, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
    }).then(response => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
    });
}

function medError(error) {
    console.warn(error);
    alert("Could not reach the server. Please try again.");
}

function showMeds() {
    return medRequest("").then(meds => {
        const list = document.getElementById("med-list");
        list.textContent = "";

        meds.forEach(med => {
            const item = document.createElement("li");
            const label = document.createElement("label");
            const tick = document.createElement("input");
            const remove = document.createElement("button");

            tick.type = "checkbox";
            tick.checked = med.taken;
            tick.addEventListener("change", () => {
                medRequest("/" + med.id, "PATCH", { taken: tick.checked })
                    .catch(error => {
                        tick.checked = !tick.checked; // undo if not saved
                        medError(error);
                    });
            });
            label.append(tick, med.time + "  " + med.name);

            remove.type = "button";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => {
                medRequest("/" + med.id, "DELETE").then(showMeds).catch(medError);
            });

            item.append(label, remove);
            list.appendChild(item);
        });
    }).catch(medError);
}

document.getElementById("med-add").addEventListener("click", () => {
    const name = document.getElementById("med-name");
    const time = document.getElementById("med-time");
    if (!name.value.trim() || !time.value) {
        alert("Please enter both a name and a time.");
        return;
    }
    medRequest("", "POST", { name: name.value.trim(), time: time.value })
        .then(() => {
            name.value = "";
            time.value = "";
            return showMeds();
        })
        .catch(medError);
});

showMeds();