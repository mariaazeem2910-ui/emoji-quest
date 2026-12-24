
// MINI GAME HUB - MEMORY MATCH

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const homeScreen = $("home-screen");
  const memoryScreen = $("memory-screen");
  const memoryGrid = $("memory-grid");

  const movesDisplay = $("moves");
  const timerDisplay = $("timer");
  const matchesDisplay = $("matches");

  const difficultySelect = $("difficulty");
  const winMessage = $("win-message");
  const winDetails = $("win-details");

  const emojis = [
    "🐸", "🍕", "🚀", "🐼", "🌈", "🍓",
    "🦊", "⚽", "🐙", "🎸", "🍩", "🦋",
    "🐳", "🍉", "🦁", "🌻"
  ];

  const pairCounts = {
    easy: 8,
    medium: 10,
    hard: 12
  };

  let firstCard = null;
  let secondCard = null;
  let locked = false;
  let moves = 0;
  let matches = 0;
  let seconds = 0;
  let timerInterval = null;
  let gameStarted = false;

  let bestTimes = {};

  try {
    bestTimes = JSON.parse(
      localStorage.getItem("memoryBestTimes") || "{}"
    );

    if (!bestTimes || typeof bestTimes !== "object" ||
        Array.isArray(bestTimes)) {
      bestTimes = {};
    }
  } catch (error) {
    bestTimes = {};
  }

  function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function updateTimer() {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    timerDisplay.textContent =
      String(minutes).padStart(2, "0") + ":" +
      String(remaining).padStart(2, "0");
  }

  function updateStats() {
    movesDisplay.textContent = moves;

    matchesDisplay.textContent =
      matches + " / " + pairCounts[difficultySelect.value];

    updateTimer();
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    gameStarted = false;
  }

  function startTimer() {
    if (gameStarted) return;

    gameStarted = true;

    timerInterval = setInterval(() => {
      seconds++;
      updateTimer();
    }, 1000);
  }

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

    const totalPairs = pairCounts[difficultySelect.value];
    const selected = shuffle(emojis).slice(0, totalPairs);

    const cards = shuffle([...selected, ...selected]);

    memoryGrid.innerHTML = "";

    cards.forEach((emoji) => {
      const card = document.createElement("button");

      card.type = "button";
      card.className = "memory-card";
      card.textContent = "❓";
      card.dataset.emoji = emoji;
      card.setAttribute("aria-label", "Hidden card");

      card.addEventListener("click", () => flipCard(card));

      memoryGrid.appendChild(card);
    });
  }

  function resetTurn() {
    firstCard = null;
    secondCard = null;
    locked = false;
  }

  function finishGame() {
    stopTimer();

    const difficulty = difficultySelect.value;
    const oldBest = bestTimes[difficulty];

    let newRecord = false;

    if (oldBest === undefined || seconds < oldBest) {
      bestTimes[difficulty] = seconds;

      try {
        localStorage.setItem(
          "memoryBestTimes",
          JSON.stringify(bestTimes)
        );
      } catch (error) {
        // Game can still finish if storage is unavailable.
      }

      newRecord = true;
    }

    winMessage.classList.remove("hidden");

    winDetails.textContent =
      "All pairs matched in " + moves +
      " moves and " + timerDisplay.textContent +
      (newRecord ? ". 🏆 New best time!" : ".");
  }

  function flipCard(card) {
    if (locked || card === firstCard) return;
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

      const previousFirst = firstCard;
      const previousSecond = secondCard;

      setTimeout(() => {
        previousFirst.classList.remove("flipped");
        previousSecond.classList.remove("flipped");

        previousFirst.textContent = "❓";
        previousSecond.textContent = "❓";

        previousFirst.setAttribute("aria-label", "Hidden card");
        previousSecond.setAttribute("aria-label", "Hidden card");

        resetTurn();
      }, 850);
    }
  }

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

  // Connect buttons safely.

  $("memory-card").addEventListener("click", openMemoryGame);
  $("back-button").addEventListener("click", goHome);

  $("home-link").addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });

  $("restart-button").addEventListener("click", startGame);
  $("play-again-button").addEventListener("click", startGame);

  difficultySelect.addEventListener("change", startGame);

  // Initial setup.
  updateStats();
});
