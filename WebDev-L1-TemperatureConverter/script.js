/* =========================================================
   Temperature Converter — Anand Singh
   Oasis Infobyte · Web Development & Designing · Level 1
   ========================================================= */

"use strict";

/* ---------- Unit metadata ---------- */
const UNITS = {
  C: { name: "Celsius", symbol: "°C", chip: "chip-c", absoluteZero: -273.15 },
  F: { name: "Fahrenheit", symbol: "°F", chip: "chip-f", absoluteZero: -459.67 },
  K: { name: "Kelvin", symbol: "K", chip: "chip-k", absoluteZero: 0 }
};

/* ---------- Conversion formulas ---------- */
function convertTemperature(value, from, to) {
  if (from === to) return value;

  // Celsius → Fahrenheit: °F = (°C × 9/5) + 32
  if (from === "C" && to === "F") return (value * 9) / 5 + 32;
  // Fahrenheit → Celsius: °C = (°F − 32) × 5/9
  if (from === "F" && to === "C") return ((value - 32) * 5) / 9;
  // Celsius → Kelvin: K = °C + 273.15
  if (from === "C" && to === "K") return value + 273.15;
  // Kelvin → Celsius: °C = K − 273.15
  if (from === "K" && to === "C") return value - 273.15;
  // Fahrenheit → Kelvin: K = (°F − 32) × 5/9 + 273.15
  if (from === "F" && to === "K") return ((value - 32) * 5) / 9 + 273.15;
  // Kelvin → Fahrenheit: °F = (K − 273.15) × 9/5 + 32
  if (from === "K" && to === "F") return ((value - 273.15) * 9) / 5 + 32;

  throw new Error("Unsupported conversion: " + from + " to " + to);
}

/* Round to 2 decimals, drop trailing zeros and avoid "-0" */
function formatNumber(num) {
  const rounded = Math.round((num + Number.EPSILON) * 100) / 100;
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return clean.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

/* ---------- Validation ---------- */
const NUMBER_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

function validateInput(raw, unit) {
  const text = raw.trim();

  if (text === "") {
    return { ok: false, message: "Please enter a temperature value." };
  }
  if (!NUMBER_PATTERN.test(text)) {
    return { ok: false, message: "\"" + text + "\" is not a valid number. Please enter digits only (e.g. 25 or -10.5)." };
  }

  const value = Number(text);
  if (!Number.isFinite(value)) {
    return { ok: false, message: "That number is too large. Please enter a smaller value." };
  }
  if (value < UNITS[unit].absoluteZero) {
    return {
      ok: false,
      message: "Temperature cannot be below absolute zero (" + UNITS[unit].absoluteZero + " " + UNITS[unit].symbol + ")."
    };
  }
  return { ok: true, value: value };
}

/* ---------- DOM ---------- */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("converterForm");
  const input = document.getElementById("tempInput");
  const fromUnit = document.getElementById("fromUnit");
  const toUnit = document.getElementById("toUnit");
  const swapBtn = document.getElementById("swapBtn");
  const resetBtn = document.getElementById("resetBtn");
  const errorMsg = document.getElementById("errorMsg");

  const resultEmpty = document.getElementById("resultEmpty");
  const resultContent = document.getElementById("resultContent");
  const resultMain = document.getElementById("resultMain");
  const originalValue = document.getElementById("originalValue");
  const inputUnit = document.getElementById("inputUnit");
  const convertedValue = document.getElementById("convertedValue");
  const outputUnit = document.getElementById("outputUnit");
  const allUnits = document.getElementById("allUnits");

  function showError(message) {
    errorMsg.textContent = message;
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    input.classList.remove("shake");
    void input.offsetWidth; // restart animation
    input.classList.add("shake");
    hideResult();
  }

  function clearError() {
    errorMsg.textContent = "";
    input.classList.remove("invalid", "shake");
    input.removeAttribute("aria-invalid");
  }

  function hideResult() {
    resultContent.hidden = true;
    resultEmpty.hidden = false;
  }

  function showResult(value, from, to) {
    const result = convertTemperature(value, from, to);
    const fromU = UNITS[from];
    const toU = UNITS[to];

    resultMain.textContent = formatNumber(value) + " " + fromU.symbol + " = " + formatNumber(result) + " " + toU.symbol;
    originalValue.textContent = formatNumber(value);
    inputUnit.textContent = fromU.name + " (" + fromU.symbol + ")";
    convertedValue.textContent = formatNumber(result);
    outputUnit.textContent = toU.name + " (" + toU.symbol + ")";

    // Show the value in all three units
    allUnits.innerHTML = "";
    Object.keys(UNITS).forEach(function (key) {
      const chip = document.createElement("span");
      chip.className = "chip " + UNITS[key].chip;
      chip.textContent = formatNumber(convertTemperature(value, from, key)) + " " + UNITS[key].symbol;
      allUnits.appendChild(chip);
    });

    resultEmpty.hidden = true;
    resultContent.hidden = false;
    // Replay entry animation
    resultContent.style.animation = "none";
    void resultContent.offsetWidth;
    resultContent.style.animation = "";
  }

  function handleConvert() {
    const check = validateInput(input.value, fromUnit.value);
    if (!check.ok) {
      showError(check.message);
      input.focus();
      return;
    }
    clearError();
    showResult(check.value, fromUnit.value, toUnit.value);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    handleConvert();
  });

  input.addEventListener("input", function () {
    if (errorMsg.textContent) clearError();
  });

  swapBtn.addEventListener("click", function () {
    const temp = fromUnit.value;
    fromUnit.value = toUnit.value;
    toUnit.value = temp;
    if (!resultContent.hidden) handleConvert();
  });

  [fromUnit, toUnit].forEach(function (select) {
    select.addEventListener("change", function () {
      if (!resultContent.hidden) handleConvert();
    });
  });

  resetBtn.addEventListener("click", function () {
    form.reset();
    fromUnit.value = "C";
    toUnit.value = "F";
    clearError();
    hideResult();
    input.focus();
  });

  /* ---------- Mobile navigation ---------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const links = document.querySelectorAll(".nav-link");

  navToggle.addEventListener("click", function () {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    });
  });

  document.addEventListener("click", function (event) {
    if (!navLinks.contains(event.target) && !navToggle.contains(event.target)) {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Highlight active section in navbar ---------- */
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            links.forEach(function (link) {
              link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
            });
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) { observer.observe(section); });
  }
});
