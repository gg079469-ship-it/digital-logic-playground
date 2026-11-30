"use strict";

(() => {
  // Keep each gate's Boolean function and its displayed expression together.
  const gateDefinitions = {
    AND: { expression: "A · B", description: "Output is high only when both inputs are high.", evaluate: (a, b) => a && b },
    OR: { expression: "A + B", description: "Output is high when at least one input is high.", evaluate: (a, b) => a || b },
    NOT: { expression: "A'", description: "Output is the inverse of input A.", evaluate: (a) => !a },
    NAND: { expression: "(A · B)'", description: "Output is low only when both inputs are high.", evaluate: (a, b) => !(a && b) },
    NOR: { expression: "(A + B)'", description: "Output is high only when both inputs are low.", evaluate: (a, b) => !(a || b) },
    XOR: { expression: "A ⊕ B", description: "Output is high when the inputs are different.", evaluate: (a, b) => a !== b },
    XNOR: { expression: "(A ⊕ B)'", description: "Output is high when the inputs are the same.", evaluate: (a, b) => a === b }
  };
  const gateNames = Object.keys(gateDefinitions);
  const gateState = { type: "AND", a: false, b: false };

  const gateOptions = document.querySelector("#gate-options");
  const gateA = document.querySelector("#gate-a");
  const gateB = document.querySelector("#gate-b");
  const gateBRow = document.querySelector("#gate-b-row");
  const gateDiagram = document.querySelector("#gate-diagram");
  const truthTable = document.querySelector("#gate-truth-table");
  const ffTypeSelect = document.querySelector("#ff-type");

  function setToggle(button, value) {
    button.setAttribute("aria-pressed", String(Boolean(value)));
  }

  function renderGateChoices() {
    gateOptions.innerHTML = gateNames.map((name) =>
      `<button class="gate-option${name === gateState.type ? " selected" : ""}" type="button" data-gate="${name}" aria-pressed="${name === gateState.type}">${name}</button>`
    ).join("");
  }

  // Each gate's visual symbol and output bubble mirror the selected Boolean function.
  function gateShapeMarkup(type) {
    const body = {
      AND: '<path class="gate-shape" d="M174 37H222A47 47 0 0 1 222 131H174Z"/>',
      NAND: '<path class="gate-shape" d="M174 37H222A47 47 0 0 1 222 131H174Z"/>',
      OR: '<path class="gate-shape" d="M174 37Q211 37 232 84Q211 131 174 131Q194 84 174 37Z"/>',
      NOR: '<path class="gate-shape" d="M174 37Q211 37 232 84Q211 131 174 131Q194 84 174 37Z"/>',
      XOR: '<path class="gate-shape" d="M164 37Q181 84 164 131M174 37Q211 37 232 84Q211 131 174 131Q194 84 174 37Z"/>',
      XNOR: '<path class="gate-shape" d="M164 37Q181 84 164 131M174 37Q211 37 232 84Q211 131 174 131Q194 84 174 37Z"/>',
      NOT: '<path class="gate-shape" d="M177 42L177 126L248 84Z"/>'
    }[type];
    return body;
  }

  function drawGateDiagram(output) {
    const isNot = gateState.type === "NOT";
    const gateStart = isNot ? 177 : 174;
    const bodyEnd = gateState.type === "AND" || gateState.type === "NAND" ? 268 : gateState.type === "NOT" ? 265 : 238;
    const inputAClass = gateState.a ? "wire active" : "wire";
    const inputBClass = gateState.b ? "wire active" : "wire";
    const outputClass = output ? "wire output-active" : "wire";
    const bWire = isNot ? "" : `<path class="${inputBClass}" d="M25 121H${gateStart}"/><text class="gate-label" x="3" y="125">B</text>`;
    const bubble = ["NAND", "NOR", "XNOR", "NOT"].includes(gateState.type);
    const outStart = bubble ? bodyEnd + 12 : bodyEnd;
    const bubbleGlow = bubble && output ? " glowing" : "";
    gateDiagram.innerHTML = `<svg class="gate-svg" viewBox="0 0 370 168" role="img" aria-label="${gateState.type} gate with inputs A ${Number(gateState.a)}${isNot ? "" : ` and B ${Number(gateState.b)}`} and output Y ${Number(output)}">
      <path class="${inputAClass}" d="M25 47H${gateStart}"/><text class="gate-label" x="3" y="51">A</text>
      ${bWire}
      ${gateShapeMarkup(gateState.type)}
      ${bubble ? `<circle class="gate-bubble${bubbleGlow}" cx="${bodyEnd + 6}" cy="84" r="6"/>` : ""}
      <path class="${outputClass}" d="M${outStart} 84H344"/><text class="gate-label" x="349" y="88">Y</text>
      <text class="gate-symbol" x="${isNot ? 207 : 203}" y="90">${isNot ? "1" : ["OR", "NOR", "XOR", "XNOR"].includes(gateState.type) ? "≥1" : "&amp;"}</text>
    </svg>`;
    const shape = gateDiagram.querySelector(".gate-shape");
    if (output && shape) shape.classList.add("glowing");
    if (output) gateDiagram.querySelectorAll(".gate-bubble").forEach((item) => item.classList.add("glowing"));
  }

  function renderTruthTable(output) {
    const rows = gateState.type === "NOT"
      ? [false, true].map((a) => [a, gateDefinitions.NOT.evaluate(a)])
      : [false, false, true, true].map((a, index) => {
        const b = index % 2 === 1;
        return [a, b, gateDefinitions[gateState.type].evaluate(a, b)];
      });
    const headers = gateState.type === "NOT" ? ["A", "Y"] : ["A", "B", "Y"];
    truthTable.innerHTML = `<thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => {
      const active = row[0] === gateState.a && (gateState.type === "NOT" || row[1] === gateState.b);
      return `<tr${active ? ' class="active-row"' : ""}>${row.map((value) => `<td>${Number(value)}</td>`).join("")}</tr>`;
    }).join("")}</tbody>`;
    document.querySelector("#gate-output").textContent = Number(output);
    document.querySelector("#gate-output").classList.toggle("low", !output);
    document.querySelector("#gate-output-state").textContent = output ? "HIGH" : "LOW";
    document.querySelector("#gate-output-state").classList.toggle("low", !output);
    document.querySelector("#gate-equation").textContent = gateState.type === "NOT"
      ? `Y = A' = ${Number(!gateState.a)}`
      : `Y = ${gateDefinitions[gateState.type].expression} = ${Number(output)}`;
    document.querySelector("#gate-formula").textContent = `Y = ${gateDefinitions[gateState.type].expression}`;
    document.querySelector("#gate-type-label").textContent = `${gateState.type} GATE`;
    document.querySelector("#gate-description").textContent = gateDefinitions[gateState.type].description;
  }

  function updateGate() {
    const isNot = gateState.type === "NOT";
    gateBRow.hidden = isNot;
    setToggle(gateA, gateState.a);
    setToggle(gateB, gateState.b);
    const output = gateDefinitions[gateState.type].evaluate(gateState.a, gateState.b);
    drawGateDiagram(output);
    renderTruthTable(output);
    gateOptions.querySelectorAll(".gate-option").forEach((button) => {
      const selected = button.dataset.gate === gateState.type;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  gateOptions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-gate]");
    if (!button) return;
    gateState.type = button.dataset.gate;
    updateGate();
  });
  gateA.addEventListener("click", () => { gateState.a = !gateState.a; updateGate(); });
  gateB.addEventListener("click", () => { gateState.b = !gateState.b; updateGate(); });
  renderGateChoices();
  updateGate();

  const flopInputs = document.querySelector("#ff-inputs");
  const ffStatus = document.querySelector("#ff-status");
  const stateWarning = document.querySelector("#state-warning");
  const canvas = document.querySelector("#timing-canvas");
  const timingContext = canvas.getContext("2d");
  const sampleLimit = 12;
  let q = 0;
  let previousQ = 0;
  let samples = [];
  let pulseNumber = 0;
  let activeAsync = "";
  const inputValues = { S: false, R: false, D: false, J: false, K: false, T: false };
  const inputKeys = { SR: ["S", "R"], D: ["D"], JK: ["J", "K"], T: ["T"] };

  // Evaluate the next state at a rising edge; the forbidden SR input is reported instead of guessed.
  function evaluateNextState(type, current, inputs) {
    switch (type) {
      case "SR":
        if (inputs.S && inputs.R) return { value: current, invalid: true };
        if (inputs.S) return { value: 1, invalid: false };
        if (inputs.R) return { value: 0, invalid: false };
        return { value: current, invalid: false };
      case "D": return { value: Number(inputs.D), invalid: false };
      case "JK":
        if (inputs.J && inputs.K) return { value: 1 - current, invalid: false };
        if (inputs.J) return { value: 1, invalid: false };
        if (inputs.K) return { value: 0, invalid: false };
        return { value: current, invalid: false };
      case "T": return { value: inputs.T ? 1 - current : current, invalid: false };
      default: throw new Error(`Unknown flip-flop type: ${type}`);
    }
  }

  function getCurrentInputs() {
    return Object.fromEntries(inputKeys[ffTypeSelect.value].map((key) => [key, inputValues[key]]));
  }

  function renderFlopInputs() {
    flopInputs.innerHTML = inputKeys[ffTypeSelect.value].map((key) =>
      `<div class="ff-input"><div class="control-name"><span class="signal-tag">${key}</span><span>Input ${key}</span></div><button class="toggle" type="button" data-input="${key}" aria-label="Toggle input ${key}" aria-pressed="${inputValues[key]}"><span></span></button></div>`
    ).join("");
    const typeLabel = { SR: "SR — SET / RESET", D: "D — DATA", JK: "JK — UNIVERSAL", T: "T — TOGGLE" }[ffTypeSelect.value];
    document.querySelector("#state-type").textContent = typeLabel;
    renderTables();
    renderTimingLegend();
    drawTimingDiagram();
  }

  function characteristicRows(type) {
    const rows = [];
    const combinations = Array.from({ length: 2 ** inputKeys[type].length }, (_, index) =>
      inputKeys[type].map((_, bit) => Boolean(index & (1 << (inputKeys[type].length - 1 - bit))))
    );
    for (const inputBits of combinations) {
      const inputs = Object.fromEntries(inputKeys[type].map((key, index) => [key, inputBits[index]]));
      for (let current = 0; current <= 1; current += 1) {
        const result = evaluateNextState(type, current, inputs);
        rows.push({ inputs, current, next: result.value, invalid: result.invalid });
      }
    }
    return rows;
  }

  function renderTables() {
    const type = ffTypeSelect.value;
    const keys = inputKeys[type];
    const inputs = getCurrentInputs();
    const activeResult = evaluateNextState(type, q, inputs);
    const characteristicHeaders = [...keys, "Q(t)", "Q(t+1)"];
    document.querySelector("#characteristic-table").innerHTML =
      `<thead><tr>${characteristicHeaders.map((header) => `<th>${header}</th>`).join("")}</tr></thead><tbody>${characteristicRows(type).map((row) => {
        const active = row.current === q && keys.every((key) => row.inputs[key] === inputs[key]);
        const cells = [...keys.map((key) => Number(row.inputs[key])), row.current, row.invalid ? "Invalid" : row.next];
        return `<tr${active ? ' class="active-row"' : ""}>${cells.map((cell) => `<td>${cell}</td>`).join("")}</tr>`;
      }).join("")}</tbody>`;

    const excitationValues = type === "SR" ? [
      [0, 0, "0", "X"], [0, 1, "1", "X"], [1, 0, "X", "1"], [1, 1, "X", "0"]
    ] : type === "D" ? [[0, 0, "0"], [0, 1, "1"], [1, 0, "0"], [1, 1, "1"]]
      : type === "JK" ? [[0, 0, "0", "X"], [0, 1, "1", "X"], [1, 0, "X", "1"], [1, 1, "X", "0"]]
        : [[0, 0, "0"], [0, 1, "1"], [1, 0, "1"], [1, 1, "0"]];
    const excitationHeaders = ["Q(t)", "Q(t+1)", ...keys];
    document.querySelector("#excitation-table").innerHTML =
      `<thead><tr>${excitationHeaders.map((header) => `<th>${header}</th>`).join("")}</tr></thead><tbody>${excitationValues.map((row) => {
        const current = row[0];
        const next = row[1];
        const required = row.slice(2);
        const active = current === q && next === activeResult.value && !activeResult.invalid &&
          keys.every((key, index) => required[index] === "X" || Number(inputs[key]) === Number(required[index]));
        return `<tr${active ? ' class="active-row"' : ""}>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`;
      }).join("")}</tbody>`;
  }

  function updateStateDisplay(message, warning = "") {
    document.querySelector("#state-q").textContent = q;
    document.querySelector("#state-qn").textContent = 1 - q;
    document.querySelector("#state-q-caption").textContent = q ? "HIGH" : "LOW";
    document.querySelector("#state-qn-caption").textContent = q ? "LOW" : "HIGH";
    document.querySelector("#state-transition").textContent = `${previousQ} → ${q}`;
    stateWarning.hidden = !warning;
    stateWarning.textContent = warning;
    ffStatus.textContent = message;
    renderTables();
  }

  function recordSample(type, inputs) {
    pulseNumber += 1;
    samples.push({ cycle: pulseNumber, type, inputs: { ...inputs }, q });
    samples = samples.slice(-sampleLimit);
    drawTimingDiagram();
  }

  document.querySelector("#clock-button").addEventListener("click", () => {
    const type = ffTypeSelect.value;
    const inputs = getCurrentInputs();
    previousQ = q;
    const result = evaluateNextState(type, q, inputs);
    q = result.value;
    const warning = result.invalid ? "Invalid SR condition: S = 1 and R = 1. The next state is undefined; Q is held here for the simulation." : "";
    updateStateDisplay(result.invalid ? "Clock edge received · invalid input combination" : `Rising edge captured · cycle ${pulseNumber + 1}`, warning);
    recordSample(type, inputs);
  });

  ffTypeSelect.addEventListener("change", () => {
    inputKeys[ffTypeSelect.value].forEach((key) => { inputValues[key] = false; });
    samples = [];
    pulseNumber = 0;
    activeAsync = "";
    document.querySelector("#preset-button").classList.remove("asserted");
    document.querySelector("#clear-button").classList.remove("asserted");
    renderFlopInputs();
    updateStateDisplay("Flip-flop type changed · waveform history reset.");
  });

  flopInputs.addEventListener("click", (event) => {
    const button = event.target.closest("[data-input]");
    if (!button) return;
    const key = button.dataset.input;
    inputValues[key] = !inputValues[key];
    setToggle(button, inputValues[key]);
    renderTables();
  });

  function applyAsyncControl(kind) {
    previousQ = q;
    q = kind === "preset" ? 1 : 0;
    activeAsync = kind;
    document.querySelector("#preset-button").classList.toggle("asserted", kind === "preset");
    document.querySelector("#clear-button").classList.toggle("asserted", kind === "clear");
    updateStateDisplay(`Asynchronous ${kind === "preset" ? "PRESET" : "CLEAR"} asserted · Q set to ${q}.`);
    window.setTimeout(() => {
      if (activeAsync !== kind) return;
      activeAsync = "";
      document.querySelector("#preset-button").classList.remove("asserted");
      document.querySelector("#clear-button").classList.remove("asserted");
    }, 350);
  }
  document.querySelector("#preset-button").addEventListener("click", () => applyAsyncControl("preset"));
  document.querySelector("#clear-button").addEventListener("click", () => applyAsyncControl("clear"));
  document.querySelector("#reset-waveform").addEventListener("click", () => {
    samples = [];
    pulseNumber = 0;
    drawTimingDiagram();
    ffStatus.textContent = "Waveform history cleared.";
  });

  function renderTimingLegend() {
    const keys = inputKeys[ffTypeSelect.value];
    document.querySelector("#timing-input-legend").innerHTML = keys.map((key, index) =>
      `<span><i class="legend-swatch" style="background:${["#54d9d2", "#b799e7"][index]}"></i>${key}</span>`
    ).join("");
  }

  // Draw each stored sample as a crisp low/high/low clock pulse with state changes at its rising edge.
  function drawTimingDiagram() {
    if (!timingContext) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    timingContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    timingContext.clearRect(0, 0, width, height);
    const type = ffTypeSelect.value;
    const keys = inputKeys[type];
    const labels = ["CLK", ...keys, "Q"];
    const colors = ["#b79972", "#54d9d2", "#b799e7", "#81e3a8"];
    const left = 43;
    const right = 12;
    const top = 15;
    const rowHeight = (height - top - 12) / labels.length;
    const plotWidth = Math.max(0, width - left - right);
    const samplesToDraw = samples.slice(-sampleLimit);
    const cellWidth = plotWidth / sampleLimit;

    timingContext.font = '9px "DM Mono", Consolas, monospace';
    timingContext.textBaseline = "middle";
    labels.forEach((label, row) => {
      const centerY = top + rowHeight * row + rowHeight / 2;
      timingContext.strokeStyle = "#202a35";
      timingContext.lineWidth = 1;
      timingContext.beginPath();
      timingContext.moveTo(left, centerY);
      timingContext.lineTo(width - right, centerY);
      timingContext.stroke();
      timingContext.fillStyle = colors[row];
      timingContext.fillText(label, 9, centerY);
      if (row === 0) {
        timingContext.fillStyle = "#b79972";
        timingContext.fillText("↑", left - 11, centerY - rowHeight * .3);
      }
    });

    samplesToDraw.forEach((sample, index) => {
      const cellStart = left + index * cellWidth;
      const pulseStart = cellStart + cellWidth * .12;
      const edgeX = cellStart + cellWidth * .5;
      const cellEnd = cellStart + cellWidth * .88;
      const signalValues = [null, ...keys.map((key) => Number(sample.inputs[key])), sample.q];
      const cycleLabel = String(sample.cycle).padStart(2, "0");
      timingContext.fillStyle = "#65727e";
      timingContext.fillText(cycleLabel, cellStart + cellWidth * .38, height - 4);

      labels.forEach((_, row) => {
        const centerY = top + rowHeight * row + rowHeight / 2;
        const highY = centerY - rowHeight * .23;
        const lowY = centerY + rowHeight * .23;
        const isHigh = row === 0 ? false : Boolean(signalValues[row]);
        const color = colors[row];
        timingContext.strokeStyle = color;
        timingContext.lineWidth = 1.7;
        timingContext.lineJoin = "miter";
        timingContext.beginPath();
        if (row === 0) {
          timingContext.moveTo(pulseStart, highY);
          timingContext.lineTo(pulseStart, lowY);
          timingContext.lineTo(edgeX, lowY);
          timingContext.lineTo(edgeX, highY);
          timingContext.lineTo(cellEnd, highY);
          timingContext.lineTo(cellEnd, lowY);
        } else {
          const y = isHigh ? highY : lowY;
          timingContext.moveTo(pulseStart, y);
          timingContext.lineTo(edgeX, y);
          if (row === labels.length - 1 && sample.q !== (samplesToDraw[index - 1]?.q ?? sample.q)) {
            const previousY = samplesToDraw[index - 1].q ? highY : lowY;
            timingContext.moveTo(pulseStart, previousY);
            timingContext.lineTo(edgeX, previousY);
            timingContext.lineTo(edgeX, y);
          }
          timingContext.lineTo(cellEnd, y);
        }
        timingContext.stroke();
      });
      timingContext.strokeStyle = "#3e4b56";
      timingContext.lineWidth = 1;
      timingContext.beginPath();
      timingContext.moveTo(edgeX, top - 3);
      timingContext.lineTo(edgeX, height - 11);
      timingContext.stroke();
    });
    document.querySelector("#timing-count").textContent = `${samplesToDraw.length} / ${sampleLimit} cycles`;
  }

  renderFlopInputs();
  updateStateDisplay("Ready for a rising clock edge.");
  window.addEventListener("resize", drawTimingDiagram);

  const quizState = { score: 0, streak: 0, number: 0, question: null };
  const quizPrompt = document.querySelector("#quiz-prompt");
  const quizAnswers = document.querySelector("#quiz-answers");
  const quizFeedback = document.querySelector("#quiz-feedback");
  const nextQuestion = document.querySelector("#next-question");

  function buildGateQuestion() {
    const type = gateNames[Math.floor(Math.random() * gateNames.length)];
    const a = Math.random() < .5;
    const b = Math.random() < .5;
    const output = Number(gateDefinitions[type].evaluate(a, b));
    const questionText = type === "NOT"
      ? `<span class="prompt-chip">NOT</span><span class="prompt-op">A = ${Number(a)} → Y = ?</span>`
      : `<span class="prompt-chip">${type}</span><span class="prompt-op">A = ${Number(a)}, B = ${Number(b)} → Y = ?</span>`;
    const steps = type === "NOT"
      ? [`The NOT gate inverts its input: Y = A'.`, `A = ${Number(a)}, so Y = ${output}.`]
      : [`${type} expression: Y = ${gateDefinitions[type].expression}.`, `Substitute A = ${Number(a)}${type === "XOR" || type === "XNOR" ? " and" : " and"} B = ${Number(b)}.`, `Therefore Y = ${output}.`];
    return { kind: "gate", answer: String(output), category: "GATE CHALLENGE", prompt: questionText, steps };
  }

  function buildFlopQuestion() {
    const types = ["SR", "D", "JK", "T"];
    const type = types[Math.floor(Math.random() * types.length)];
    const inputs = Object.fromEntries(inputKeys[type].map((key) => [key, Math.random() < .5]));
    const current = Number(Math.random() < .5);
    const result = evaluateNextState(type, current, inputs);
    const answer = result.invalid ? "Invalid" : String(result.value);
    const expression = { SR: "S=1 sets, R=1 resets; S=R=0 holds.", D: "Q(t+1) = D.", JK: "00 holds, 01 resets, 10 sets, 11 toggles.", T: "T=0 holds; T=1 toggles." }[type];
    const inputText = inputKeys[type].map((key) => `${key} = ${Number(inputs[key])}`).join(", ");
    const steps = [`Start with Q(t) = ${current}; ${inputText}.`, expression,
      result.invalid ? "S = 1 and R = 1 is the forbidden SR input combination." : `Apply the rising edge: Q(t+1) = ${result.value}.`];
    return { kind: "flop", answer, category: "FLIP-FLOP TRANSITION", prompt: `<span class="prompt-chip">${type} FLIP-FLOP</span><span class="prompt-op">${inputText} · Q(t) = ${current} → Q(t+1) = ?</span>`, steps };
  }

  function nextQuizQuestion() {
    quizState.number += 1;
    quizState.question = Math.random() < .5 ? buildGateQuestion() : buildFlopQuestion();
    document.querySelector("#quiz-number").textContent = `QUESTION ${String(quizState.number).padStart(2, "0")}`;
    document.querySelector("#quiz-category").textContent = quizState.question.category;
    quizPrompt.innerHTML = quizState.question.prompt;
    quizAnswers.querySelectorAll(".answer-button").forEach((button) => {
      button.disabled = false;
      button.classList.remove("correct-answer", "wrong-answer");
    });
    quizFeedback.hidden = true;
    quizFeedback.classList.remove("incorrect");
    nextQuestion.hidden = true;
  }

  quizAnswers.addEventListener("click", (event) => {
    const button = event.target.closest("[data-answer]");
    if (!button || !quizState.question || button.disabled) return;
    const guess = button.dataset.answer;
    const correct = guess === quizState.question.answer;
    quizAnswers.querySelectorAll(".answer-button").forEach((answerButton) => {
      answerButton.disabled = true;
      if (answerButton.dataset.answer === quizState.question.answer) answerButton.classList.add("correct-answer");
      else if (answerButton === button) answerButton.classList.add("wrong-answer");
    });
    if (correct) {
      quizState.score += 1;
      quizState.streak += 1;
    } else {
      quizState.streak = 0;
      quizFeedback.classList.add("incorrect");
    }
    document.querySelector("#quiz-score").textContent = quizState.score;
    document.querySelector("#quiz-streak").textContent = quizState.streak;
    document.querySelector("#streak-progress").style.width = `${(quizState.streak % 5) * 20}%`;
    quizFeedback.innerHTML = `<strong>${correct ? "Correct!" : `Not quite — the answer is ${quizState.question.answer}.`}</strong><br>${quizState.question.steps.map((step, index) => `${index + 1}. ${step}`).join("<br>")}`;
    quizFeedback.hidden = false;
    nextQuestion.hidden = false;
  });
  nextQuestion.addEventListener("click", nextQuizQuestion);
  nextQuizQuestion();

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", String(selected));
        document.querySelector(`#panel-${item.dataset.tab}`).hidden = !selected;
        document.querySelector(`#panel-${item.dataset.tab}`).classList.toggle("active", selected);
      });
      if (tab.dataset.tab === "flipflops") drawTimingDiagram();
    });
  });
})();
