const canvas = document.getElementById("spectroscope-canvas");
const ctx = canvas.getContext("2d");
const clearBtn = document.getElementById("clear-btn");

let isDrawing = false;
let lastX = 0;
let lastY = 0;
let canvasWidth = 0;
let canvasHeight = 0;

const BACKGROUND_COLOR = "#0d0f14";

function fillBackground() {
  ctx.fillStyle = BACKGROUND_COLOR;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvasWidth = rect.width;
  canvasHeight = rect.height;

  canvas.width = Math.floor(canvasWidth * dpr);
  canvas.height = Math.floor(canvasHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  fillBackground();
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

  ctx.strokeStyle = "#e6e8ee";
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

function clearCanvas() {
  fillBackground();
}

window.addEventListener("resize", resizeCanvas);
canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
window.addEventListener("pointerup", stopDrawing);
clearBtn.addEventListener("click", clearCanvas);

resizeCanvas();
