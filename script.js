const symbols = ["🍓", "🌿", "🍋", "🌼", "🍒", "🍄", "🍊", "🪻", "🍉", "🌷", "🍇", "🌵"];
const firstRoundSymbols = symbols.slice(0, 8);
const board = document.querySelector("#board");
const movesDisplay = document.querySelector("#moves");
const timerDisplay = document.querySelector("#timer");
const message = document.querySelector("#message");
const restartButton = document.querySelector("#restart");
const nextRoundButton = document.querySelector("#next-round");
const roundDisplay = document.querySelector("#round");
const roundPairsDisplay = document.querySelector("#round-pairs");

let firstCard = null;
let secondCard = null;
let locked = false;
let round = 1;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerInterval = null;
let hasStarted = false;

function getRoundSymbols() {
  return round === 1 ? firstRoundSymbols : symbols;
}

function shuffle(cards) {
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[randomIndex]] = [cards[randomIndex], cards[index]];
  }
  return cards;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const remainingSeconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function startTimer() {
  if (hasStarted) return;
  hasStarted = true;
  timerInterval = window.setInterval(() => {
    seconds += 1;
    timerDisplay.textContent = formatTime(seconds);
  }, 1000);
}

function createCard(symbol, index) {
  const card = document.createElement("button");
  card.className = "card";
  card.type = "button";
  card.dataset.symbol = symbol;
  card.setAttribute("aria-label", `Carta ${index + 1}, fechada`);
  card.innerHTML = `
    <span class="card__back" aria-hidden="true">✳</span>
    <span class="card__face" aria-hidden="true">${symbol}</span>
  `;
  card.addEventListener("click", () => revealCard(card));
  return card;
}

function revealCard(card) {
  if (locked || card === firstCard || card.classList.contains("is-matched")) return;

  startTimer();
  card.classList.add("is-open");
  card.setAttribute("aria-label", `Carta revelada: ${card.dataset.symbol}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  locked = true;
  moves += 1;
  movesDisplay.textContent = moves;

  if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    firstCard.setAttribute("aria-label", `Par encontrado: ${firstCard.dataset.symbol}`);
    secondCard.setAttribute("aria-label", `Par encontrado: ${secondCard.dataset.symbol}`);
    matchedPairs += 1;
    resetTurn();

    if (matchedPairs === getRoundSymbols().length) {
      window.clearInterval(timerInterval);
      message.classList.add("is-win");
      if (round === 1) {
        message.textContent = `Rodada 1 concluída! Você encontrou os 8 pares em ${moves} jogadas e ${formatTime(seconds)}.`;
        nextRoundButton.hidden = false;
      } else {
        message.textContent = `Parabéns! Você concluiu as duas rodadas em ${moves} jogadas nesta rodada e ${formatTime(seconds)}.`;
      }
    } else {
      message.textContent = "Boa! Você encontrou um par.";
    }
    return;
  }

  message.textContent = "Não foi dessa vez. Tente novamente!";
  window.setTimeout(() => {
    firstCard.classList.remove("is-open");
    secondCard.classList.remove("is-open");
    firstCard.setAttribute("aria-label", "Carta fechada");
    secondCard.setAttribute("aria-label", "Carta fechada");
    resetTurn();
  }, 850);
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  locked = false;
}

function startRound(roundNumber) {
  window.clearInterval(timerInterval);
  firstCard = null;
  secondCard = null;
  locked = false;
  round = roundNumber;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  hasStarted = false;
  movesDisplay.textContent = "0";
  timerDisplay.textContent = "00:00";
  message.textContent = "Vire duas cartas para começar.";
  message.classList.remove("is-win");
  nextRoundButton.hidden = true;
  roundDisplay.textContent = round;

  const roundSymbols = getRoundSymbols();
  const pairCount = roundSymbols.length;
  roundPairsDisplay.textContent = `${pairCount} pares`;
  board.setAttribute("aria-label", `Tabuleiro de ${pairCount * 2} cartas`);
  const cards = shuffle([...roundSymbols, ...roundSymbols]);
  board.replaceChildren(...cards.map(createCard));
}

function startNewGame() {
  startRound(1);
}

restartButton.addEventListener("click", startNewGame);
nextRoundButton.addEventListener("click", () => startRound(2));
startNewGame();
