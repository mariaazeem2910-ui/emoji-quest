const gameNames = {
  animals: "🐯 Animal Quiz",
  movies: "🎬 Movie Quiz",
  places: "🌍 Place Quiz",
  food: "🍕 Food Quiz",
  objects: "⌚ Object Quiz",
  sports: "⚽ Sports Quiz"
};

function openGame(category) {
  const name = gameNames[category];

  if (!name) return;

  alert(
    name + "\n\nYour 20-level challenge is coming soon! 🎮"
  );
}
