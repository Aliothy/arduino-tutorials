const STORAGE_KEY = "arduino_isole_progress_v1";

const COMPONENT_MEDIA = {
  arduino: { icon: "🤖", name: "Arduino R3", img: "./assets/Arduino.png", group: "base" },
  breadboard: { icon: "🧱", name: "Breadboard", img: "./assets/Breadboard.png", group: "base" },
  led: { icon: "💡", name: "LED (15x)", img: "./assets/LED.png", group: "io" },
  resistor: { icon: "🛡️", name: "Resistenza 1kΩ", img: "./assets/Resistor.png", group: "io" },
  potentiometer: { icon: "🎛️", name: "Manopola", img: "./assets/Potentiometer.png", group: "io" },
  speaker: { icon: "🔊", name: "Speaker passivo", img: "./assets/speaker.png", group: "io" },
  mosfet: { icon: "🔌", name: "MOSFET", img: "./assets/MOSFET.png", group: "power" },
  "dc-motor": { icon: "⚙️", name: "Motore DC", img: "./assets/DC_motor.png", group: "power" },
  wires: { icon: "🧵", name: "Cavetti", img: "./assets/jumpers.png", group: "power" },
  "usb-cable": { icon: "🔌", name: "Cavo USB dati", img: "./assets/USB_cable.png", group: "base" }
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
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { done: {}, checkPassed: {} };
  } catch {
    return { done: {}, checkPassed: {} };
  }
};

let state = loadState();
let currentRoute = { view: "welcome", worldId: "m0", levelId: "L0-1" };
const saveState = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

function normalizeCurriculum(data) {
  return (data.islands || []).map(isl => ({
    id: isl.worldKey || isl.id,
    name: isl.name,
    image: isl.image || null,
    note: isl.note || isl.summary || "",
    levels: (isl.lessons || []).map(lsn => ({
      id: lsn.id,
      title: lsn.title,
      durationMinutes: lsn.durationMinutes || null,
      mode: lsn.mode || (lsn.hasCode ? "full" : "guided"),
      components: lsn.components || [],
      activity: lsn.activity || { title: "", instruction: "", animation: null },
      check: lsn.check || null,
      extras: lsn.extras || [],
      code: lsn.code ? lsn.code.snippet : null
    }))
  }));
}

function findWorld(worldId) {
  return WORLDS.find(w => w.id === worldId) || WORLDS[0];
}

function findLevel(levelId) {
  for (const w of WORLDS) {
    const lvl = w.levels.find(l => l.id === levelId);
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
  document.getElementById("backpack-list").innerHTML = Object.entries(COMPONENT_MEDIA).map(([key, item]) => `
    <div class="backpack-item">
      ${item.img ? `<img src="${item.img}" alt="${item.name}" class="part-thumb" />` : `<div class="part-emoji part-thumb">${item.icon}</div>`}
      <strong>${item.name}</strong>
      <div class="muted" style="font-size:0.86rem;">Gruppo: ${item.group}</div>
    </div>
  `).join("");
}

function renderIslandArt(world, idx = 0) {
  if (world.image) {
    return `<img src="${world.image}" alt="${world.name}" style="animation-delay:${idx * 0.35}s" />`;
  }
  return `<div class="m0-badge" aria-hidden="true">🧭 M0</div>`;
}

function renderWorlds() {
  const grid = document.getElementById("worlds-grid");
  if (!WORLDS.length) {
    const isFile = location.protocol === "file:";
    grid.innerHTML = `
      <div class="panel" style="grid-column:1/-1;">
        <h3>⚠️ Non riesco a caricare le isole</h3>
        <p class="muted" style="margin:0;">
          ${isFile
            ? "Stai aprendo con <code>file://</code>. Avvia un server locale (es. <code>python -m http.server 8000</code>)."
            : "Controlla <code>./data/lessons.json</code>."}
        </p>
      </div>
    `;
    return;
  }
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
        const isDone = Boolean(state.done[lvl.id]);
        return `
          <button type="button" class="road-node ${isDone ? "done" : ""}" data-level="${lvl.id}">
            <span class="btn-art-wrap">
              <img src="${buttonSrc}" alt="" aria-hidden="true" />
              <span class="btn-cap-label">${idx + 1}</span>
            </span>
            <span class="node-caption">${lvl.title}</span>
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

function renderActivityAnimation(level) {
  const anim = level.activity?.animation;
  if (!anim) return "";

  if (anim.type === "real-circuit-workspace" && typeof renderRealCircuitWorkspace === "function") {
    const steps = anim.steps || [];
    const first = steps[0] || { n: 0, title: "", detail: "", badge: "" };
    return `
      <div class="anim-box step-carousel real-circuit-carousel" data-step-idx="0">
        <div class="step-pills">
          ${steps.map((s, i) => `
            <button type="button" class="step-pill-btn ${i === 0 ? "active" : ""}" data-step-go="${i}">
              ${s.n}. ${s.badge || s.title}
            </button>
          `).join("")}
        </div>
        <div class="step-stage-grid">
          <div class="step-photo-card real-circuit-card">
            <div id="step-schema-wrap">${renderRealCircuitWorkspace(anim)}</div>
            <div class="step-zone-pill" id="step-badge">Passo ${first.n} · ${first.badge || ""}</div>
          </div>
          <div class="step-photo-card">
            <strong id="step-title">${first.title}</strong>
            <p id="step-detail" style="margin:0;">${first.detail}</p>
            <div class="step-controls">
              <button type="button" id="btn-step-prev">← Indietro</button>
              <button type="button" id="btn-step-next" style="background:var(--sky);">Avanti →</button>
              <button type="button" id="btn-step-play" style="background:var(--yellow);">▶ Riproduci passi</button>
            </div>
          </div>
        </div>
        <div id="step-mode-note" class="anim-one-line">${anim.caption || ""}</div>
      </div>
    `;
  }

  if (anim.type === "step-carousel") {
    const steps = anim.steps || [];
    const first = steps[0] || { n: 0, title: "", detail: "", img: anim.baseImage || "./assets/Breadboard.png", badge: "" };
    const extrasBar = `
      <div class="step-controls">
        <button type="button" id="btn-step-prev">← Indietro</button>
        <button type="button" id="btn-step-next" style="background:var(--sky);">Avanti →</button>
        <button type="button" id="btn-step-play" style="background:var(--yellow);">▶ Riproduci passi</button>
        ${anim.interactiveFlip ? `<button type="button" id="btn-flip-led" style="background:#fef9c3;">🔄 Gira LED</button>` : ""}
        ${anim.interactiveLanes ? `<button type="button" id="btn-toggle-lanes" style="background:#dcfce7;">🔀 Serie / Parallelo</button>` : ""}
        ${anim.interactiveTraffic ? `<button type="button" id="btn-toggle-traffic" style="background:#fee2e2;">🚦 Ciclo Semaforo</button>` : ""}
      </div>
    `;
    const trafficBar = anim.interactiveTraffic ? `
      <div id="traffic-sim" class="traffic-sim-bar">
        <span class="tl-dot tl-green on" data-tl="green"></span>
        <span class="tl-dot tl-yellow" data-tl="yellow"></span>
        <span class="tl-dot tl-red" data-tl="red"></span>
        <span id="traffic-label">Verde (2s)</span>
      </div>
    ` : "";
    return `
      <div class="anim-box step-carousel" data-step-idx="0">
        <div class="step-pills">
          ${steps.map((s, i) => `
            <button type="button" class="step-pill-btn ${i === 0 ? "active" : ""}" data-step-go="${i}">
              ${s.n}. ${s.badge || s.title}
            </button>
          `).join("")}
        </div>
        <div class="step-stage-grid">
          <div class="step-photo-card">
            <div id="step-schema-wrap">
              ${typeof renderTinkercadSchema === "function"
                ? renderTinkercadSchema(anim.schemaType || "power-resistor", first.n || 0, { parallel: true, flipped: false, trafficState: "green" })
                : `<img id="step-img" src="${first.img || anim.baseImage || "./assets/Breadboard.png"}" alt="${first.title}" />`}
            </div>
            <div class="step-zone-pill" id="step-badge">Passo ${first.n} · ${first.badge || ""}</div>
          </div>
          <div class="step-photo-card">
            <strong id="step-title">${first.title}</strong>
            <p id="step-detail" style="margin:0;">${first.detail}</p>
            ${extrasBar}
            ${trafficBar}
          </div>
        </div>
        <div id="step-mode-note" class="anim-one-line">${anim.caption || ""}</div>
      </div>
    `;
  }

  if (anim.type === "ide-tutorial") {
    const steps = anim.steps || [];
    return `
      <div class="anim-box ide-tutorial-box">
        ${steps.map(st => {
          const linksHtml = (st.links || []).map(lk =>
            `<a class="ide-ext-link" href="${lk.url}" target="_blank" rel="noopener noreferrer">↗ ${lk.label}</a>`
          ).join("");
          return `
            <div class="ide-step-card">
              <div class="ide-step-head">
                <span class="ide-step-num">${st.step}</span>
                <strong>${st.title}</strong>
                ${st.adultNote ? `<span class="ide-adult-tag">${st.adultNote}</span>` : ""}
              </div>
              <p style="margin:0;">${st.detail}</p>
              ${linksHtml ? `<div class="ide-step-links">${linksHtml}</div>` : ""}
              ${st.check ? `<div class="ide-step-check">Controllo: ${st.check}</div>` : ""}
            </div>
          `;
        }).join("")}
        <div class="anim-one-line">${anim.caption || "Completa le 4 tappe e poi carica il codice Blink."}</div>
      </div>
    `;
  }

  if (anim.type === "breadboard-touch" && typeof renderBreadboardAnimation === "function") {
    return renderBreadboardAnimation(anim);
  }

  if (anim.type === "component-inspector") {
    const items = anim.items || [];
    return `
      <div class="anim-box">
        <div class="anim-inspector-grid">
          ${items.map(it => {
            const media = COMPONENT_MEDIA[it.key] || { icon: "🧩", name: it.key, img: null };
            return `
              <button type="button" class="inspect-tile" data-line="${it.oneLine.replace(/"/g, "&quot;")}" data-name="${media.name}">
                ${media.img ? `<img src="${media.img}" alt="${media.name}" />` : `<span class="part-emoji">${media.icon}</span>`}
                <span>${media.name}</span>
              </button>
            `;
          }).join("")}
        </div>
        <div id="inspect-line" class="anim-one-line">Tocca un pezzo per leggere in una riga cosa fa.</div>
      </div>
    `;
  }

  if (anim.type === "knob-slider") {
    return `
      <div class="anim-box">
        <label for="anim-knob"><strong>Cursore (0–1023):</strong> <span id="anim-knob-val">512</span></label>
        <input id="anim-knob" type="range" min="0" max="1023" value="512" style="width:100%;margin:8px 0;" />
        <div id="anim-bulb" class="sim-bulb" style="opacity:0.5;">💡 Luce LED</div>
      </div>
    `;
  }

  if (anim.type === "led-flip") {
    return `
      <div class="anim-box">
        <button type="button" id="btn-flip-led" style="background:var(--yellow);">🔄 Gira LED</button>
        <div id="anim-flip-status" class="anim-one-line" style="margin-top:8px;">Verso corretto: LED acceso ✨</div>
      </div>
    `;
  }

  if (anim.type === "motor-spin") {
    return `
      <div class="anim-box">
        <button type="button" id="btn-spin-dir" style="background:var(--sky);">🔄 Inverti poli</button>
        <div id="anim-spin-status" class="anim-one-line" style="margin-top:8px;">Rotazione: ↻ Orario</div>
      </div>
    `;
  }

  return `
    <div class="anim-box">
      <div class="anim-one-line">${anim.caption || "Animazione interattiva della missione."}</div>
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
  document.getElementById("activity-subtitle").textContent = level.durationMinutes ? `⏱️ ${level.durationMinutes} min` : "";

  const partKeys = (level.components || []).filter(k => COMPONENT_MEDIA[k]);
  const extrasHtml = (level.extras || []).map((ex, i) => `
    <div class="box-note">
      <div><strong>Sfida extra:</strong> ${ex.q}</div>
      <button type="button" data-ex="${i}" style="margin-top:8px;background:var(--blue);color:#fff;">Mostra idea</button>
      <div class="feedback" id="ex-ans-${i}" hidden>${ex.a}</div>
    </div>
  `).join("");

  const codePanel = level.code ? `
    <section class="panel">
      <h3>💻 Codice Arduino</h3>
      <pre><code>${level.code}</code></pre>
      <button type="button" id="btn-copy">📋 Copia codice</button>
    </section>
  ` : "";

  const checkPanel = level.check ? `
    <section class="panel">
      <h3>🧠 Domanda (scorri e rispondi)</h3>
      <p style="margin:0;">${level.check.q}</p>
      <div class="choices">
        ${level.check.options.map((opt, idx) => `<button type="button" class="check-opt" data-idx="${idx}">${opt}</button>`).join("")}
      </div>
      <div id="check-feedback" class="feedback"></div>
    </section>
  ` : "";

  const body = document.getElementById("activity-body");
  body.innerHTML = `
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
      <h3>⚡ Attività</h3>
      <p style="margin:0 0 6px;"><strong>${level.activity?.title || ""}</strong></p>
      <p class="muted" style="margin:0 0 12px;">${level.activity?.instruction || ""}</p>
      ${renderActivityAnimation(level)}
    </section>

    ${codePanel}
    ${checkPanel}

    <section class="panel">
      ${extrasHtml}
      <button type="button" class="complete-btn" id="btn-star" style="margin-top:${extrasHtml ? "12px" : "0"};">
        ${state.done[level.id] ? "⭐ Stella già raccolta!" : "⭐ Prendi la stella"}
      </button>
    </section>
  `;

  const carouselEl = body.querySelector(".step-carousel");
  if (carouselEl && ["step-carousel", "real-circuit-workspace"].includes(level.activity?.animation?.type)) {
    const anim = level.activity.animation;
    const steps = anim.steps || [];
    let idx = 0;
    let playTimer = null;
    let trafficTimer = null;
    let parallel = true;
    let flipped = false;
    let trafficState = "green";

    const redrawSchema = (st) => {
      const wrap = carouselEl.querySelector("#step-schema-wrap");
      if (anim.type === "real-circuit-workspace") {
        if (typeof redrawRealCircuitWorkspace === "function") redrawRealCircuitWorkspace(wrap, anim, st);
        return;
      }
      if (wrap && typeof renderTinkercadSchema === "function") {
        wrap.innerHTML = renderTinkercadSchema(anim.schemaType || "power-resistor", st.n || 0, {
          parallel,
          flipped,
          trafficState
        });
      }
    };

    const showStep = (nextIdx) => {
      idx = (nextIdx + steps.length) % steps.length;
      const st = steps[idx];
      carouselEl.querySelectorAll(".step-pill-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
      redrawSchema(st);
      const badgeEl = carouselEl.querySelector("#step-badge");
      const titleEl = carouselEl.querySelector("#step-title");
      const detailEl = carouselEl.querySelector("#step-detail");
      if (badgeEl) badgeEl.textContent = `Passo ${st.n} · ${st.badge || ""}`;
      if (titleEl) titleEl.textContent = st.title;
      if (detailEl) detailEl.textContent = st.detail;
    };

    if (anim.type === "real-circuit-workspace") {
      redrawSchema(steps[0] || {});
    }

    carouselEl.querySelectorAll("[data-step-go]").forEach(btn => {
      btn.addEventListener("click", () => {
        clearInterval(playTimer);
        showStep(Number(btn.dataset.stepGo));
      });
    });

    const prevBtn = carouselEl.querySelector("#btn-step-prev");
    const nextBtn = carouselEl.querySelector("#btn-step-next");
    const playBtn = carouselEl.querySelector("#btn-step-play");
    if (prevBtn) prevBtn.addEventListener("click", () => { clearInterval(playTimer); showStep(idx - 1); });
    if (nextBtn) nextBtn.addEventListener("click", () => { clearInterval(playTimer); showStep(idx + 1); });
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (playTimer) {
          clearInterval(playTimer);
          playTimer = null;
          playBtn.textContent = "▶ Riproduci passi";
          return;
        }
        playBtn.textContent = "⏸ Pausa";
        playTimer = setInterval(() => showStep(idx + 1), 2200);
      });
    }

    const lanesBtn = carouselEl.querySelector("#btn-toggle-lanes");
    if (lanesBtn) {
      lanesBtn.addEventListener("click", () => {
        parallel = !parallel;
        redrawSchema(steps[idx] || {});
        const note = carouselEl.querySelector("#step-mode-note");
        if (note) {
          note.textContent = parallel
            ? "PARALLELO (corsie affiancate): 2 strade = più corrente, LED più luminoso."
            : "SERIE (fila indiana): 1 strada = più freno, LED più debole.";
        }
      });
    }

    const trafficBtn = carouselEl.querySelector("#btn-toggle-traffic");
    if (trafficBtn) {
      const seq = [
        { cls: "tl-green", label: "Verde (2s)", ms: 1200 },
        { cls: "tl-yellow", label: "Giallo (0.8s)", ms: 800 },
        { cls: "tl-red", label: "Rosso (2s)", ms: 1200 }
      ];
      let tIdx = 0;
      const runTraffic = () => {
        clearTimeout(trafficTimer);
        const cur = seq[tIdx % seq.length];
        trafficState = cur.cls.replace("tl-", "");
        redrawSchema(steps[idx] || {});
        carouselEl.querySelectorAll(".tl-dot").forEach(d => d.classList.toggle("on", d.classList.contains(cur.cls)));
        const lbl = carouselEl.querySelector("#traffic-label");
        if (lbl) lbl.textContent = cur.label;
        tIdx += 1;
        trafficTimer = setTimeout(runTraffic, cur.ms);
      };
      trafficBtn.addEventListener("click", runTraffic);
    }
  }

  if (typeof bindBreadboardAnimation === "function") {
    bindBreadboardAnimation(body, level);
  }

  body.querySelectorAll(".inspect-tile").forEach(tile => {
    tile.addEventListener("click", () => {
      body.querySelectorAll(".inspect-tile").forEach(t => t.classList.remove("active"));
      tile.classList.add("active");
      document.getElementById("inspect-line").textContent = `${tile.dataset.name}: ${tile.dataset.line}`;
    });
  });

  const knob = document.getElementById("anim-knob");
  if (knob) {
    knob.addEventListener("input", () => {
      const v = Number(knob.value);
      document.getElementById("anim-knob-val").textContent = String(v);
      document.getElementById("anim-bulb").style.opacity = String(Math.max(0.12, v / 1023));
    });
  }

  let flipped = false;
  const flipBtn = document.getElementById("btn-flip-led");
  if (flipBtn) {
    flipBtn.addEventListener("click", () => {
      flipped = !flipped;
      document.getElementById("anim-flip-status").textContent = flipped
        ? "LED girato: senso bloccato (spento)"
        : "Verso corretto: LED acceso ✨";
    });
  }

  let cw = true;
  const spinBtn = document.getElementById("btn-spin-dir");
  if (spinBtn) {
    spinBtn.addEventListener("click", () => {
      cw = !cw;
      document.getElementById("anim-spin-status").textContent = cw
        ? "Rotazione: ↻ Orario"
        : "Rotazione: ↺ Antiorario";
    });
  }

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

  body.querySelectorAll(".check-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      const ok = Number(btn.dataset.idx) === level.check.answer;
      if (ok) {
        state.checkPassed[level.id] = true;
        saveState();
      }
      document.getElementById("check-feedback").textContent = ok
        ? "✅ Ottimo! Ora puoi prendere la stella."
        : "🤔 Quasi! Riprova.";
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
