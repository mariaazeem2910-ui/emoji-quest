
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

  // ==================================
  // ARROW ESCAPE GAME
  // ==================================

  const arrowScreen = $("arrow-screen");
  const arrowBoard = $("arrow-board");
  const arrowMoves = $("arrow-moves");
  const arrowLives = $("arrow-lives");
  const arrowLevelNumber = $("arrow-level-number");
  const arrowDifficulty = $("arrow-difficulty");
  const arrowWin = $("arrow-win-message");

  let arrowLevel = 1;
  let arrowMoveCount = 0;
  let arrowLifeCount = 3;
  let arrowPaths = [];
  let arrowLocked = false;

  const arrowDirections = {
    right: [1, 0],
    left: [-1, 0],
    up: [0, -1],
    down: [0, 1]
  };

  // Each arrow is a winding path.
  // The final point is the arrowhead.

  const arrowLevels = [
    [
      { points: [[0,0],[1,0],[1,1],[2,1]], dir: "right" },
      { points: [[7,0],[6,0],[6,1],[5,1]], dir: "left" },
      { points: [[0,4],[1,4],[1,3],[2,3]], dir: "right" },
      { points: [[7,4],[6,4],[6,3],[5,3]], dir: "left" },
      { points: [[2,7],[2,6],[3,6],[3,5]], dir: "up" },
      { points: [[5,7],[5,6],[4,6],[4,5]], dir: "up" }
    ],
    [
      { points: [[0,1],[1,1],[1,2],[2,2]], dir: "right" },
      { points: [[7,1],[6,1],[6,2],[5,2]], dir: "left" },
      { points: [[0,6],[1,6],[1,5],[2,5]], dir: "right" },
      { points: [[7,6],[6,6],[6,5],[5,5]], dir: "left" },
      { points: [[3,7],[3,6],[4,6],[4,5]], dir: "up" },
      { points: [[4,0],[4,1],[3,1],[3,2]], dir: "down" }
    ]
  ];

  function openArrowGame() {
    homeScreen.classList.add("hidden");
    memoryScreen.classList.add("hidden");
    arrowScreen.classList.remove("hidden");
    startArrowLevel();
  }

  function closeArrowGame() {
    arrowScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
  }

  function startArrowLevel() {
    arrowLocked = false;
    arrowMoveCount = 0;
    arrowLifeCount = 3;

    const levelIndex = (arrowLevel - 1) % arrowLevels.length;

    arrowPaths = arrowLevels[levelIndex].map((item, index) => ({
      id: index,
      points: item.points.map(point => [...point]),
      dir: item.dir,
      removed: false
    }));

    arrowWin.classList.add("hidden");
    updateArrowStats();
    drawArrowBoard();
  }

  function updateArrowStats() {
    arrowMoves.textContent = arrowMoveCount;
    arrowLives.textContent = "❤️".repeat(arrowLifeCount) +
      "🖤".repeat(3 - arrowLifeCount);

    arrowLevelNumber.textContent = arrowLevel;
    arrowDifficulty.textContent =
      arrowLevel < 4 ? "Normal" : "Hard";
  }

  function drawArrowBoard() {
    const svgNS = "http://www.w3.org/2000/svg";

    arrowBoard.innerHTML = "";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 8 8");
    svg.setAttribute("preserveAspectRatio", "none");

    // Arrowhead marker.
    const defs = document.createElementNS(svgNS, "defs");
    const marker = document.createElementNS(svgNS, "marker");

    marker.setAttribute("markerWidth", "0.22");
marker.setAttribute("markerHeight", "0.22");
marker.setAttribute("markerUnits", "userSpaceOnUse");
marker.setAttribute("refX", "0.18");
marker.setAttribute("refY", "0.11");
marker.setAttribute("orient", "auto");

    const triangle = document.createElementNS(svgNS, "path");
    triangle.setAttribute("d", "M0,0 L0.22,0.11 L0,0.22 Z");
    triangle.setAttribute("fill", "#526caa");

    marker.appendChild(triangle);
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Draw each winding arrow.
    arrowPaths.forEach(arrow => {
      if (arrow.removed) return;

      const group = document.createElementNS(svgNS, "g");
      group.style.cursor = "pointer";

      const polyline = document.createElementNS(
        svgNS, "polyline"
      );

      const coordinates = arrow.points.map(point =>
        `${point[0] + 0.5},${point[1] + 0.5}`
      ).join(" ");

      polyline.setAttribute("points", coordinates);
      polyline.setAttribute("fill", "none");
      polyline.setAttribute("stroke", "#526caa");
      polyline.setAttribute("stroke-width", "0.10");
      polyline.setAttribute("stroke-linecap", "round");
      polyline.setAttribute("stroke-linejoin", "round");
      polyline.setAttribute("marker-end", "url(#arrow-head)");

      // Wider invisible hit area for easier tapping.
      const hitArea = polyline.cloneNode();
      hitArea.setAttribute("stroke", "transparent");
      hitArea.setAttribute("stroke-width", "0.35");
      hitArea.removeAttribute("marker-end");

      group.appendChild(polyline);
      group.appendChild(hitArea);

      group.addEventListener("click", () => {
        removeArrow(arrow.id);
      });

      svg.appendChild(group);
    });

    arrowBoard.appendChild(svg);
  }

  function isArrowBlocked(arrow) {
    const lastPoint = arrow.points[arrow.points.length - 1];
    const direction = arrowDirections[arrow.dir];

    let x = lastPoint[0] + direction[0];
    let y = lastPoint[1] + direction[1];

    while (x >= 0 && x < 8 && y >= 0 && y < 8) {
      const blocked = arrowPaths.some(other => {
        if (other.removed || other.id === arrow.id) {
          return false;
        }

        return other.points.some(point =>
          point[0] === x && point[1] === y
        );
      });

      if (blocked) return true;

      x += direction[0];
      y += direction[1];
    }

    return false;
  }

  function removeArrow(id) {
    if (arrowLocked) return;

    const arrow = arrowPaths.find(item => item.id === id);

    if (!arrow || arrow.removed) return;

    arrowMoveCount++;

    if (isArrowBlocked(arrow)) {
      arrowLifeCount--;
      updateArrowStats();

      if (arrowLifeCount <= 0) {
        arrowLocked = true;
        setTimeout(() => {
          alert("No lives left! Try the level again.");
          startArrowLevel();
        }, 250);
      }

      return;
    }

    arrow.removed = true;
    updateArrowStats();
    drawArrowBoard();

    if (arrowPaths.every(item => item.removed)) {
      arrowLocked = true;
      arrowWin.classList.remove("hidden");
    }
  }

  function arrowHint() {
    if (arrowLocked) return;

    const available = arrowPaths.find(item =>
      !item.removed && !isArrowBlocked(item)
    );

    if (available) {
      const oldColor = "#526caa";
      const svg = arrowBoard.querySelector("svg");

      if (!svg) return;

      const groups = svg.querySelectorAll("g");
      const group = groups[available.id];

      if (group) {
        group.querySelector("polyline").setAttribute(
          "stroke", "#23a66b"
        );

        setTimeout(() => {
          if (group.isConnected) {
            group.querySelector("polyline").setAttribute(
              "stroke", oldColor
            );
          }
        }, 1000);
      }
    }
  }

  // Connect Arrow Escape buttons.
  $("arrow-card").addEventListener("click", openArrowGame);
  $("arrow-back-button").addEventListener("click", closeArrowGame);
  $("arrow-restart").addEventListener("click", startArrowLevel);
  $("arrow-hint").addEventListener("click", arrowHint);

  $("arrow-next-level").addEventListener("click", () => {
    arrowLevel++;
    startArrowLevel();
  });

  $("arrow-settings").addEventListener("click", () => {
    alert("More difficulty settings coming soon!");
  });

  $("previous-level").addEventListener("click", () => {
    if (arrowLevel > 1) {
      arrowLevel--;
      startArrowLevel();
    }
  });

  // Initial setup.
  updateStats();
});
