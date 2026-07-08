const signals = [
  {
    id: "origin",
    label: "Ursprung",
    kind: "Auftakt",
    x: 20,
    y: 30,
    color: "#43d4bf",
    summary: "Die erste stabile Fassung: statisch, lesbar und bereit für Pages.",
    stat: "Einstieg",
    tone: "Klar",
  },
  {
    id: "orbit",
    label: "Umlauf",
    kind: "System",
    x: 38,
    y: 18,
    color: "#f3b45d",
    summary: "Eine leichte Dateistruktur hält künftige Erweiterungen greifbar.",
    stat: "Ohne Build",
    tone: "Schlank",
  },
  {
    id: "pulse",
    label: "Puls",
    kind: "Oberfläche",
    x: 58,
    y: 35,
    color: "#79b8ff",
    summary: "Canvas-Bewegung und HTML-Steuerung teilen denselben Kartenstatus.",
    stat: "Interaktiv",
    tone: "Lebendig",
  },
  {
    id: "archive",
    label: "Archiv",
    kind: "Speicher",
    x: 78,
    y: 24,
    color: "#ff8b8b",
    summary: "Routennotizen bleiben im lokalen Browser und brauchen kein Backend.",
    stat: "Nur lokal",
    tone: "Privat",
  },
  {
    id: "vector",
    label: "Vektor",
    kind: "Route",
    x: 31,
    y: 68,
    color: "#b5f06a",
    summary: "Die Karte merkt besuchte Signale als sichtbare Spur durch die Seite.",
    stat: "Gedächtnis",
    tone: "Gerichtet",
  },
  {
    id: "horizon",
    label: "Horizont",
    kind: "Ausbau",
    x: 67,
    y: 74,
    color: "#f4df75",
    summary: "Das Projekt kann über weitere statische Bereiche oder JS-Module wachsen.",
    stat: "Erweiterbar",
    tone: "Offen",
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
const routeList = document.querySelector("#routeList");
const statusMessage = document.querySelector("#statusMessage");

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
let statusTimer = 0;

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

  renderRoute();
  updateMetrics();
  saveState();
}

function updateMetrics() {
  elements.signalCount.textContent = signals.length.toString();
  elements.logCount.textContent = state.notes.length.toString();
  elements.routeCount.textContent = state.visited.length.toString();
}

function renderRoute() {
  routeList.innerHTML = "";

  state.visited.forEach((id, index) => {
    const signal = signals.find((item) => item.id === id);
    if (!signal) {
      return;
    }

    const item = document.createElement("li");
    item.className = signal.id === state.activeId ? "is-current" : "";
    item.style.setProperty("--node-color", signal.color);
    item.textContent = `${index + 1}. ${signal.label}`;
    routeList.append(item);
  });
}

function renderNotes() {
  savedNotes.innerHTML = "";

  if (state.notes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Noch keine Routennotizen.";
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
      time.textContent = new Intl.DateTimeFormat("de-DE", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(note.createdAt));

      const signal = signals.find((item) => item.id === note.signalId);
      const body = document.createElement("p");
      body.textContent = note.text;

      const noteMeta = document.createElement("span");
      noteMeta.className = "note-meta";
      noteMeta.textContent = signal ? `Signal: ${signal.label}` : "Signal: frei";

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "text-button";
      removeButton.textContent = "Entfernen";
      removeButton.addEventListener("click", () => removeNote(note.createdAt));

      card.append(time, body, noteMeta, removeButton);
      savedNotes.append(card);
    });
}

function removeNote(createdAt) {
  state.notes = state.notes.filter((note) => note.createdAt !== createdAt);
  renderNotes();
  updateMetrics();
  saveState();
  showStatus("Notiz entfernt.");
}

function showStatus(message) {
  statusMessage.textContent = message;
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => {
    statusMessage.textContent = "";
  }, 2600);
}

async function copyRoute() {
  const route = state.visited
    .map((id, index) => {
      const signal = signals.find((item) => item.id === id);
      return signal ? `${index + 1}. ${signal.label}` : null;
    })
    .filter(Boolean)
    .join("\n");
  const routeText = route || "Noch keine Route.";

  try {
    await navigator.clipboard.writeText(routeText);
    showStatus("Route kopiert.");
  } catch {
    const helper = document.createElement("textarea");
    helper.value = routeText;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.inset = "auto auto 0 0";
    helper.style.opacity = "0";
    document.body.append(helper);
    helper.select();

    const copied = document.execCommand("copy");
    helper.remove();
    showStatus(copied ? "Route kopiert." : "Route kann markiert werden.");
  }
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
  renderRoute();
  updateMetrics();
  saveState();
  showStatus("Route zurückgesetzt.");
});

document.querySelector("#copyRoute").addEventListener("click", copyRoute);

document.querySelector("#clearNotes").addEventListener("click", () => {
  if (state.notes.length === 0) {
    showStatus("Keine Notizen vorhanden.");
    return;
  }

  state.notes = [];
  renderNotes();
  updateMetrics();
  saveState();
  showStatus("Notizen geleert.");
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
  showStatus("Notiz gespeichert.");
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
