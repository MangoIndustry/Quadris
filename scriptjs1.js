const gridElement = document.getElementById("grid");
const turnElement = document.getElementById("turn");
const scoreXElement = document.getElementById("scoreX");
const scoreOElement = document.getElementById("scoreO");
const statusElement = document.getElementById("status");
const restartButton = document.getElementById("restart");

let grid = Array(16).fill(""); // griglia 4x4
let turn = "X";
let score = { X: 0, O: 0 };
let gameOver = false;
let countedTris = new Set(); // tiene traccia dei tris già assegnati
const cellSize = 80; // dimensione cella in px

// === CREA LA GRIGLIA ===
function drawGrid() {
  gridElement.innerHTML = "";
  grid.forEach((cell, i) => {
    const div = document.createElement("div");
    div.classList.add("cell");
    div.textContent = cell;
    div.addEventListener("click", () => makeMove(i));
    gridElement.appendChild(div);
  });
}

// === MOSSA DEL GIOCATORE ===
function makeMove(index) {
  if (gameOver || grid[index] !== "") return;

  grid[index] = turn;
  drawGrid();

  // Controlla quadris
  const quad = checkQuadris(turn);
  if (quad) {
    drawLine(quad.type, quad.start, quad.end);
    statusElement.textContent = `🏆 ${turn} fa un QUADRIS e vince!`;
    gameOver = true;
    return;
  }

  // Conta tris
  const trisList = countTris(turn);
  if (trisList.length > 0) {
    trisList.forEach(tris => drawLine(tris.type, tris.start, tris.end));
    score[turn] += trisList.length;
    updateScore();
    statusElement.textContent = `+${trisList.length} punto per ${turn}!`;
  }

  // Controlla se la griglia è piena senza quadris
  if (grid.every(cell => cell !== "") && !gameOver) {
    gameOver = true;
    if (score.X > score.O) {
      statusElement.textContent = `🏆 X vince con ${score.X} punti!`;
    } else if (score.O > score.X) {
      statusElement.textContent = `🏆 O vince con ${score.O} punti!`;
    } else {
      statusElement.textContent = `⚖️ Pareggio! Entrambi hanno ${score.X} punti.`;
    }
  }

  // Cambio turno
  if (!gameOver) {
    turn = turn === "X" ? "O" : "X";
    turnElement.textContent = turn;
  }
}

// === CONTA I TRIS ===
function countTris(player) {
  const lines3 = [
    [0,1,2],[1,2,3],
    [4,5,6],[5,6,7],
    [8,9,10],[9,10,11],
    [12,13,14],[13,14,15],
    [0,4,8],[4,8,12],
    [1,5,9],[5,9,13],
    [2,6,10],[6,10,14],
    [3,7,11],[7,11,15],
    [0,5,10],[1,6,11],[4,9,14],[5,10,15],
    [2,5,8],[3,6,9],[6,9,12],[7,10,13]
  ];
  const newTris = [];
  for (let combo of lines3) {
    const key = combo.join(";");
    if (combo.every(i => grid[i] === player) && !countedTris.has(key)) {
      countedTris.add(key);
      // determina il tipo per la linea
      let type = "horizontal";
      if (combo[0]%4 === combo[1]%4) type = "vertical";
      else if ((combo[1]-combo[0]) === 5) type = "diag1";
      else if ((combo[1]-combo[0]) === 3) type = "diag2";
      newTris.push({ start: combo[0], end: combo[combo.length-1], type });
    }
  }
  return newTris;
}

// === CONTROLLA QUADRIS ===
function checkQuadris(player) {
  const lines4 = [
    { cells:[0,1,2,3], type:"horizontal" },
    { cells:[4,5,6,7], type:"horizontal" },
    { cells:[8,9,10,11], type:"horizontal" },
    { cells:[12,13,14,15], type:"horizontal" },
    { cells:[0,4,8,12], type:"vertical" },
    { cells:[1,5,9,13], type:"vertical" },
    { cells:[2,6,10,14], type:"vertical" },
    { cells:[3,7,11,15], type:"vertical" },
    { cells:[0,5,10,15], type:"diag1" },
    { cells:[3,6,9,12], type:"diag2" }
  ];
  for (let line of lines4) {
    if (line.cells.every(i => grid[i] === player)) {
      return { start: line.cells[0], end: line.cells[3], type: line.type };
    }
  }
  return null;
}

const canvas = document.getElementById("lines");
const ctx = canvas.getContext("2d");

function drawLine(type, startCell, endCell) {
  ctx.strokeStyle = "black";
  ctx.lineWidth = 4;

  // converte cella → coordinate pixel
  const cellToXY = index => {
    let row = Math.floor(index / 4);
    let col = index % 4;
    return {
      x: col * cellSize + cellSize / 2,
      y: row * cellSize + cellSize / 2
    };
  };

  const p1 = cellToXY(startCell);
  const p2 = cellToXY(endCell);

  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
}

// === AGGIORNA PUNTEGGIO ===
function updateScore() {
  scoreXElement.textContent = score.X;
  scoreOElement.textContent = score.O;
}

// === RICOMINCIA IL GIOCO ===
restartButton.addEventListener("click", () => {
  grid = Array(16).fill("");
  turn = "X";
  gameOver = false;
  statusElement.textContent = "";

  score = { X: 0, O: 0 };
  updateScore();

  countedTris.clear();

  // 🔥 RESET DEL CANVAS (importantissimo)
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  turnElement.textContent = turn;
});

// disegna la griglia iniziale
drawGrid();