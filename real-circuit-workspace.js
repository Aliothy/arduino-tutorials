function renderRealCircuitWorkspace(anim) {
  return `
    <div class="real-circuit-workspace" data-schema="${anim.schemaType || "power-resistor"}">
      <div class="real-circuit-layout">
        <div class="real-arduino-card real-drop-target" data-target="arduino">
          <img src="./assets/Arduino.png" alt="Arduino Uno R3 reale" draggable="false" />
        </div>
        <div class="real-breadboard-card real-drop-target" data-target="breadboard">
          <img src="./assets/Breadboard.png" alt="Breadboard reale" draggable="false" />
          <div class="real-board-parts"></div>
        </div>
        <svg class="real-circuit-wires" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true"></svg>
      </div>
    </div>
  `;
}

function realCircuitWires(schemaType, step) {
  const wire = (d, color = "#2563eb", label = "") => ({ d, color, label });
  const power = [
    wire("M 215 338 C 100 218 390 135 500 142", "#ef4444", "5V"),
    wire("M 240 338 C 350 385 405 375 500 360", "#2563eb", "GND")
  ];
  if (schemaType === "power-resistor") {
    if (step <= 0) return [];
    if (step === 1) return [power[0]];
    return power;
  }
  if (schemaType === "led-polarity") {
    return step >= 3
      ? [...power, wire("M 562 145 C 556 145 556 320 636 320", "#ef4444", ""), wire("M 773 360 790 320", "#2563eb", "")]
      : power;
  }
  if (schemaType === "resistor-lanes") {
    const completedLedCircuit = [...power,
      wire("M 562 145 C 556 145 556 320 636 320", "#ef4444", ""),
      wire("M 773 360 790 320", "#2563eb", "")
    ];
    if (step <= 0) return completedLedCircuit;
    if (step == 1) return [...power,
      wire("M 562 145 C 556 145 556 320 636 320", "#ef4444", ""),
      wire("M 903 360 917 320", "#2563eb", "")
    ];
    return [...power,
      wire("M 562 145 C 556 145 556 320 636 320", "#ef4444", ""),
      wire("M 773 360 790 320", "#2563eb", "")
    ];
  }
  if (schemaType === "traffic-light") {
    return [
      wire("M 286 418 C 350 418 405 145 520 145", "#2563eb", "GND"),
      wire("M 330 112 C 390 112 440 240 650 240", "#22c55e", "8"),
      wire("M 350 112 C 410 112 460 280 720 280", "#facc15", "9"),
      wire("M 370 112 C 430 112 480 320 790 320", "#ef4444", "10"),
      wire("M 650 240 C 720 240 720 145 520 145", "#2563eb", "")
    ];
  }
  return power;
}

function redrawRealCircuitWorkspace(workspace, anim, step) {
  const root = workspace.closest(".real-circuit-workspace") || workspace.querySelector?.(".real-circuit-workspace");
  if (!root) return;
  const svg = root.querySelector(".real-circuit-wires");
  if (!svg) return;
  const n = step?.n || 0;
  const wires = realCircuitWires(anim.schemaType || root.dataset.schema, n);
  svg.innerHTML = wires.map((w, i) => `
    <path d="${w.d}" fill="none" stroke="${w.color}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${w.d}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="8 12" />
  `).join("");

  const parts = root.querySelector(".real-board-parts");
  if (!parts) return;
  const schema = anim.schemaType || root.dataset.schema;
  let html = "";
  if (n >= 2 && schema === "led-polarity") {
    html += `<img class="real-board-part real-resistor" src="./assets/Resistor.png" alt="Resistenza" />`;
  }
  if (schema === "resistor-lanes" && n === 0) {
    html += `<img class="real-board-part real-resistor" src="./assets/Resistor.png" alt="Resistenza" />`;
    html += `<img class="real-board-part real-led" src="./assets/LED.png" alt="LED" />`;
    html += `<span class="real-led-glow" aria-hidden="true"></span>`;
  }
  if (schema === "resistor-lanes" && n >= 1) {
    html += `<img class="real-board-part real-resistor real-resistor-a real-lanes-${n}" src="./assets/Resistor.png" alt="Resistenza 1" />`;
    html += `<img class="real-board-part real-resistor real-resistor-b real-lanes-${n}" src="./assets/Resistor.png" alt="Resistenza 2" />`;
    html += `<img class="real-board-part real-led" src="./assets/LED.png" alt="LED" />`;
    html += `<span class="real-led-glow real-led-glow-${n === 1 ? "low" : "high"}" aria-hidden="true"></span>`;
  }
  if (schema === "led-polarity" && n >= 1) {
    const flippedClass = n === 4 ? " real-led-flipped" : "";
    html += `<img class="real-board-part real-led${flippedClass}" src="./assets/LED.png" alt="LED${n === 4 ? " invertito" : ""}" />`;
    if (n === 3) {
      html += `<span class="real-led-glow" aria-hidden="true"></span>`;
    }
  }
  if (schema === "traffic-light" && n >= 1) {
    html += `
      <img class="real-board-part real-led real-led-green" src="./assets/LED.png" alt="LED verde" />
      <img class="real-board-part real-led real-led-yellow" src="./assets/LED.png" alt="LED giallo" />
      <img class="real-board-part real-led real-led-red" src="./assets/LED.png" alt="LED rosso" />
    `;
  }
  parts.innerHTML = html;
}

