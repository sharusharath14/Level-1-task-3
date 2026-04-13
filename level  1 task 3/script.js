'use strict';

// ── DOM refs ──
const input      = document.getElementById('tempInput');
const errorMsg   = document.getElementById('errorMsg');
const unitBadge  = document.getElementById('unitBadge');
const convertBtn = document.getElementById('convertBtn');
const valC       = document.getElementById('val-C');
const valF       = document.getElementById('val-F');
const valK       = document.getElementById('val-K');
const resCards   = {
  C: document.getElementById('res-C'),
  F: document.getElementById('res-F'),
  K: document.getElementById('res-K'),
};
const radios = document.querySelectorAll('input[name="unit"]');

// ── Helpers ──
function getSelectedUnit() {
  for (const r of radios) if (r.checked) return r.value;
  return 'C';
}

function fmt(num) {
  // Round to 4 significant figures, strip trailing zeros
  if (!isFinite(num)) return '—';
  const rounded = +num.toPrecision(6);
  return String(rounded);
}

function toCelsius(val, unit) {
  switch (unit) {
    case 'C': return val;
    case 'F': return (val - 32) * 5 / 9;
    case 'K': return val - 273.15;
  }
}

function convert(val, unit) {
  const c = toCelsius(val, unit);
  return {
    C: c,
    F: c * 9 / 5 + 32,
    K: c + 273.15,
  };
}

function popCard(id) {
  const el = resCards[id];
  el.classList.remove('pop');
  void el.offsetWidth; // reflow
  el.classList.add('pop');
}

// ── Update badge ──
function updateBadge() {
  const u = getSelectedUnit();
  unitBadge.textContent = u === 'K' ? 'K' : `°${u}`;
}

// ── Validate ──
function validate() {
  const raw = input.value.trim();
  if (raw === '' || isNaN(Number(raw))) {
    input.classList.add('invalid');
    errorMsg.classList.add('show');
    return null;
  }
  input.classList.remove('invalid');
  errorMsg.classList.remove('show');
  return Number(raw);
}

// ── Do conversion ──
function doConvert() {
  const val = validate();
  if (val === null) return;

  const unit   = getSelectedUnit();
  const result = convert(val, unit);

  // Check Kelvin validity
  if (result.K < 0) {
    input.classList.add('invalid');
    errorMsg.textContent = 'Temperature below absolute zero (0 K)!';
    errorMsg.classList.add('show');
    return;
  }
  errorMsg.textContent = 'Please enter a valid number.';
  errorMsg.classList.remove('show');

  // Update display
  valC.textContent = fmt(result.C) + ' °C';
  valF.textContent = fmt(result.F) + ' °F';
  valK.textContent = fmt(result.K) + ' K';

  // Activate cards
  for (const [id, card] of Object.entries(resCards)) {
    card.classList.remove('active', 'source');
    card.classList.add('active');
    if (id === unit) card.classList.add('source');
    popCard(id);
  }
}

// ── Event listeners ──
convertBtn.addEventListener('click', doConvert);

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') doConvert();
});

radios.forEach(r => {
  r.addEventListener('change', () => {
    updateBadge();
    // Clear results on unit change
    for (const card of Object.values(resCards)) {
      card.classList.remove('active', 'source');
    }
    valC.textContent = valF.textContent = valK.textContent = '—';
  });
});

// ── Init ──
updateBadge();
