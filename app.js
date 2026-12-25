const STORAGE_KEY = "super_arduino_bros_v3";

const BACKPACK_ITEMS = [
  { icon: "🤖", name: "Arduino R3", desc: "Il cervello: ha 5V, GND e pin." },
  { icon: "💡", name: "LED (15x)", desc: "Lampadina. Gamba lunga = +, corta = GND." },
  { icon: "🛡️", name: "Resistenze 1kΩ", desc: "Freno per la corrente. Proteggono i LED." },
  { icon: "🎛️", name: "Manopola", desc: "Potenziometro: gira e manda un numero." },
  { icon: "🔊", name: "Speaker", desc: "Fa bip e note con tone()." },
  { icon: "⚙️", name: "Motore", desc: "Gira! Vuole sempre un aiuto potente." },
  { icon: "🔌", name: "MOSFET", desc: "Super-interruttore per il motore." }
];

const loadState = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { view: "welcome", worldId: "led", levelId: "led-1", done: {} };
  } catch {
    return { view: "welcome", worldId: "led", levelId: "led-1", done: {} };
  }
};

let state = loadState();
const saveState = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

function setView(name) {
  state.view = name;
  saveState();
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${name}`).classList.add("active");
}

function updateStars() {
  const count = Object.values(state.done).filter(Boolean).length;
  document.getElementById("stars-pill").textContent = `⭐ ${count}`;
}

function renderBackpack() {
  document.getElementById("backpack-list").innerHTML = BACKPACK_ITEMS.map(item => `
    <div class="backpack-item">
      <div style="font-size:1.5rem;">${item.icon}</div>
      <strong>${item.name}</strong>
      <div class="muted" style="font-size:0.9rem;">${item.desc}</div>
    </div>
  `).join("");
}

function renderWorlds() {
  const grid = document.getElementById("worlds-grid");
  grid.innerHTML = LAB_WORLDS.map((w, idx) => {
    const earned = w.levels.filter(l => state.done[l.id]).length;
    const status = w.ready
      ? `${earned}/${w.levels.length} ⭐`
      : "In arrivo";
    return `
      <button type="button" class="island-btn ${w.ready ? "" : "locked-preview"}" data-world="${w.id}">
        <img src="${w.image}" alt="${w.name}" style="animation-delay:${idx * 0.35}s" />
        <div class="island-foot">
          <span class="world-badge">${status}</span>
        </div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".island-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const world = LAB_WORLDS.find(w => w.id === btn.dataset.world);
      if (!world.ready) {
        alert("Questa isola la riempiremo insieme con i prossimi livelli!");
        return;
      }
      state.worldId = world.id;
      state.levelId = world.levels[0].id;
      renderWorld();
      setView("world");
    });
  });
}

function renderWorld() {
  const world = LAB_WORLDS.find(w => w.id === state.worldId) || LAB_WORLDS[0];
  const level = world.levels.find(l => l.id === state.levelId) || world.levels[0];

  document.getElementById("world-heading").textContent = world.name;
  document.getElementById("world-banner-img").src = world.image;
  document.getElementById("world-banner-img").alt = world.name;
  document.getElementById("world-banner-title").textContent = world.name;
  document.getElementById("world-banner-note").textContent = world.note;

  const bar = document.getElementById("levels-bar");
  bar.innerHTML = world.levels.map((lvl, idx) => {
    const star = state.done[lvl.id] ? "⭐ " : "";
    const active = lvl.id === level.id ? "active" : "";
    return `<button type="button" class="${active}" data-level="${lvl.id}">${star}Liv. ${idx + 1}</button>`;
  }).join("");

  bar.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      state.levelId = btn.dataset.level;
      saveState();
      renderWorld();
    });
  });

  const extrasHtml = level.extras.map((ex, i) => `
    <div class="extra-q">
      <div><strong>Domanda extra:</strong> ${ex.q}</div>
      <button type="button" data-ex="${i}">Mostra idea</button>
      <div class="answer-box" id="ans-${i}" hidden>${ex.a}</div>
    </div>
  `).join("");

  const card = document.getElementById("level-card");
  card.innerHTML = `
    <h3>${level.title}</h3>
    <p>${level.text}</p>
    <div class="diagram-box"><strong>Schema:</strong> <code>${level.diagram}</code></div>
    ${level.code ? `<pre><code>${level.code}</code></pre>` : ""}
    ${extrasHtml}
    <div class="complete-row">
      <button type="button" class="complete-btn" id="btn-done">
        ${state.done[level.id] ? "⭐ Stella presa!" : "Prendi la stella"}
      </button>
    </div>
  `;

  card.querySelectorAll("[data-ex]").forEach(btn => {
    btn.addEventListener("click", () => {
      const box = document.getElementById(`ans-${btn.dataset.ex}`);
      box.hidden = !box.hidden;
    });
  });

  document.getElementById("btn-done").addEventListener("click", () => {
    state.done[level.id] = true;
    saveState();
    updateStars();
    renderWorlds();
    renderWorld();
  });
}

const dialog = document.getElementById("backpack-dialog");
document.getElementById("btn-backpack").addEventListener("click", () => dialog.showModal());
document.getElementById("btn-close-backpack").addEventListener("click", () => dialog.close());
document.getElementById("btn-start").addEventListener("click", () => setView("worlds"));
document.getElementById("btn-home").addEventListener("click", () => setView("welcome"));
document.getElementById("btn-back-worlds").addEventListener("click", () => setView("worlds"));
document.getElementById("btn-reset").addEventListener("click", () => {
  state = { view: "worlds", worldId: "led", levelId: "led-1", done: {} };
  saveState();
  updateStars();
  renderWorlds();
  renderWorld();
});

renderBackpack();
renderWorlds();
updateStars();
if (state.view === "world") renderWorld();
setView(state.view);