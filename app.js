const STORAGE_KEY = "arduino_isole_progress_v1";

const COMPONENT_MEDIA = {
  arduino: {
    icon: "🤖",
    name: "Arduino R3",
    img: "./assets/Arduino.png",
    desc: "5V, GND, pin digitali, PWM (~) e A0–A5."
  },
  breadboard: {
    icon: "🧱",
    name: "Breadboard",
    img: "./assets/Breadboard.png",
    desc: "Binari + e - ai bordi; colonne da 5 al centro."
  },
  led: {
    icon: "💡",
    name: "LED (15x)",
    img: "./assets/LED.png",
    desc: "Gamba lunga = + (5V/Pin), corta = GND."
  },
  resistor: {
    icon: "🛡️",
    name: "Resistenza 1kΩ",
    img: "./assets/Resistor.png",
    desc: "Freno per la corrente: protegge i LED."
  },
  potentiometer: {
    icon: "🎛️",
    name: "Manopola",
    img: "./assets/Potentiometer.png",
    desc: "3 piedini: esterni a 5V/GND, centro su A0."
  },
  speaker: {
    icon: "🔊",
    name: "Speaker passivo",
    img: null,
    desc: "Fa note e bip con tone() su pin 6/8."
  },
  mosfet: {
    icon: "🔌",
    name: "MOSFET",
    img: "./assets/MOSFET.png",
    desc: "Interruttore potente per il motore."
  },
  "dc-motor": {
    icon: "⚙️",
    name: "Motore DC",
    img: "./assets/DC_motor.png",
    desc: "Gira! Va pilotato col MOSFET."
  },
  wires: {
    icon: "🧵",
    name: "Cavetti",
    img: null,
    desc: "Rosso = +, nero = GND, altri colori = segnali."
  },
  "usb-cable": {
    icon: "🔌",
    name: "Cavo USB dati",
    img: null,
    desc: "Collega Arduino al computer per caricare il codice."
  }
};

const WORLD_BUTTONS = {
  m0: "./assets/Button_0.png",
  led: "./assets/Button_1.png",
  pot: "./assets/Button_2.png",
  sound: "./assets/Button_3.png",
  motor: "./assets/Button_4.png"
};

let CURRICULUM = { meta: {}, islands: [], finalQuiz: null };
let WORLDS = [];

const loadState = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      done: {},
      checkPassed: {}
    };
  } catch {
    return { done: {}, checkPassed: {} };
  }
};

let state = loadState();
let currentRoute = {
  view: "welcome",
  worldId: "m0",
  levelId: "L0-1"
};

const saveState = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

function normalizeCurriculum(data) {
  const islands = (data.islands || []).map(isl => ({
    id: isl.worldKey || isl.id,
    islandId: isl.id,
    name: isl.name,
    image: isl.image || null,
    note: isl.note || isl.summary || "",
    badge: isl.badge || null,
    levels: (isl.lessons || []).map(lsn => ({
      id: lsn.id,
      legacyId: lsn.legacyId || lsn.id,
      title: lsn.title,
      durationMinutes: lsn.durationMinutes || null,
      mode: lsn.mode || (lsn.hasCode ? "full" : "guided"),
      concept: lsn.concept || "",
      components: lsn.components || [],
      animation: lsn.animation || null,
      goldenRule: lsn.build?.goldenRule || "",
      steps: lsn.build?.steps || [],
      expectedResult: lsn.test?.expectedResult || "",
      challenge: lsn.challenge || "",
      troubleshooting: lsn.troubleshooting || [],
      diagram: lsn.diagram || "",
      code: lsn.code ? lsn.code.snippet : null,
      check: lsn.check || null,
      extras: lsn.extras || [],
      blankPrompt: lsn.blankPrompt || "",
      accepted: lsn.accepted || []
    }))
  }));
  return islands;
}

function findWorld(worldId) {
  return WORLDS.find(w => w.id === worldId) || WORLDS[0];
}

function findLevel(levelId) {
  for (const w of WORLDS) {
    const lvl = w.levels.find(l => l.id === levelId || l.legacyId === levelId);
    if (lvl) return { world: w, level: lvl };
  }
  const w = WORLDS[0];
  return { world: w, level: w?.levels?.[0] };
}

function updateStars() {
  const count = Object.values(state.done).filter(Boolean).length;
  document.getElementById("stars-pill").textContent = `⭐ ${count}`;
}

function navigate(route, pushHash = true) {
  currentRoute = { ...currentRoute, ...route };
  if (pushHash) {
    if (currentRoute.view === "welcome") location.hash = "#welcome";
    else if (currentRoute.view === "worlds") location.hash = "#worlds";
    else if (currentRoute.view === "world") location.hash = `#world/${currentRoute.worldId}`;
    else if (currentRoute.view === "activity") location.hash = `#activity/${currentRoute.levelId}`;
  }

  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${currentRoute.view}`).classList.add("active");

  if (currentRoute.view === "worlds") renderWorlds();
  if (currentRoute.view === "world") renderWorldRoad(currentRoute.worldId);
  if (currentRoute.view === "activity") renderActivityPage(currentRoute.levelId);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function parseHash() {
  const h = location.hash.replace(/^#/, "");
  if (!h || h === "welcome") return { view: "welcome" };
  if (h === "worlds") return { view: "worlds" };
  if (h.startsWith("world/")) return { view: "world", worldId: h.split("/")[1] };
  if (h.startsWith("activity/")) return { view: "activity", levelId: h.split("/")[1] };
  return { view: "welcome" };
}

function renderBackpack() {
  document.getElementById("backpack-list").innerHTML = Object.values(COMPONENT_MEDIA).map(item => `
    <div class="backpack-item">
      ${item.img
        ? `<img src="${item.img}" alt="${item.name}" class="part-thumb" />`
        : `<div class="part-emoji part-thumb">${item.icon}</div>`}
      <strong>${item.name}</strong>
      <div class="muted" style="font-size:0.88rem;">${item.desc}</div>
    </div>
  `).join("");
}

function renderIslandArt(world, idx = 0, cls = "") {
  if (world.image) {
    return `<img src="${world.image}" alt="${world.name}" class="${cls}" style="animation-delay:${idx * 0.35}s" />`;
  }
  return `<div class="m0-badge" aria-hidden="true">🧭 M0</div>`;
}

function renderWorlds() {
  const grid = document.getElementById("worlds-grid");
  grid.innerHTML = WORLDS.map((w, idx) => {
    const earned = w.levels.filter(l => state.done[l.id]).length;
    return `
      <button type="button" class="island-btn" data-world="${w.id}">
        ${renderIslandArt(w, idx)}
        <span class="world-badge">${w.name} · ${earned}/${w.levels.length} ⭐</span>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".island-btn").forEach(btn => {
    btn.addEventListener("click", () => navigate({ view: "world", worldId: btn.dataset.world }));
  });
}

function shortActivityLabel(level) {
  if (level.mode === "blank" || level.title.includes("Boss")) return "Boss finale";
  const clean = level.title.replace(/^Livello \d+\s*·\s*/i, "");
  return clean.length > 34 ? `${clean.slice(0, 32)}…` : clean;
}

function renderWorldRoad(worldId) {
  const world = findWorld(worldId);
  const buttonSrc = WORLD_BUTTONS[world.id] || "./assets/Button_0.png";

  document.getElementById("world-heading").textContent = world.name;
  document.getElementById("world-banner-art").innerHTML = renderIslandArt(world, 0);
  document.getElementById("world-banner-title").textContent = world.name;
  document.getElementById("world-banner-note").textContent = world.note;

  const stage = document.getElementById("road-stage");
  stage.innerHTML = `
    <div class="road-list">
      ${world.levels.map((lvl, idx) => {
        const isBoss = lvl.mode === "blank" || lvl.title.includes("Boss");
        const isDone = Boolean(state.done[lvl.id]);
        const badgeText = isBoss ? "👑" : `${idx + 1}`;
        return `
          <button
            type="button"
            class="road-node ${isBoss ? "boss" : ""} ${isDone ? "done" : ""}"
            data-world="${world.id}"
            data-level="${lvl.id}"
          >
            <span class="btn-art-wrap">
              <img src="${buttonSrc}" alt="" aria-hidden="true" />
              <span class="btn-cap-label">${badgeText}</span>
            </span>
            <span class="node-caption">${shortActivityLabel(lvl)}</span>
            <span class="node-star">${isDone ? "⭐ Stella presa" : "Tocca per aprire"}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  stage.querySelectorAll(".road-node").forEach(btn => {
    btn.addEventListener("click", () => navigate({ view: "activity", levelId: btn.dataset.level }));
  });
}

function renderWorkbenchVisual(worldId, level) {
  const heroKey =
    worldId === "led" ? "led" :
    worldId === "pot" ? "potentiometer" :
    worldId === "sound" ? "speaker" :
    worldId === "motor" ? "dc-motor" : "arduino";
  const hero = COMPONENT_MEDIA[heroKey] || COMPONENT_MEDIA.arduino;

  const wireSteps = {
    m0: [
      "1. Cavo USB: collega Arduino R3 al computer.",
      "2. Controlla: nessun filo tra 5V e GND.",
      "3. Osserva il LED 'L' sulla scheda."
    ],
    led: [
      "1. Filo ROSSO: 5V (o pin 13/9) → riga + o gamba lunga (+) del LED.",
      "2. Resistenza 1kΩ: in serie per frenare la corrente.",
      "3. Filo NERO: gamba corta (-) del LED → GND."
    ],
    pot: [
      "1. Esterni manopola: uno a 5V (rosso), l'altro a GND (nero).",
      "2. Centro manopola: filo segnale → A0.",
      "3. Se usi il LED: sempre resistenza 1kΩ + gamba corta su GND."
    ],
    sound: [
      "1. Un piedino dello speaker → pin 6/8.",
      "2. L'altro piedino → GND (nero).",
      "3. Mai collegare 5V diretto a GND."
    ],
    motor: [
      "1. GND in comune: negativo alimentazione + GND Arduino + Source MOSFET.",
      "2. Segnale PWM (pin 9) → Gate del MOSFET.",
      "3. Motore DC sul ramo di potenza (Drain)."
    ]
  }[worldId] || [];

  return `
    <div class="real-board-stage">
      <div class="board-pair">
        <figure class="board-card">
          <img src="./assets/Arduino.png" alt="Arduino UNO R3" />
          <figcaption><strong>Arduino R3</strong> · 5V, GND, ~PWM, A0–A5</figcaption>
        </figure>
        <figure class="board-card">
          <img src="./assets/Breadboard.png" alt="Breadboard" />
          <figcaption><strong>Breadboard</strong> · binari +/− e colonne da 5</figcaption>
        </figure>
      </div>

      <div class="hero-part-callout">
        ${hero.img ? `<img src="${hero.img}" alt="${hero.name}" />` : `<div class="part-emoji">${hero.icon}</div>`}
        <div>
          <strong>Pezzo protagonista: ${hero.name}</strong>
          <p class="muted" style="margin:4px 0 0;">${hero.desc}</p>
        </div>
      </div>

      <ul class="wire-checklist">
        ${wireSteps.map(step => `<li>${step}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderActivityPage(levelId) {
  const { world, level } = findLevel(levelId);
  if (!world || !level) return;

  currentRoute.worldId = world.id;
  currentRoute.levelId = level.id;

  document.getElementById("activity-crumb").textContent = `${world.name} · Scheda Missione`;
  document.getElementById("activity-title").textContent = level.title;
  document.getElementById("activity-subtitle").textContent = [
    level.durationMinutes ? `⏱️ ${level.durationMinutes} min` : "",
    level.concept ? `💡 ${level.concept}` : ""
  ].filter(Boolean).join(" · ");

  const partKeys = (level.components || []).filter(k => COMPONENT_MEDIA[k]);
  const stepsHtml = Array.isArray(level.steps) && level.steps.length
    ? `<ol class="wire-checklist" style="margin-top:8px;">${level.steps.map(s => `<li>${s}</li>`).join("")}</ol>`
    : "";

  const guideHtml = (level.goldenRule || stepsHtml || level.expectedResult || level.challenge) ? `
    <div class="box-note">
      ${level.goldenRule ? `<div><strong>🛡️ Regola d'oro:</strong> ${level.goldenRule}</div>` : ""}
      ${stepsHtml}
      ${level.expectedResult ? `<p class="muted" style="margin:8px 0 0;"><strong>🎯 Risultato atteso:</strong> ${level.expectedResult}</p>` : ""}
      ${level.challenge ? `<p style="margin:8px 0 0;"><strong>⚡ Sfida:</strong> ${level.challenge}</p>` : ""}
    </div>
  ` : "";

  const troubleHtml = (level.troubleshooting || []).map(t => `
    <div class="box-note">
      <strong>🔧 Se succede:</strong> ${t.issue}
      <div class="muted" style="margin-top:4px;"><strong>Soluzione:</strong> ${t.fix}</div>
    </div>
  `).join("");

  const extrasHtml = (level.extras || []).map((ex, i) => `
    <div class="box-note">
      <div><strong>Domanda extra:</strong> ${ex.q}</div>
      <button type="button" data-ex="${i}" style="margin-top:8px;background:var(--blue);color:#fff;">Mostra idea</button>
      <div class="feedback" id="ex-ans-${i}" hidden>${ex.a}</div>
    </div>
  `).join("");

  const blankHtml = level.mode === "blank" ? `
    <div class="box-note">
      <label for="blank-input"><strong>${level.blankPrompt || "Completa il codice:"}</strong></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        <input id="blank-input" type="text" placeholder="Scrivi qui..." style="padding:8px 10px;border:2px solid var(--border);border-radius:10px;" />
        <button type="button" id="btn-check-blank" style="background:var(--purple);color:#fff;">Controlla Boss</button>
      </div>
      <div id="blank-feedback" class="feedback"></div>
    </div>
  ` : "";

  const checkHtml = level.check ? `
    <div class="panel">
      <h3>🧠 Verifica prima della stella</h3>
      <p style="margin:0;">${level.check.q}</p>
      <div class="choices">
        ${level.check.options.map((opt, idx) => `<button type="button" class="check-opt" data-idx="${idx}">${opt}</button>`).join("")}
      </div>
      <div id="check-feedback" class="feedback"></div>
    </div>
  ` : "";

  const body = document.getElementById("activity-body");
  body.innerHTML = `
    <div>
      <section class="panel">
        <h3>🧩 Pezzi di questa missione</h3>
        <div class="parts-row">
          ${partKeys.map(k => {
            const m = COMPONENT_MEDIA[k];
            return `<span class="part-chip">${m.img ? `<img src="${m.img}" alt="" />` : m.icon} ${m.name}</span>`;
          }).join("")}
        </div>
      </section>

      <section class="panel">
        <h3>🔌 Schema Arduino + Breadboard + Cavi</h3>
        ${renderWorkbenchVisual(world.id, level)}
        ${level.diagram ? `<p class="muted" style="margin:10px 0 0;"><strong>Mappa rapida:</strong> <code>${level.diagram}</code></p>` : ""}
      </section>

      <section class="panel">
        <h3>📖 Istruzioni</h3>
        <p style="margin:0;">${level.concept || ""}</p>
        ${guideHtml}
        ${extrasHtml}
        ${troubleHtml}
      </section>
    </div>

    <div>
      <section class="panel">
        <h3>💻 Codice Arduino</h3>
        ${level.code
          ? `<pre><code>${level.code}</code></pre><button type="button" id="btn-copy">📋 Copia codice</button>`
          : `<p class="muted" style="margin:0;">Questa missione è 100% pratica sul banco: non serve caricare codice.</p>`}
        ${blankHtml}
      </section>

      ${checkHtml}

      <section class="panel">
        <button type="button" class="complete-btn" id="btn-star">
          ${state.done[level.id] ? "⭐ Stella già raccolta!" : "⭐ Prendi la stella"}
        </button>
      </section>
    </div>
  `;

  body.querySelectorAll("[data-ex]").forEach(btn => {
    btn.addEventListener("click", () => {
      const el = document.getElementById(`ex-ans-${btn.dataset.ex}`);
      el.hidden = !el.hidden;
    });
  });

  const copyBtn = document.getElementById("btn-copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(level.code);
        copyBtn.textContent = "✅ Copiato!";
      } catch {
        copyBtn.textContent = "Seleziona e copia";
      }
    });
  }

  const blankBtn = document.getElementById("btn-check-blank");
  if (blankBtn) {
    blankBtn.addEventListener("click", () => {
      const val = document.getElementById("blank-input").value.trim().toLowerCase();
      const ok = (level.accepted || []).map(x => x.toLowerCase()).includes(val);
      document.getElementById("blank-feedback").textContent = ok
        ? "🏆 Boss completato!"
        : "🔍 Riprova a controllare il suggerimento.";
    });
  }

  body.querySelectorAll(".check-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      const ok = Number(btn.dataset.idx) === level.check.answer;
      if (ok) {
        state.checkPassed[level.id] = true;
        saveState();
      }
      document.getElementById("check-feedback").textContent = ok
        ? "✅ Ottimo! Ora puoi prendere la stella."
        : "🤔 Quasi! Rileggi lo schema qui accanto.";
    });
  });

  document.getElementById("btn-star").addEventListener("click", () => {
    state.done[level.id] = true;
    saveState();
    updateStars();
    renderActivityPage(level.id);
  });
}

const backpackDialog = document.getElementById("backpack-dialog");
const ideDialog = document.getElementById("ide-dialog");

document.getElementById("btn-backpack").addEventListener("click", () => backpackDialog.showModal());
document.getElementById("btn-close-backpack").addEventListener("click", () => backpackDialog.close());
document.getElementById("btn-ide-guide").addEventListener("click", () => ideDialog.showModal());
document.getElementById("btn-close-ide").addEventListener("click", () => ideDialog.close());

document.getElementById("btn-start").addEventListener("click", () => navigate({ view: "worlds" }));
document.getElementById("btn-home").addEventListener("click", () => navigate({ view: "welcome" }));
document.getElementById("btn-back-worlds").addEventListener("click", () => navigate({ view: "worlds" }));
document.getElementById("btn-back-road").addEventListener("click", () => navigate({ view: "world", worldId: currentRoute.worldId }));

document.getElementById("btn-reset").addEventListener("click", () => {
  state = { done: {}, checkPassed: {} };
  saveState();
  updateStars();
  renderWorlds();
});

window.addEventListener("hashchange", () => navigate(parseHash(), false));

async function init() {
  renderBackpack();
  updateStars();
  try {
    const res = await fetch("./data/lessons.json");
    CURRICULUM = await res.json();
    WORLDS = normalizeCurriculum(CURRICULUM);
  } catch (err) {
    console.error("Impossibile caricare ./data/lessons.json:", err);
  }
  navigate(parseHash(), false);
}

init();
