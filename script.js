const canvas = document.getElementById("spectroscope-canvas");
const ctx = canvas.getContext("2d");
const clearBtn = document.getElementById("clear-btn");

let isDrawing = false;
let lastX = 0;
let lastY = 0;
let canvasWidth = 0;
let canvasHeight = 0;

const player = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  speed: 240,
  radius: 14,
  facingAngle: 0,
  initialized: false,
};

const PALETTE = {
  parchmentLight: "#f6ecd6",
  parchmentMid: "#efe1c3",
  parchmentEdge: "#dec79e",
  scrollRoller: "#3b281c",
  scrollGold: "#b98e4c",
  borderInk: "rgba(110, 82, 52, 0.35)",
  guideLine: "rgba(130, 98, 62, 0.14)",
  sealRed: "#b3382c",
  sumiInk: "#1e1b18",
};

function drawScrollDecorations() {
  const margin = Math.min(canvasWidth, canvasHeight) * 0.05;
  const rollerHeight = 10;

  // Top & bottom scroll rods
  ctx.fillStyle = PALETTE.scrollRoller;
  ctx.fillRect(0, 0, canvasWidth, rollerHeight);
  ctx.fillRect(0, canvasHeight - rollerHeight, canvasWidth, rollerHeight);

  // Gold trim along scroll rods
  ctx.fillStyle = PALETTE.scrollGold;
  ctx.fillRect(0, rollerHeight, canvasWidth, 2);
  ctx.fillRect(0, canvasHeight - rollerHeight - 2, canvasWidth, 2);

  // Inner double-line calligraphy frame
  ctx.strokeStyle = PALETTE.borderInk;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    margin,
    margin + rollerHeight * 0.5,
    canvasWidth - margin * 2,
    canvasHeight - margin * 2 - rollerHeight
  );

  ctx.lineWidth = 0.75;
  ctx.strokeRect(
    margin + 6,
    margin + rollerHeight * 0.5 + 6,
    canvasWidth - (margin + 6) * 2,
    canvasHeight - (margin + 6) * 2 - rollerHeight
  );

  // Subtle calligraphy centerlines
  ctx.save();
  ctx.strokeStyle = PALETTE.guideLine;
  ctx.setLineDash([6, 8]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(canvasWidth / 2, margin + rollerHeight);
  ctx.lineTo(canvasWidth / 2, canvasHeight - margin - rollerHeight);
  ctx.moveTo(margin + 12, canvasHeight / 2);
  ctx.lineTo(canvasWidth - margin - 12, canvasHeight / 2);
  ctx.stroke();
  ctx.restore();

  // Vermilion hanko-style seal stamp in bottom-right
  const sealSize = 26;
  const sealX = canvasWidth - margin - sealSize - 16;
  const sealY = canvasHeight - margin - rollerHeight - sealSize - 14;
  ctx.save();
  ctx.strokeStyle = PALETTE.sealRed;
  ctx.lineWidth = 2;
  ctx.strokeRect(sealX, sealY, sealSize, sealSize);
  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = "bold 12px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("印", sealX + sealSize / 2, sealY + sealSize / 2 + 1);
  ctx.restore();
}

function fillBackground() {
  const gradient = ctx.createRadialGradient(
    canvasWidth * 0.5,
    canvasHeight * 0.5,
    Math.min(canvasWidth, canvasHeight) * 0.15,
    canvasWidth * 0.5,
    canvasHeight * 0.5,
    Math.max(canvasWidth, canvasHeight) * 0.75
  );
  gradient.addColorStop(0, PALETTE.parchmentLight);
  gradient.addColorStop(0.65, PALETTE.parchmentMid);
  gradient.addColorStop(1, PALETTE.parchmentEdge);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Subtle horizontal paper fibers
  ctx.strokeStyle = "rgba(120, 90, 55, 0.04)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 18; y < canvasHeight; y += 14) {
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
  }
  ctx.stroke();

  drawScrollDecorations();
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.facingAngle);

  // Outer gold ring
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.sumiInk;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.scrollGold;
  ctx.stroke();

  // Simple directional nib/pointer indicator
  ctx.beginPath();
  ctx.moveTo(player.radius + 5, 0);
  ctx.lineTo(player.radius - 4, -5);
  ctx.lineTo(player.radius - 4, 5);
  ctx.closePath();
  ctx.fillStyle = PALETTE.sealRed;
  ctx.fill();

  ctx.restore();
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvasWidth = rect.width;
  canvasHeight = rect.height;

  canvas.width = Math.floor(canvasWidth * dpr);
  canvas.height = Math.floor(canvasHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (!player.initialized) {
    player.x = canvasWidth / 2;
    player.y = canvasHeight / 2;
    player.initialized = true;
  }

  fillBackground();
  drawPlayer();
}

function getPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function startDrawing(event) {
  isDrawing = true;
  const pos = getPointerPosition(event);
  lastX = pos.x;
  lastY = pos.y;
}

function draw(event) {
  if (!isDrawing) return;
  const pos = getPointerPosition(event);

  ctx.strokeStyle = PALETTE.sumiInk;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();

  lastX = pos.x;
  lastY = pos.y;
}

function stopDrawing() {
  isDrawing = false;
}

const keys = new Set();
let lastFrameTime = performance.now();

function handleKeyDown(event) {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
}

function handleKeyUp(event) {
  keys.delete(event.key.toLowerCase());
}

function updatePlayer(dt) {
  let moveX = 0;
  let moveY = 0;

  if (keys.has("arrowleft") || keys.has("a")) moveX -= 1;
  if (keys.has("arrowright") || keys.has("d")) moveX += 1;
  if (keys.has("arrowup") || keys.has("w")) moveY -= 1;
  if (keys.has("arrowdown") || keys.has("s")) moveY += 1;

  if (moveX !== 0 || moveY !== 0) {
    const length = Math.hypot(moveX, moveY);
    moveX /= length;
    moveY /= length;
    player.facingAngle = Math.atan2(moveY, moveX);
  }

  player.vx = moveX * player.speed;
  player.vy = moveY * player.speed;

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  const rollerHeight = 10;
  const minX = player.radius;
  const maxX = Math.max(minX, canvasWidth - player.radius);
  const minY = rollerHeight + player.radius;
  const maxY = Math.max(minY, canvasHeight - rollerHeight - player.radius);

  player.x = Math.max(minX, Math.min(maxX, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));
}

function gameLoop(now) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  updatePlayer(dt);
  fillBackground();
  drawPlayer();

  requestAnimationFrame(gameLoop);
}

function clearCanvas() {
  if (!player.initialized) {
    player.x = canvasWidth / 2;
    player.y = canvasHeight / 2;
    player.initialized = true;
  }

  fillBackground();
  drawPlayer();
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => keys.clear());
canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
window.addEventListener("pointerup", stopDrawing);
clearBtn.addEventListener("click", clearCanvas);

resizeCanvas();
requestAnimationFrame(gameLoop);
