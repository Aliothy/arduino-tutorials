function renderBreadboardAnimation(anim) {
  const imgSrc = anim.image || "./assets/Breadboard.png";
  const colsCount = 30;
  const leftPct = 13.7;
  const rightPct = 86.5;
  const stepPct = (rightPct - leftPct) / colsCount;

  const topCols = Array.from({ length: colsCount }, (_, i) => {
    const x = (leftPct + i * stepPct).toFixed(2);
    const w = (stepPct * 0.92).toFixed(2);
    return `<button type="button" class="bb-zone-btn center-col" data-zone="center-top" data-col="${i + 1}" style="left:${x}%;top:31.5%;width:${w}%;height:16.2%;" aria-label="Colonna f-j ${i + 1}"></button>`;
  }).join("");

  const botCols = Array.from({ length: colsCount }, (_, i) => {
    const x = (leftPct + i * stepPct).toFixed(2);
    const w = (stepPct * 0.92).toFixed(2);
    return `<button type="button" class="bb-zone-btn center-col" data-zone="center-bottom" data-col="${i + 1}" style="left:${x}%;top:52.2%;width:${w}%;height:16.2%;" aria-label="Colonna a-e ${i + 1}"></button>`;
  }).join("");

  return `
    <div class="anim-box">
      <div class="bb-arduino-layout">
        <div class="bb-overlay-wrap" role="group" aria-label="Breadboard interattiva">
          <img src="${imgSrc}" alt="Breadboard completa" />
          <button type="button" class="bb-zone-btn rail-minus bb-rail-top-minus" data-zone="rail-minus" aria-label="Binario - superiore (GND)"></button>
          <button type="button" class="bb-zone-btn rail-plus bb-rail-top-plus" data-zone="rail-plus" aria-label="Binario + superiore (5V)"></button>
          ${topCols}
          ${botCols}
          <button type="button" class="bb-zone-btn rail-minus bb-rail-bot-minus" data-zone="rail-minus" aria-label="Binario - inferiore (GND)"></button>
          <button type="button" class="bb-zone-btn rail-plus bb-rail-bot-plus" data-zone="rail-plus" aria-label="Binario + inferiore (5V)"></button>
        </div>
        <div class="arduino-overlay-wrap" role="group" aria-label="Arduino Uno con pin 5V e GND evidenziati">
          <img src="./assets/Arduino.png" alt="Arduino Uno R3" />
          <span class="arduino-pin-marker arduino-pin-5v" data-pin="5v" aria-label="Pin 5V"></span>
          <span class="arduino-pin-marker arduino-pin-gnd" data-pin="gnd" aria-label="Pin GND"></span>
        </div>
      </div>
      <div id="bb-readout" class="anim-one-line">
        ${anim.caption || "Tocca una zona sulla breadboard per illuminare i pin collegati."}
      </div>
    </div>
  `;
}

function bindBreadboardAnimation(container, level) {
  const anim = level.activity?.animation;
  if (!anim || anim.type !== "breadboard-touch") return;
  const zones = anim.zones || {};
  const readout = container.querySelector("#bb-readout");

  const clearActive = () => {
    container.querySelectorAll(".bb-zone-btn").forEach(el => el.classList.remove("active"));
  };

  container.querySelectorAll(".bb-zone-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      clearActive();
      const zoneKey = btn.dataset.zone;
      const col = btn.dataset.col;
      container.querySelectorAll(".arduino-pin-marker").forEach(marker => marker.classList.remove("active"));

      if (zoneKey === "rail-plus" || zoneKey === "rail-minus") {
        container.querySelectorAll(`.bb-zone-btn[data-zone="${zoneKey}"]`)
          .forEach(el => el.classList.add("active"));
        const pin = zoneKey === "rail-plus" ? "5v" : "gnd";
        container.querySelector(`.arduino-pin-marker[data-pin="${pin}"]`)?.classList.add("active");
        const z = zones[zoneKey];
        if (readout && z) readout.textContent = `${z.label}: ${z.oneLine}`;
      } else if (col) {
        container.querySelectorAll(`.bb-zone-btn[data-zone="${zoneKey}"][data-col="${col}"]`)
          .forEach(el => el.classList.add("active"));
        const z = zones[zoneKey];
        if (readout && z) readout.textContent = `${z.label} · Colonna ${col}: ${z.oneLine}`;
      }
    });

    btn.addEventListener("mouseenter", () => {
      const pin = btn.dataset.zone === "rail-plus" ? "5v" : btn.dataset.zone === "rail-minus" ? "gnd" : null;
      if (pin) container.querySelector(`.arduino-pin-marker[data-pin="${pin}"]`)?.classList.add("highlighted");
    });

    btn.addEventListener("mouseleave", () => {
      container.querySelectorAll(".arduino-pin-marker").forEach(marker => marker.classList.remove("highlighted"));
    });
  });
}
