
// MEDHIRA - Memory Matching Game

// 1. Select HTML elements
const gameBoard = document.getElementById("game-board");
const scoreDisplay = document.getElementById("score");
const movesDisplay = document.getElementById("moves");
const restartButton = document.getElementById("restart-btn");
const gameStatus = document.getElementById("game-status");
const timerDisplay = document.getElementById("timer");

// Game completion screen elements
const completionScreen = document.getElementById("completion-screen");
const finalScoreDisplay = document.getElementById("final-score");
const finalMovesDisplay = document.getElementById("final-moves");
const finalTimeDisplay = document.getElementById("final-time");
const playAgainButton = document.getElementById("play-again-btn");

// Difficulty settings
let currentDifficulty = "easy";

const difficultyButtons =
    document.querySelectorAll(".difficulty-btn");

// 2. Game variables
let moves = 0;
let score = 0;
let matchedPairs = 0;

let firstCard = null;
let secondCard = null;

let lockBoard = false;
let flipTimeout = null;
let completionTimeout = null;

// Timer variables
let seconds = 0;
let timerInterval = null;

// Difficulty time settings
const difficultySettings = {
    easy: 2000,
    medium: 1000,
    hard: 500
};

let flipDelay = difficultySettings[currentDifficulty];

// 3. Create 8 unique symbols
const symbols = [
    "🍎", "🍌", "🍇", "🍊",
    "🍓", "🍉", "🥭", "🍍"
];

// Game Timer
function startTimer() {

    // Prevent multiple timers
    if (timerInterval !== null) return;

    timerInterval = setInterval(function () {

        seconds++;

        let minutes = Math.floor(seconds / 60);
        let remainingSeconds = seconds % 60;

        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(remainingSeconds).padStart(2, "0");

    }, 1000);

}

// Display game completion screen
function showCompletionScreen() {

    // Save this result for the dashboard report
    try {
        const results = JSON.parse(localStorage.getItem("medhira-results")) || [];
        results.push({ date: Date.now(), level: currentDifficulty, moves: moves, seconds: seconds });
        localStorage.setItem("medhira-results", JSON.stringify(results));
    } catch (error) {
        console.warn("Result could not be saved", error);
    }


    // Display final results
    finalScoreDisplay.textContent = score;
    finalMovesDisplay.textContent = moves;

    let minutes = Math.floor(seconds / 60);
    let remainingSeconds = seconds % 60;

    finalTimeDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(remainingSeconds).padStart(2, "0");

    
        // Send the result to the Flask server
    fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: currentDifficulty, moves: moves, seconds: seconds })
    })
        .then(response => {
            if (!response.ok) console.warn("Server did not save the result");
        })
        .catch(() => console.warn("Server is not running"));
    
        // Show completion screen
    completionScreen.hidden = false;

}



// 4. Start game function
function startGame() {

    // Reset the game board
    gameBoard.innerHTML = "";

    // Duplicate symbols to create 16 cards
    let cards = [...symbols, ...symbols];

    // Shuffle cards
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    // Generate cards
    cards.forEach((symbol, index) => {

        const card = document.createElement("button");

        card.classList.add("card");

        card.textContent = "?";

        card.setAttribute("data-symbol", symbol);

        // Store card number for accessibility
        card.dataset.cardNumber = index + 1;

        card.setAttribute(
            "aria-label",
            `Card ${index + 1}, face down`
        );

        card.setAttribute("aria-pressed", "false");

        gameBoard.appendChild(card);

        // Card click event
        card.addEventListener("click", function () {

            // Prevent unwanted clicks
            if (lockBoard) return;

            if (card.classList.contains("flipped")) return;

            if (card.classList.contains("matched")) return;

            // Start timer on first card click

           if (seconds === 0 && timerInterval === null) {
    
                startTimer();

            }
            // Reveal card
            card.textContent = card.dataset.symbol;

            card.classList.add("flipped");

            card.setAttribute(
                "aria-label",
                `Card ${index + 1}, ${card.dataset.symbol}, revealed`
            );

            card.setAttribute("aria-pressed", "true");

            // First card selection
            if (firstCard === null) {

                firstCard = card;

                return;
            }

            // Second card selection
            secondCard = card;

            // Increase move counter
            moves++;

            movesDisplay.textContent = moves;

            // Check matching
            if (
                firstCard.dataset.symbol ===
                secondCard.dataset.symbol
            ) {

                // Matching cards
                firstCard.classList.add("matched");
                secondCard.classList.add("matched");

                firstCard.setAttribute(
                    "aria-label",
                    `Card ${firstCard.dataset.cardNumber}, ${firstCard.dataset.symbol}, matched`
                );

                secondCard.setAttribute(
                    "aria-label",
                    `Card ${secondCard.dataset.cardNumber}, ${secondCard.dataset.symbol}, matched`
                );

                // Increase score
                score += 10;

                scoreDisplay.textContent = score;

                matchedPairs++;

                gameStatus.textContent =
                    "Excellent! You found a matching pair.";

                resetTurn();

                // Check game completion
               if (matchedPairs === 8) {

    // Stop the game timer
    clearInterval(timerInterval);
    timerInterval = null;

    gameStatus.textContent =
        "Congratulations! You completed all 8 matching pairs!";

    // Display completion screen
    completionTimeout = setTimeout(function () {

        showCompletionScreen();

    }, 500);

}
            } else {

                // Non-matching cards
                lockBoard = true;

                gameStatus.textContent =
                    "Not a match. Try again!";

                // Mismatch setTimeout
                flipTimeout = setTimeout(function () {

                    firstCard.textContent = "?";
                    secondCard.textContent = "?";

                    // Reset accessibility labels
                    firstCard.setAttribute(
                        "aria-label",
                        `Card ${firstCard.dataset.cardNumber}, face down`
                    );

                    secondCard.setAttribute(
                        "aria-label",
                        `Card ${secondCard.dataset.cardNumber}, face down`
                    );

                    firstCard.setAttribute("aria-pressed", "false");
                    secondCard.setAttribute("aria-pressed", "false");

                    // Turn cards face down
                    firstCard.classList.remove("flipped");
                    secondCard.classList.remove("flipped");

                    resetTurn();

                    flipTimeout = null;

                }, flipDelay);

            }

        });

    });

}

// 5. Reset turn function
function resetTurn() {

    firstCard = null;

    secondCard = null;

    lockBoard = false;

}

// 6. Restart game function
function restartGame() {

    // Cancel pending timers
    clearTimeout(flipTimeout);
    clearTimeout(completionTimeout);

    // Reset game timer
    clearInterval(timerInterval);
    timerInterval = null;
    seconds = 0;
    timerDisplay.textContent = "00:00";

    flipTimeout = null;
    completionTimeout = null;

    // Reset game variables
    moves = 0;
    score = 0;
    matchedPairs = 0;

    firstCard = null;
    secondCard = null;

    lockBoard = false;

    // Reset displayed values
    movesDisplay.textContent = moves;
    scoreDisplay.textContent = score;
    // Hide completion screen
    completionScreen.hidden = true;

    gameStatus.textContent =
        "New game started! Find all 8 matching pairs.";

    // Generate a fresh game
    startGame();

}

// 7. Restart button event
restartButton.addEventListener("click", restartGame);

// Play Again button event
playAgainButton.addEventListener("click", restartGame);

// 8. Difficulty button events
difficultyButtons.forEach(button => {

    button.addEventListener("click", function () {

        currentDifficulty = button.dataset.level;

        flipDelay = difficultySettings[currentDifficulty];

        // Highlight selected difficulty
        difficultyButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        // Restart game with new difficulty
        restartGame();

    });

});

// Set Easy as default
document.querySelector('[data-level="easy"]').classList.add("active");

// 9. Start game when page loads
startGame();

