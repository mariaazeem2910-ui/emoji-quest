// MINI GAME HUB - MEMORY MATCH

const homeScreen = document.getElementById("home-screen");
const memoryScreen = document.getElementById("memory-screen");

const memoryGrid = document.getElementById("memory-grid");
const movesDisplay = document.getElementById("moves");
const timerDisplay = document.getElementById("timer");
const matchesDisplay = document.getElementById("matches");

const difficultySelect = document.getElementById("difficulty");
const winMessage = document.getElementById("win-message");
const winDetails = document.getElementById("win-details");

const restartButton = document.getElementById("restart-button");
const playAgainButton = document.getElementById("play-again-button");

const animalCard = document.getElementById("memory-card");
const backButton = document.getElementById("back-button");
const homeLink = document.getElementById("home-link");

const emojis = [
  "🐸", "🍕", "🚀", "🐼", "🌈", "🍓",
  "🦊", "⚽", "🐙", "🎸", "🍩", "🦋",
  "🐳", "🍉", "🦁", "🌻"
];

let firstCard = null;
let secondCard = null;
let locked = false;

let moves = 0;
let matches = 0;
let seconds = 0;

let timerInterval = null;
let gameStarted = false;

let bestTimes = JSON.parse(
  localStorage.getItem("memoryBestTimes") || "{}"
);

const pairCounts = {
  easy: 8,
  medium: 10,
  hard: 12
};

// OPEN GAME

function openMemoryGame() {
  homeScreen.classList.add("hidden");
  memoryScreen.classList.remove("hidden");
  startGame();
}

function goHome() {
  stopTimer();
  memoryScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");
}

// TIMER

function startTimer() {
  if (gameStarted) return;

  gameStarted = true;

  timerInterval = setInterval(() => {
    seconds++;
    updateTimer();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  gameStarted = false;
}

function updateTimer() {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(remainingSeconds).padStart(2, "0");
}

// START GAME

function startGame() {
  stopTimer();

  firstCard = null;
  secondCard = null;
  locked = false;

  moves = 0;
  matches = 0;
  seconds = 0;

  updateStats();

  winMessage.classList.add("hidden");

  const difficulty = difficultySelect.value;
  const totalPairs = pairCounts[difficulty];

  matchesDisplay.textContent = "0 / " + totalPairs;

  const selectedEmojis = shuffle([...emojis]).slice(0, totalPairs);

  const cards = shuffle([
    ...selectedEmojis,
    ...selectedEmojis
  ]);

  memoryGrid.innerHTML = "";

  cards.forEach((emoji, index) => {
    const card = document.createElement("button");

    card.className = "memory-card";
    card.textContent = "❓";
    card.dataset.emoji = emoji;
    card.dataset.index = index;
    card.setAttribute("aria-label", "Hidden card");

    card.addEventListener("click", () => flipCard(card));

    memoryGrid.appendChild(card);
  });
}

// SHUFFLE

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// FLIP CARDS

function flipCard(card) {
  if (locked) return;
  if (card === firstCard) return;
  if (card.classList.contains("flipped")) return;
  if (card.classList.contains("matched")) return;

  startTimer();

  card.classList.add("flipped");
  card.textContent = card.dataset.emoji;
  card.setAttribute("aria-label", card.dataset.emoji);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves++;

  updateStats();

  if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    firstCard.disabled = true;
    secondCard.disabled = true;

    matches++;

    resetTurn();
    updateStats();

    if (matches === pairCounts[difficultySelect.value]) {
      finishGame();
    }

  } else {
    locked = true;

    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");

      firstCard.textContent = "❓";
      secondCard.textContent = "❓";

      firstCard.setAttribute("aria-label", "Hidden card");
      secondCard.setAttribute("aria-label", "Hidden card");

      resetTurn();
    }, 850);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  locked = false;
}

// STATS

function updateStats() {
  movesDisplay.textContent = moves;
  matchesDisplay.textContent =
    matches + " / " + pairCounts[difficultySelect.value];

  updateTimer();
}

// WIN

function finishGame() {
  stopTimer();

  const difficulty = difficultySelect.value;
  const oldBest = bestTimes[difficulty];

  let newRecord = false;

  if (oldBest === undefined || seconds < oldBest) {
    bestTimes[difficulty] = seconds;
    localStorage.setItem(
      "memoryBestTimes",
      JSON.stringify(bestTimes)
    );
    newRecord = true;
  }

  winMessage.classList.remove("hidden");

  winDetails.textContent =
    "You matched all pairs in " + moves +
    " moves and " + timerDisplay.textContent + "." +
    (newRecord ? " 🏆 New best time!" : "");
}

// BUTTONS

animalCard.addEventListener("click", openMemoryGame);

backButton.addEventListener("click", goHome);

homeLink.addEventListener("click", function(event) {
  event.preventDefault();
  goHome();
});

restartButton.addEventListener("click", startGame);

playAgainButton.addEventListener("click", startGame);

difficultySelect.addEventListener("change", startGame);

// INITIAL SETUP

updateStats();
