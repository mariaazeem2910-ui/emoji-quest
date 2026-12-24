
  const puzzles = [
  ["🐈 + 🐟", "catfish", "CAT + FISH = CATFISH"],
  ["🐂 + 🐸", "bullfrog", "BULL + FROG = BULLFROG"],
  ["🐉 + 🪰", "dragonfly", "DRAGON + FLY = DRAGONFLY"],
  ["🌊 + 🐎", "seahorse", "SEA + HORSE = SEAHORSE"],
  ["⭐ + 🐟", "starfish", "STAR + FISH = STARFISH"],
  ["🪼 + 🐟", "jellyfish", "JELLY + FISH = JELLYFISH"],
  ["🦁 + 🐟", "lionfish", "LION + FISH = LIONFISH"],
  ["🐕 + 🐟", "dogfish", "DOG + FISH = DOGFISH"],
  ["🗡️ + 🐟", "swordfish", "SWORD + FISH = SWORDFISH"],
  ["🤡 + 🐟", "clownfish", "CLOWN + FISH = CLOWNFISH"],
  ["🥇 + 🐟", "goldfish", "GOLD + FISH = GOLDFISH"],
  ["😇 + 🐟", "angelfish", "ANGEL + FISH = ANGELFISH"],
  ["🐚 + 🐟", "shellfish", "SHELL + FISH = SHELLFISH"],
  ["🐯 + 🦈", "tiger shark", "TIGER + SHARK = TIGER SHARK"],
  ["🔨 + 👤 + 🦈", "hammerhead shark", "HAMMER + HEAD + SHARK = HAMMERHEAD SHARK"],
  ["🔵 + 🐋", "blue whale", "BLUE + WHALE = BLUE WHALE"],
  ["🌊 + 🦁", "sea lion", "SEA + LION = SEA LION"],
  ["🔴 + 🐼", "red panda", "RED + PANDA = RED PANDA"],
  ["🌾 + 🦘", "grasshopper", "GRASS + HOPPER = GRASSHOPPER"],
  ["🔥 + 🪰", "firefly", "FIRE + FLY = FIREFLY"],
  ["🍃 + 🦗", "leafhopper", "LEAF + HOPPER = LEAFHOPPER"],
  ["🐞 + 👩", "ladybug", "LADY + BUG = LADYBUG"],
  ["🍯 + 🐝", "honeybee", "HONEY + BEE = HONEYBEE"],
  ["💣 + 🐝", "bumblebee", "BUMBLE + BEE = BUMBLEBEE"],
  ["🌽 + 🐍", "corn snake", "CORN + SNAKE = CORN SNAKE"],
  ["👑 + 🐍", "king snake", "KING + SNAKE = KING SNAKE"],
  ["🔔 + 🐍", "rattlesnake", "RATTLE + SNAKE = RATTLESNAKE"],
  ["💧 + 🐍", "water snake", "WATER + SNAKE = WATER SNAKE"],
  ["🌍 + 🪱", "earthworm", "EARTH + WORM = EARTHWORM"],
  ["✨ + 🪱", "glowworm", "GLOW + WORM = GLOWWORM"],
  ["🥛 + 🪱", "silkworm", "SILK + WORM = SILKWORM"],
  ["🌳 + 👁️ + 🐸", "tree frog", "TREE + FROG = TREE FROG"],
  ["🌳 + 🦎", "tree lizard", "TREE + LIZARD = TREE LIZARD"],
  ["🌊 + 🐢", "sea turtle", "SEA + TURTLE = SEA TURTLE"],
  ["🌊 + 🐍", "sea snake", "SEA + SNAKE = SEA SNAKE"],
  ["🌊 + 🐦", "seabird", "SEA + BIRD = SEABIRD"],
  ["⚫ + 🐦", "blackbird", "BLACK + BIRD = BLACKBIRD"],
  ["🔵 + 🐦", "bluebird", "BLUE + BIRD = BLUEBIRD"],
  ["🤗 + 🐦", "hummingbird", "HUMMING + BIRD = HUMMINGBIRD"],
  ["🪵 + 🐦", "woodpecker", "WOOD + PECKER = WOODPECKER"],
  ["👑 + 🐦", "kingfisher", "KING + FISHER = KINGFISHER"],
  ["🦚 + 🥜", "peacock", "PEA + COCK = PEACOCK"],
  ["🦷 + 🐋", "toothed whale", "TOOTHED + WHALE = TOOTHED WHALE"],
  ["🧊 + 🐻", "polar bear", "POLAR + BEAR = POLAR BEAR"],
  ["🌙 + 🐻", "moon bear", "MOON + BEAR = MOON BEAR"],
  ["🌲 + 🐿️", "tree squirrel", "TREE + SQUIRREL = TREE SQUIRREL"],
  ["🌾 + 🐕", "prairie dog", "PRAIRIE + DOG = PRAIRIE DOG"],
  ["🪨 + 🐟", "rockfish", "ROCK + FISH = ROCKFISH"],
  ["🧈 + 🪰", "butterfly", "BUTTER + FLY = BUTTERFLY"],
  ["🦌 + 🪰", "deer fly", "DEER + FLY = DEER FLY"]
];

const homeScreen = document.getElementById("home-screen");
const levelsScreen = document.getElementById("levels-screen");
const gameScreen = document.getElementById("game-screen");

const coinDisplay = document.getElementById("coins");
const levelGrid = document.getElementById("level-grid");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");

const puzzleEmojis = document.getElementById("puzzle-emojis");
const levelTitle = document.getElementById("level-title");
const answerInput = document.getElementById("answer-input");
const feedback = document.getElementById("feedback");
const hintText = document.getElementById("hint-text");

let coins = Number(localStorage.getItem("emojiCoins"));

if (!Number.isFinite(coins) || coins < 0) coins = 100;

let completed = JSON.parse(
  localStorage.getItem("animalCompleted") || "[]"
);

let unlocked = Number(
  localStorage.getItem("animalUnlocked") || 1
);

let usedHints = JSON.parse(
  localStorage.getItem("animalHints") || "[]"
);

let currentLevel = 1;
let solved = false;

function saveProgress() {
  localStorage.setItem("emojiCoins", coins);
  localStorage.setItem("animalCompleted", JSON.stringify(completed));
  localStorage.setItem("animalUnlocked", unlocked);
  localStorage.setItem("animalHints", JSON.stringify(usedHints));
}

function updateCoins() {
  coinDisplay.textContent = coins;
}

function openGame(category) {
  if (category !== "animals") return;
  showLevels();
}

function comingSoon(name) {
  alert(name + " is coming soon!");
}

function goHome() {
  homeScreen.classList.remove("hidden");
  levelsScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
}

function showLevels() {
  homeScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  levelsScreen.classList.remove("hidden");

  renderLevels();
}

function renderLevels() {
  levelGrid.innerHTML = "";

  const completedCount = completed.length;

  progressText.textContent = completedCount + " / 100";
  progressFill.style.width = completedCount + "%";

  for (let i = 1; i <= 100; i++) {
    const button = document.createElement("button");
    button.className = "level-button";
    button.textContent = i;

    if (completed.includes(i)) {
      button.classList.add("completed");
      button.textContent = "✓";
      button.title = "Level " + i + " completed";
    } else if (i <= unlocked) {
      button.classList.add("unlocked");
      button.title = "Play Level " + i;
    } else {
      button.classList.add("locked");
      button.textContent = "🔒";
      button.disabled = true;
    }

    if (i <= unlocked) {
      button.addEventListener("click", () => startLevel(i));
    }

    levelGrid.appendChild(button);
  }
}

function startLevel(level) {
  if (level < 1 || level > unlocked) return;

  currentLevel = level;
  solved = completed.includes(level);

  homeScreen.classList.add("hidden");
  levelsScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  const puzzle = puzzles[level - 1];

  levelTitle.textContent = "Level " + level;
  puzzleEmojis.textContent = puzzle[0];

  answerInput.value = "";
  answerInput.disabled = solved;

  feedback.textContent = solved
    ? "✓ Already completed! You can replay this level."
    : "";

  feedback.style.color = "#55c99f";
  hintText.textContent = "";

  const oldNext = document.getElementById("next-level-button");
  if (oldNext) oldNext.remove();

  updateCoins();
}

function normalizeAnswer(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, "");
}

function checkAnswer() {
  if (solved) return;

  const answer = normalizeAnswer(answerInput.value);
  const correct = normalizeAnswer(puzzles[currentLevel - 1][1]);

  if (!answer) {
    feedback.textContent = "Type your answer first!";
    feedback.style.color = "#ffd76a";
    return;
  }

  if (answer === correct) {
    solved = true;

    if (!completed.includes(currentLevel)) {
      completed.push(currentLevel);
      coins += 10;
    }

    if (currentLevel === unlocked && unlocked < 100) {
      unlocked++;
    }

    saveProgress();
    updateCoins();

    feedback.textContent =
  "🎉 Correct! +10 coins! " +
  puzzles[currentLevel - 1][2];
    feedback.style.color = "#55c99f";

    answerInput.disabled = true;

    const nextButton = document.createElement("button");
    nextButton.id = "next-level-button";
    nextButton.className = "submit-button";

    nextButton.textContent =
      currentLevel === 100 ? "Finish Game 🏆" : "Next Level →";

    nextButton.onclick = () => {
      if (currentLevel < 100) {
        startLevel(currentLevel + 1);
      } else {
        showLevels();
      }
    };

    document.querySelector(".puzzle-card").appendChild(nextButton);
  } else {
    feedback.textContent = "Not quite! Try again. 🤔";
    feedback.style.color = "#ff8585";
  }
}

function useHint() {
  if (solved) return;

  if (usedHints.includes(currentLevel)) {
    hintText.textContent = "You've already used the hint for this level.";
    return;
  }

  if (coins < 20) {
    hintText.textContent = "Not enough coins! Complete levels to earn more.";
    return;
  }

  const answer = puzzles[currentLevel - 1][1];

  coins -= 20;
  usedHints.push(currentLevel);

  saveProgress();
  updateCoins();

  hintText.textContent =
    "Hint: The answer starts with " + answer[0].toUpperCase() + ".";
}

answerInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    checkAnswer();
  }
});

updateCoins();
