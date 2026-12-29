(() => {
  const BG_KEY = "calculator-background";
  const LOGO_KEY = "calculator-logo";
  const BG_MAX_EDGE = 1600;
  const LOGO_MAX_EDGE = 512;
  const MAX_STORED_CHARS = 1_800_000;

  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");
  const statusEl = document.getElementById("status");
  const bgLayer = document.getElementById("bg-layer");
  const bgInput = document.getElementById("bg-upload");
  const bgLabel = document.getElementById("bg-upload-label");
  const clearBgBtn = document.getElementById("bg-clear");
  const logoInput = document.getElementById("logo-upload");
  const logoLabel = document.getElementById("logo-upload-label");
  const clearLogoBtn = document.getElementById("logo-clear");
  const logoImg = document.getElementById("logo-img");
  const logoFallback = document.getElementById("logo-fallback");

  const state = {
    current: "0",
    previous: null,
    operator: null,
    overwrite: false,
    error: false,
  };

  function formatNumber(value) {
    if (!Number.isFinite(value)) return "Error";
    const abs = Math.abs(value);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-8)) {
      return value.toExponential(6).replace(/\.?0+e/, "e");
    }
    const rounded = Number(value.toPrecision(12));
    return String(rounded);
  }

  function compute(a, op, b) {
    switch (op) {
      case "+":
        return a + b;
      case "−":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        if (b === 0) return NaN;
        return a / b;
      default:
        return b;
    }
  }

  function currentNumber() {
    return Number(state.current);
  }

  function popResult() {
    resultEl.classList.remove("is-pop");
    void resultEl.offsetWidth;
    resultEl.classList.add("is-pop");
  }

  function render() {
    if (state.error) {
      expressionEl.textContent = "";
      resultEl.textContent = "Error";
      return;
    }
    if (state.operator !== null && state.previous !== null) {
      const shown = state.overwrite
        ? formatNumber(state.previous)
        : `${formatNumber(state.previous)} ${state.operator} ${state.current}`;
      expressionEl.textContent = shown;
    } else {
      expressionEl.textContent = "";
    }
    resultEl.textContent = state.current;
  }

  function setError() {
    state.error = true;
    state.current = "0";
    state.previous = null;
    state.operator = null;
    state.overwrite = false;
    render();
  }

  function resetAll() {
    state.current = "0";
    state.previous = null;
    state.operator = null;
    state.overwrite = false;
    state.error = false;
    render();
  }

  function inputDigit(digit) {
    if (state.error) resetAll();
    if (state.overwrite) {
      state.current = digit;
      state.overwrite = false;
    } else if (state.current === "0") {
      state.current = digit;
    } else if (state.current.replace("-", "").replace(".", "").length < 12) {
      state.current += digit;
    }
    render();
  }

  function inputDecimal() {
    if (state.error) resetAll();
    if (state.overwrite) {
      state.current = "0.";
      state.overwrite = false;
      render();
      return;
    }
    if (!state.current.includes(".")) {
      state.current += ".";
    }
    render();
  }

  function applyPending() {
    if (state.previous === null || state.operator === null) return currentNumber();
    const value = compute(state.previous, state.operator, currentNumber());
    if (!Number.isFinite(value)) {
      setError();
      return NaN;
    }
    return value;
  }

  function inputOperator(op) {
    if (state.error) return;
    if (state.operator !== null && !state.overwrite) {
      const value = applyPending();
      if (!Number.isFinite(value)) return;
      state.previous = value;
      state.current = formatNumber(value);
    } else if (state.previous === null || state.overwrite) {
      state.previous = currentNumber();
    }
    state.operator = op;
    state.overwrite = true;
    render();
  }

  function equals() {
    if (state.error) return;
    if (state.operator === null || state.previous === null) {
      render();
      return;
    }
    const left = formatNumber(state.previous);
    const op = state.operator;
    const right = state.current;
    const value = applyPending();
    if (!Number.isFinite(value)) return;
    state.current = formatNumber(value);
    state.previous = null;
    state.operator = null;
    state.overwrite = true;
    resultEl.textContent = state.current;
    expressionEl.textContent = `${left} ${op} ${right} =`;
    popResult();
  }

  function backspace() {
    if (state.error) {
      resetAll();
      return;
    }
    if (state.overwrite) return;
    if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith("-"))) {
      state.current = "0";
    } else {
      state.current = state.current.slice(0, -1);
      if (state.current === "-" || state.current === "") state.current = "0";
    }
    render();
  }

  document.querySelector(".keys").addEventListener("click", (event) => {
    const key = event.target.closest("button");
    if (!key) return;
    if (key.dataset.digit) inputDigit(key.dataset.digit);
    else if (key.dataset.op) inputOperator(key.dataset.op);
    else if (key.dataset.action === "clear") resetAll();
    else if (key.dataset.action === "backspace") backspace();
    else if (key.dataset.action === "decimal") inputDecimal();
    else if (key.dataset.action === "equals") equals();
  });

  const KEY_MAP = {
    "/": "÷",
    "*": "×",
    "-": "−",
    x: "×",
    X: "×",
  };

  window.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const { key } = event;

    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      inputDigit(key);
      return;
    }
    if (key === "." || key === ",") {
      event.preventDefault();
      inputDecimal();
      return;
    }
    if (key === "+" || key === "-" || key === "*" || key === "/" || key === "x" || key === "X") {
      event.preventDefault();
      inputOperator(KEY_MAP[key] || key);
      return;
    }
    if (key === "Enter" || key === "=") {
      event.preventDefault();
      equals();
      return;
    }
    if (key === "Backspace") {
      event.preventDefault();
      backspace();
      return;
    }
    if (key === "Escape" || key === "Delete" || key === "c" || key === "C") {
      event.preventDefault();
      resetAll();
    }
  });

  function showStatus(message) {
    statusEl.textContent = message;
  }

  function persist(key, dataUrl) {
    try {
      if (dataUrl) localStorage.setItem(key, dataUrl);
      else localStorage.removeItem(key);
      return true;
    } catch (err) {
      return false;
    }
  }

  function readStored(key) {
    try {
      const stored = localStorage.getItem(key);
      if (stored && stored.startsWith("data:image/")) return stored;
    } catch (err) {
      // Ignore storage access issues.
    }
    return "";
  }

  function applyBackground(dataUrl) {
    if (dataUrl) {
      bgLayer.style.backgroundImage = `url("${dataUrl}")`;
      document.body.classList.add("has-photo");
      bgLabel.textContent = "Change photo";
      clearBgBtn.disabled = false;
    } else {
      bgLayer.style.backgroundImage = "";
      document.body.classList.remove("has-photo");
      bgLabel.textContent = "Choose photo";
      clearBgBtn.disabled = true;
    }
  }

  function applyLogo(dataUrl) {
    if (dataUrl) {
      logoImg.src = dataUrl;
      logoImg.hidden = false;
      logoFallback.hidden = true;
      logoLabel.textContent = "Change logo";
      clearLogoBtn.disabled = false;
    } else {
      logoImg.removeAttribute("src");
      logoImg.hidden = true;
      logoFallback.hidden = false;
      logoLabel.textContent = "Add logo";
      clearLogoBtn.disabled = true;
    }
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read that image."));
      };
      image.src = url;
    });
  }

  function drawScaled(image, maxEdge) {
    const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0, width, height);
    return canvas;
  }

  async function compressBackground(file) {
    const image = await loadImage(file);
    const canvas = drawScaled(image, BG_MAX_EDGE);
    let quality = 0.84;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > MAX_STORED_CHARS && quality > 0.42) {
      quality -= 0.12;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    return dataUrl;
  }

  async function compressLogo(file) {
    const image = await loadImage(file);
    const canvas = drawScaled(image, LOGO_MAX_EDGE);
    let dataUrl = canvas.toDataURL("image/png");
    if (dataUrl.length > MAX_STORED_CHARS) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    }
    return dataUrl;
  }

  async function handleBackground(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showStatus("Please choose an image file.");
      return;
    }
    showStatus("Setting photo…");
    try {
      const dataUrl = await compressBackground(file);
      applyBackground(dataUrl);
      const saved = persist(BG_KEY, dataUrl);
      showStatus(
        saved
          ? "Photo saved. It will stay after reload."
          : "Photo applied for this visit, but it was too large to remember."
      );
    } catch (err) {
      showStatus(err.message || "Could not use that image.");
    }
  }

  async function handleLogo(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showStatus("Please choose an image file.");
      return;
    }
    showStatus("Setting logo…");
    try {
      const dataUrl = await compressLogo(file);
      applyLogo(dataUrl);
      const saved = persist(LOGO_KEY, dataUrl);
      showStatus(
        saved
          ? "Logo saved. It will stay after reload."
          : "Logo applied for this visit, but it was too large to remember."
      );
    } catch (err) {
      showStatus(err.message || "Could not use that image.");
    }
  }

  bgInput.addEventListener("change", () => {
    const file = bgInput.files && bgInput.files[0];
    handleBackground(file);
    bgInput.value = "";
  });

  logoInput.addEventListener("change", () => {
    const file = logoInput.files && logoInput.files[0];
    handleLogo(file);
    logoInput.value = "";
  });

  clearBgBtn.addEventListener("click", () => {
    applyBackground("");
    persist(BG_KEY, "");
    showStatus("Photo cleared.");
  });

  clearLogoBtn.addEventListener("click", () => {
    applyLogo("");
    persist(LOGO_KEY, "");
    showStatus("Logo cleared.");
  });

  ["dragenter", "dragover"].forEach((type) => {
    window.addEventListener(type, (event) => {
      event.preventDefault();
    });
  });
  window.addEventListener("drop", (event) => {
    event.preventDefault();
    const file = event.dataTransfer && event.dataTransfer.files[0];
    handleBackground(file);
  });

  applyBackground(readStored(BG_KEY));
  applyLogo(readStored(LOGO_KEY));
  render();
})();
