const ROWS = 8;
const COLS = 9;
const MIN_VALUE = 1;
const MAX_VALUE = 9;

const boardEl = document.getElementById("board");
const selectionRect = document.getElementById("selection-rect");
const currentSumEl = document.getElementById("current-sum");
const removedCountEl = document.getElementById("removed-count");
const resetBtn = document.getElementById("reset-btn");

let apples = []; // 2D 배열: { value, removed, el }
let isDragging = false;
let dragStart = null;
let removedCount = 0;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function createBoard() {
  boardEl.innerHTML = "";
  apples = [];
  removedCount = 0;
  removedCountEl.textContent = "0";
  currentSumEl.textContent = "0";

  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const value = randomInt(MIN_VALUE, MAX_VALUE);
      const cell = document.createElement("div");
      cell.className = "apple";
      cell.dataset.row = String(r);
      cell.dataset.col = String(c);

      const inner = document.createElement("div");
      inner.className = "apple-inner";
      inner.textContent = String(value);
      cell.appendChild(inner);

      boardEl.appendChild(cell);
      row.push({ value, removed: false, el: cell });
    }
    apples.push(row);
  }
}

function getRect(el) {
  return el.getBoundingClientRect();
}

function getSelectionBox(start, current) {
  const left = Math.min(start.x, current.x);
  const top = Math.min(start.y, current.y);
  const width = Math.abs(start.x - current.x);
  const height = Math.abs(start.y - current.y);
  return { left, top, width, height, right: left + width, bottom: top + height };
}

function isIntersecting(a, b) {
  return !(a.left > b.right || a.right < b.left || a.top > b.bottom || a.bottom < b.top);
}

function updateSelectionVisual(box) {
  if (!box) {
    selectionRect.classList.add("hidden");
    return;
  }

  selectionRect.classList.remove("hidden");
  selectionRect.style.left = `${box.left + window.scrollX}px`;
  selectionRect.style.top = `${box.top + window.scrollY}px`;
  selectionRect.style.width = `${box.width}px`;
  selectionRect.style.height = `${box.height}px`;
}

function clearAppleSelectionClasses() {
  apples.forEach((row) =>
    row.forEach((apple) => {
      apple.el.classList.remove("selected");
    }),
  );
}

function getApplesInSelection(box) {
  const selected = [];
  apples.forEach((row) =>
    row.forEach((apple) => {
      if (apple.removed) return;
      const rect = getRect(apple.el);
      const rectBox = {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      };
      if (isIntersecting(box, rectBox)) {
        selected.push(apple);
      }
    }),
  );
  return selected;
}

function applySelection(box) {
  clearAppleSelectionClasses();
  if (!box) {
    currentSumEl.textContent = "0";
    return;
  }

  const selected = getApplesInSelection(box);
  let sum = 0;
  selected.forEach((apple) => {
    sum += apple.value;
    apple.el.classList.add("selected");
  });
  currentSumEl.textContent = String(sum);
  return { selected, sum };
}

function removeApples(selected) {
  selected.forEach((apple) => {
    if (apple.removed) return;
    apple.removed = true;
    apple.el.classList.add("removed");
    removedCount += 1;
  });
  removedCountEl.textContent = String(removedCount);
}

function handleDragEnd(box) {
  const result = applySelection(box);
  if (!result) return;

  const { selected, sum } = result;

  if (sum === 10 && selected.length > 0) {
    removeApples(selected);
  }

  setTimeout(() => {
    clearAppleSelectionClasses();
    currentSumEl.textContent = "0";
  }, 140);
}

function handlePointerDown(e) {
  if (e.button !== undefined && e.button !== 0) return;
  isDragging = true;
  const point = e.touches ? e.touches[0] : e;
  dragStart = { x: point.clientX, y: point.clientY };
  updateSelectionVisual({
    left: dragStart.x,
    top: dragStart.y,
    width: 0,
    height: 0,
    right: dragStart.x,
    bottom: dragStart.y,
  });
}

function handlePointerMove(e) {
  if (!isDragging || !dragStart) return;
  const point = e.touches ? e.touches[0] : e;
  const box = getSelectionBox(dragStart, { x: point.clientX, y: point.clientY });
  updateSelectionVisual(box);
  applySelection(box);
}

function handlePointerUp(e) {
  if (!isDragging || !dragStart) return;
  const point = e.changedTouches ? e.changedTouches[0] : e;
  const box = getSelectionBox(dragStart, { x: point.clientX, y: point.clientY });
  isDragging = false;
  dragStart = null;
  updateSelectionVisual(null);
  handleDragEnd(box);
}

function attachEvents() {
  boardEl.addEventListener("mousedown", handlePointerDown);
  window.addEventListener("mousemove", handlePointerMove);
  window.addEventListener("mouseup", handlePointerUp);

  boardEl.addEventListener("touchstart", handlePointerDown, { passive: true });
  window.addEventListener("touchmove", handlePointerMove, { passive: true });
  window.addEventListener("touchend", handlePointerUp);

  resetBtn.addEventListener("click", () => {
    createBoard();
  });
}

window.addEventListener("DOMContentLoaded", () => {
  createBoard();
  attachEvents();
});

