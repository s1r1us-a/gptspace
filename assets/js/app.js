const signals = [
  {
    id: "origin",
    label: "Origin",
    kind: "Brief",
    x: 20,
    y: 30,
    color: "#43d4bf",
    summary: "The first stable version: static, readable, and ready for Pages.",
    stat: "Entry point",
    tone: "Clear",
  },
  {
    id: "orbit",
    label: "Orbit",
    kind: "System",
    x: 38,
    y: 18,
    color: "#f3b45d",
    summary: "A light file structure keeps future features easy to place.",
    stat: "No build",
    tone: "Lean",
  },
  {
    id: "pulse",
    label: "Pulse",
    kind: "Interface",
    x: 58,
    y: 35,
    color: "#79b8ff",
    summary: "Canvas motion and HTML controls share the same constellation state.",
    stat: "Interactive",
    tone: "Alive",
  },
  {
    id: "archive",
    label: "Archive",
    kind: "Storage",
    x: 78,
    y: 24,
    color: "#ff8b8b",
    summary: "Route notes stay in localStorage and never require a backend.",
    stat: "Local only",
    tone: "Private",
  },
  {
    id: "vector",
    label: "Vector",
    kind: "Route",
    x: 31,
    y: 68,
    color: "#b5f06a",
    summary: "The map tracks visited signals as a visible route through the page.",
    stat: "Memory",
    tone: "Directional",
  },
  {
    id: "horizon",
    label: "Horizon",
    kind: "Growth",
    x: 67,
    y: 74,
    color: "#f4df75",
    summary: "The project can expand through new static sections or JS modules.",
    stat: "Extendable",
    tone: "Open",
  },
];

const storageKey = "gptspace-state-v1";
const defaultState = {
  activeId: "origin",
  visited: ["origin"],
  notes: [],
};

const state = loadState();
const nodesLayer = document.querySelector("#nodesLayer");
const canvas = document.querySelector("#spaceCanvas");
const ctx = canvas.getContext("2d");
const noteForm = document.querySelector("#noteForm");
const noteInput = document.querySelector("#noteInput");
const savedNotes = document.querySelector("#savedNotes");

const elements = {
  activeKind: document.querySelector("#activeKind"),
  activeTitle: document.querySelector("#activeTitle"),
  activeSummary: document.querySelector("#activeSummary"),
  activeStat: document.querySelector("#activeStat"),
  activeTone: document.querySelector("#activeTone"),
  signalCount: document.querySelector("#signalCount"),
  logCount: document.querySelector("#logCount"),
  routeCount: document.querySelector("#routeCount"),
};

let animationFrame = 0;
let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return {
      ...defaultState,
      ...stored,
      visited: Array.isArray(stored?.visited) ? stored.visited : defaultState.visited,
      notes: Array.isArray(stored?.notes) ? stored.notes : defaultState.notes,
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function renderNodes() {
  nodesLayer.innerHTML = "";

  signals.forEach((signal) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "node-button";
    button.dataset.id = signal.id;
    button.style.left = `${signal.x}%`;
    button.style.top = `${signal.y}%`;
    button.style.setProperty("--node-color", signal.color);
    button.setAttribute("aria-label", signal.label);

    const label = document.createElement("span");
    label.textContent = signal.label;
    button.append(label);

    button.addEventListener("click", () => setActive(signal.id));
    nodesLayer.append(button);
  });
}

function setActive(id) {
  const signal = signals.find((item) => item.id === id) || signals[0];
  state.activeId = signal.id;

  if (!state.visited.includes(signal.id)) {
    state.visited.push(signal.id);
  }

  document.querySelectorAll(".node-button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.id === signal.id);
  });

  elements.activeKind.textContent = signal.kind;
  elements.activeTitle.textContent = signal.label;
  elements.activeSummary.textContent = signal.summary;
  elements.activeStat.textContent = signal.stat;
  elements.activeTone.textContent = signal.tone;

  updateMetrics();
  saveState();
}

function updateMetrics() {
  elements.signalCount.textContent = signals.length.toString();
  elements.logCount.textContent = state.notes.length.toString();
  elements.routeCount.textContent = state.visited.length.toString();
}

function renderNotes() {
  savedNotes.innerHTML = "";

  if (state.notes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No route notes yet.";
    savedNotes.append(empty);
    return;
  }

  state.notes
    .slice()
    .reverse()
    .forEach((note) => {
      const card = document.createElement("article");
      card.className = "note-card";

      const time = document.createElement("time");
      time.dateTime = note.createdAt;
      time.textContent = new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(note.createdAt));

      const body = document.createElement("p");
      body.textContent = note.text;

      card.append(time, body);
      savedNotes.append(card);
    });
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function signalToScreen(signal) {
  return {
    x: (signal.x / 100) * window.innerWidth,
    y: (signal.y / 100) * window.innerHeight,
  };
}

function draw(time = 0) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  const active = signals.find((signal) => signal.id === state.activeId) || signals[0];
  const activePoint = signalToScreen(active);

  ctx.lineWidth = 1;
  signals.forEach((signal, index) => {
    const point = signalToScreen(signal);
    const next = signals[(index + 1) % signals.length];
    const nextPoint = signalToScreen(next);
    const pulse = Math.sin(time / 800 + index) * 0.5 + 0.5;

    ctx.strokeStyle = `rgba(246, 247, 242, ${0.06 + pulse * 0.06})`;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(nextPoint.x, nextPoint.y);
    ctx.stroke();

    ctx.strokeStyle = state.visited.includes(signal.id)
      ? "rgba(67, 212, 191, 0.42)"
      : "rgba(255, 255, 255, 0.09)";
    ctx.beginPath();
    ctx.moveTo(activePoint.x, activePoint.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  });

  const gradient = ctx.createRadialGradient(
    pointer.x,
    pointer.y,
    0,
    pointer.x,
    pointer.y,
    Math.max(width, height) * 0.35,
  );
  gradient.addColorStop(0, "rgba(67, 212, 191, 0.12)");
  gradient.addColorStop(1, "rgba(67, 212, 191, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  animationFrame = requestAnimationFrame(draw);
}

document.querySelector("#randomJump").addEventListener("click", () => {
  const available = signals.filter((signal) => signal.id !== state.activeId);
  const next = available[Math.floor(Math.random() * available.length)];
  setActive(next.id);
});

document.querySelector("#resetRoute").addEventListener("click", () => {
  state.visited = [state.activeId];
  updateMetrics();
  saveState();
});

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = noteInput.value.trim();

  if (!text) {
    return;
  }

  state.notes.push({
    text,
    createdAt: new Date().toISOString(),
    signalId: state.activeId,
  });

  noteInput.value = "";
  renderNotes();
  updateMetrics();
  saveState();
});

window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY };
});

window.addEventListener("resize", resizeCanvas);

renderNodes();
renderNotes();
resizeCanvas();
setActive(state.activeId);

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  animationFrame = requestAnimationFrame(draw);
}

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(animationFrame);
});
