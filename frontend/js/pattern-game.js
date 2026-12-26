// MEDHIRA - Pattern Game
const shapes = ["🔴", "🟦", "🔺", "⭐", "💚"];
const rules = {
    easy: [[0, 1]],
    medium: [[0, 1, 2]],
    hard: [[0, 0, 1, 1], [0, 1, 1]]
};
const totalRounds = 5;

let level = "easy";
let round = 1;
let mistakes = 0;
let nextTimeout = null;

const sequence = document.getElementById("sequence");
const choices = document.getElementById("choices");
const message = document.getElementById("message");

function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
}

function newRound() {
    const picked = shuffle([...shapes]).slice(0, 3);
    const options = rules[level];
    const rule = options[Math.floor(Math.random() * options.length)];
    const length = rule.length * 2 + Math.floor(Math.random() * rule.length);
    const answer = picked[rule[length % rule.length]];

    document.getElementById("round").textContent = round + " / " + totalRounds;
    message.textContent = "";
    sequence.textContent = "";
    choices.textContent = "";

    for (let i = 0; i <= length; i++) {
        const item = document.createElement("span");
        item.textContent = i < length ? picked[rule[i % rule.length]] : "❓";
        sequence.appendChild(item);
    }

    shuffle([...picked]).forEach(shape => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = shape;
        button.addEventListener("click", () => choose(button, shape === answer, answer));
        choices.appendChild(button);
    });
}

function choose(button, correct, answer) {
    if (!correct) {
        mistakes++;
        button.disabled = true;
        message.textContent = "Not quite. Try again!";
        return;
    }
    sequence.lastChild.textContent = answer;
    choices.querySelectorAll("button").forEach(b => b.disabled = true);
    message.textContent = "Excellent!";

    nextTimeout = setTimeout(() => {
        if (round < totalRounds) {
            round++;
            newRound();
        } else {
            message.textContent = "Well done!";
            saveResult();
        }
    }, 1500);
}

// Send the finished game to the server
function saveResult() {
    fetch("/api/pattern-results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: level, mistakes: mistakes })
    })
        .then(response => {
            if (!response.ok) throw new Error("Server error");
        })
        .catch(error => {
            console.warn(error);
            message.textContent = "Well done! The score could not be saved.";
        });
}

function restart() {
    clearTimeout(nextTimeout);
    round = 1;
    mistakes = 0;
    newRound();
}

document.querySelectorAll(".difficulty-btn").forEach(button => {
    button.addEventListener("click", () => {
        level = button.dataset.level;
        document.querySelectorAll(".difficulty-btn").forEach(b => b.classList.toggle("active", b === button));
        restart();
    });
});
document.getElementById("restart-btn").addEventListener("click", restart);

newRound();
