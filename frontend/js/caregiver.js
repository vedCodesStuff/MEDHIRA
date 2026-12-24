// MEDHIRA - Caregiver view (read only)
function read(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (error) {
        return fallback;
    }
}

function addLine(listId, text) {
    const item = document.createElement("li");
    item.textContent = text;
    document.getElementById(listId).appendChild(item);
}

const today = new Date().toDateString();

const water = read("medhira-water", {});
document.getElementById("care-water").textContent =
    water.date === today ? water.glasses : 0;

const meds = read("medhira-meds", []);
meds.forEach(med => {
    const status = med.takenOn === today ? "✅ Ticked" : "⬜ Not ticked";
    addLine("care-meds", med.time + "  " + med.name + " — " + status);
});
if (!meds.length) addLine("care-meds", "No medicines added.");

const games = read("medhira-results", []).slice(-5).reverse();
games.forEach(game => {
    const date = new Date(game.date).toLocaleDateString("en-IN");
    addLine("care-games",
        date + " — " + game.level + ", " + game.moves + " moves, " + game.seconds + " seconds");
});
if (!games.length) addLine("care-games", "No games played yet.");