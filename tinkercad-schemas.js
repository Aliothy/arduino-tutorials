function renderTinkercadSchema(schemaType, stepNum, opts = {}) {
  const showUsb = stepNum >= 4;
  const show5v = stepNum >= 1;
  const showGnd = stepNum >= 2;
  const showCheckOk = stepNum >= 3;
  const parallel = opts.parallel !== false;
  const flipped = Boolean(opts.flipped);
  const tlState = opts.trafficState || "green";

  const arduinoBox = `
    <g transform="translate(26, 36)">
      <rect x="0" y="0" width="150" height="215" rx="14" fill="#0f766e" stroke="#0f172a" stroke-width="3"/>
      <rect x="42" y="-12" width="66" height="24" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.5"/>
      <text x="75" y="42" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="900">ARDUINO R3</text>
      <circle cx="116" cy="78" r="7" fill="${showUsb ? '#22c55e' : '#475569'}" stroke="#0f172a" stroke-width="2"/>
      <text x="128" y="82" fill="#fef08a" font-size="10" font-weight="900">L</text>
      <!-- Pin digitali -->
      <rect x="118" y="102" width="22" height="14" rx="3" fill="#1e293b"/>
      <text x="112" y="113" text-anchor="end" fill="#fff" font-size="10" font-weight="800">8</text>
      <rect x="118" y="122" width="22" height="14" rx="3" fill="#1e293b"/>
      <text x="112" y="133" text-anchor="end" fill="#fff" font-size="10" font-weight="800">9</text>
      <rect x="118" y="142" width="22" height="14" rx="3" fill="#1e293b"/>
      <text x="112" y="153" text-anchor="end" fill="#fff" font-size="10" font-weight="800">10</text>
      <!-- Pin alimentazione -->
      <rect x="118" y="172" width="22" height="14" rx="3" fill="#dc2626"/>
      <text x="112" y="183" text-anchor="end" fill="#fecaca" font-size="10" font-weight="900">5V</text>
      <rect x="118" y="192" width="22" height="14" rx="3" fill="#1e293b"/>
      <text x="112" y="203" text-anchor="end" fill="#cbd5e1" font-size="10" font-weight="900">GND</text>
    </g>
  `;

  const breadboardBox = `
    <g transform="translate(225, 24)">
      <rect x="0" y="0" width="495" height="240" rx="14" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
      <!-- Binario + rosso -->
      <rect x="18" y="22" width="459" height="16" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
      <text x="10" y="34" fill="#dc2626" font-size="12" font-weight="900">+</text>
      <!-- Binario - blu -->
      <rect x="18" y="46" width="459" height="16" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
      <text x="10" y="58" fill="#2563eb" font-size="12" font-weight="900">-</text>
      <!-- Solco centrale -->
      <rect x="18" y="114" width="459" height="14" rx="3" fill="#cbd5e1"/>
      <text x="247" y="125" text-anchor="middle" fill="#334155" font-size="9" font-weight="900">SOLCO CENTRALE</text>
      <!-- Binario inferiore -->
      <rect x="18" y="180" width="459" height="16" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
      <rect x="18" y="204" width="459" height="16" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
      <!-- Fori decorativi -->
      ${Array.from({ length: 18 }, (_, i) => {
        const x = 36 + i * 25;
        return `
          <circle cx="${x}" cy="30" r="2.2" fill="#991b1b"/>
          <circle cx="${x}" cy="54" r="2.2" fill="#1e40af"/>
          <circle cx="${x}" cy="92" r="2.2" fill="#475569"/>
          <circle cx="${x}" cy="150" r="2.2" fill="#475569"/>
          <circle cx="${x}" cy="188" r="2.2" fill="#1e40af"/>
          <circle cx="${x}" cy="212" r="2.2" fill="#991b1b"/>
        `;
      }).join("")}
    </g>
  `;

  const wires = [];
  if (showUsb) {
    wires.push(`<path d="M 101 24 L 101 -10 L 185 -10" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/>`);
    wires.push(`<text x="192" y="-5" fill="#15803d" font-size="11" font-weight="900">USB collegata</text>`);
  } else {
    wires.push(`<text x="101" y="18" text-anchor="middle" fill="#b91c1c" font-size="11" font-weight="900">USB STACCATA</text>`);
  }

  if (show5v) {
    wires.push(`<path d="M 166 215 C 205 215, 205 54, 255 54" fill="none" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>`);
  }
  if (showGnd) {
    wires.push(`<path d="M 166 235 C 215 235, 215 224, 255 224" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>`);
  }

  let componentsSvg = "";
  if (schemaType === "power-resistor") {
    if (stepNum >= 3) {
      componentsSvg += `
        <rect x="330" y="96" width="120" height="22" rx="8" fill="#fde68a" stroke="#92400e" stroke-width="2.5"/>
        <text x="390" y="111" text-anchor="middle" fill="#78350f" font-size="10" font-weight="900">Resistenza 1kΩ</text>
      `;
    }
  } else if (schemaType === "led-polarity") {
    if (stepNum >= 1) {
      componentsSvg += `
        <circle cx="330" cy="134" r="18" fill="${flipped ? '#cbd5e1' : '#fef08a'}" stroke="#0f172a" stroke-width="2.5"/>
        <text x="330" y="138" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="900">${flipped ? 'OFF' : 'LED'}</text>
        <text x="330" y="106" text-anchor="middle" fill="#16a34a" font-size="10" font-weight="900">${flipped ? '- (corto)' : '+ (lunga)'}</text>
      `;
    }
    if (stepNum >= 2) {
      componentsSvg += `
        <rect x="370" y="124" width="95" height="20" rx="7" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
        <text x="417" y="138" text-anchor="middle" fill="#78350f" font-size="9.5" font-weight="900">1kΩ freno</text>
      `;
    }
    if (stepNum >= 3) {
      wires.push(`<path d="M 465 134 L 510 134 L 510 224" fill="none" stroke="#1e293b" stroke-width="4" stroke-dasharray="6 4"/>`);
    }
  } else if (schemaType === "resistor-lanes") {
    if (stepNum >= 1) {
      if (!parallel) {
        componentsSvg += `
          <rect x="300" y="102" width="82" height="18" rx="6" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
          <rect x="415" y="102" width="82" height="18" rx="6" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
          <path d="M 382 111 L 415 111" stroke="#0284c7" stroke-width="4"/>
          <text x="398" y="94" text-anchor="middle" fill="#0369a1" font-size="10" font-weight="900">SERIE (1 strada)</text>
        `;
      } else {
        componentsSvg += `
          <rect x="320" y="96" width="150" height="16" rx="6" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
          <rect x="320" y="142" width="150" height="16" rx="6" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
          <text x="395" y="88" text-anchor="middle" fill="#15803d" font-size="10" font-weight="900">PARALLELO (2 corsie)</text>
        `;
      }
    }
  } else if (schemaType === "traffic-light") {
    const colors = [
      { x: 330, label: "V", pinY: 138, wireColor: "#22c55e", fill: tlState === "green" ? "#22c55e" : "#bbf7d0" },
      { x: 430, label: "G", pinY: 158, wireColor: "#eab308", fill: tlState === "yellow" ? "#facc15" : "#fef08a" },
      { x: 530, label: "R", pinY: 178, wireColor: "#ef4444", fill: tlState === "red" ? "#ef4444" : "#fecaca" }
    ];
    colors.forEach((c, idx) => {
      if (stepNum >= 1) {
        componentsSvg += `
          <circle cx="${c.x}" cy="134" r="16" fill="${c.fill}" stroke="#0f172a" stroke-width="2.5"/>
          <text x="${c.x}" y="138" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="900">${c.label}</text>
          <rect x="${c.x - 22}" y="158" width="44" height="14" rx="5" fill="#fde68a" stroke="#92400e" stroke-width="1.8"/>
          <path d="M ${c.x} 172 L ${c.x} 224" fill="none" stroke="#1e293b" stroke-width="3"/>
        `;
      }
      if (stepNum >= 2) {
        wires.push(`<path d="M 166 ${c.pinY} C 220 ${c.pinY}, 250 110, ${c.x} 118" fill="none" stroke="${c.wireColor}" stroke-width="3.5"/>`);
      }
    });
  }

  const safetyBadge = showCheckOk
    ? `<text x="472" y="282" text-anchor="middle" fill="#15803d" font-size="12" font-weight="900">✓ 5V e GND separati (nessun cortocircuito)</text>`
    : `<text x="472" y="282" text-anchor="middle" fill="#b45309" font-size="12" font-weight="900">Controlla che 5V e GND non si tocchino mai</text>`;

  return `
    <svg class="tk-schema-svg" viewBox="0 0 745 298" role="img" aria-label="Schema stile Tinkercad ${schemaType}">
      ${arduinoBox}
      ${breadboardBox}
      <g>${wires.join("")}</g>
      <g>${componentsSvg}</g>
      ${safetyBadge}
    </svg>
  `;
}
