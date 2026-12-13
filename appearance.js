(function (global) {
  'use strict';

  const darkKey = 'pawcare-dark-mode';
  const sizeKey = 'pawcare-text-size-v3';
  // Each stop is a fixed ratio of the text's original CSS size.
  const sizeLevels = [
    { value: 5, factor: 0.05 },
    { value: 25, factor: 0.25 },
    { value: 50, factor: 1 },
    { value: 75, factor: 1.25 },
    { value: 100, factor: 2 },
  ];
  const root = document.documentElement;
  let currentPercent = 25;

  function readPercent() {
    try {
      const saved = Number(localStorage.getItem(sizeKey));
      if (Number.isFinite(saved) && saved >= 5 && saved <= 100) return Math.round(saved);
      const previous = Number(localStorage.getItem('pawcare-text-size-v2'));
      if (Number.isFinite(previous) && previous > 0 && previous <= 100) return Math.max(25, Math.round(previous));
    } catch (_) {}
    return 25;
  }

  function textSizeLabel(percent) {
    return percent + '%';
  }

  function textSizeFactor(percent) {
    for (let i = 1; i < sizeLevels.length; i += 1) {
      const before = sizeLevels[i - 1], after = sizeLevels[i];
      if (percent <= after.value) {
        const progress = (percent - before.value) / (after.value - before.value);
        return before.factor + progress * (after.factor - before.factor);
      }
    }
    return sizeLevels[sizeLevels.length - 1].factor;
  }

  function applyTextSize() {
    const nodes = Array.from(document.querySelectorAll('body, body *'));
    nodes.forEach(function (node) {
      if (!node.dataset.pawcareInlineFontSaved) {
        node.dataset.pawcareInlineFontSaved = '1';
        node.dataset.pawcareInlineFont = node.style.getPropertyValue('font-size');
        node.dataset.pawcareInlinePriority = node.style.getPropertyPriority('font-size');
      }
      const original = node.dataset.pawcareInlineFont || '';
      if (original) node.style.setProperty('font-size', original, node.dataset.pawcareInlinePriority || '');
      else node.style.removeProperty('font-size');
    });

    const factor = textSizeFactor(currentPercent);
    root.style.setProperty('--pawcare-text-scale', String(factor));
    const baseSizes = nodes.map(function (node) {
      const savedBase = Number(node.dataset.pawcareBaseFontSize);
      if (Number.isFinite(savedBase) && savedBase > 0) return savedBase;
      const base = parseFloat(global.getComputedStyle(node).fontSize);
      if (Number.isFinite(base) && base > 0) node.dataset.pawcareBaseFontSize = String(base);
      return base;
    });
    nodes.forEach(function (node, index) {
      if (node.closest('[data-appearance-scale-ignore]')) return;
      const base = baseSizes[index];
      if (!Number.isFinite(base) || base <= 0) return;
      node.style.setProperty('font-size', (base * factor) + 'px', 'important');
    });
  }

  function syncControls() {
    document.querySelectorAll('[data-appearance-dark]').forEach(function (control) {
      control.checked = document.body.classList.contains('dark-mode');
    });
    document.querySelectorAll('[data-appearance-size]').forEach(function (control) {
      control.value = String(currentPercent);
      const output = control.parentElement.querySelector('[data-appearance-size-value]');
      const label = textSizeLabel(currentPercent);
      if (output && output.textContent !== label) output.textContent = label;
    });
  }

  function apply() {
    try { document.body.classList.toggle('dark-mode', localStorage.getItem(darkKey) === 'true'); } catch (_) {}
    currentPercent = readPercent();
    try { if (!localStorage.getItem(sizeKey)) localStorage.setItem(sizeKey, String(currentPercent)); } catch (_) {}
    applyTextSize();
    syncControls();
  }

  function setTextSize(percent) {
    currentPercent = Math.max(5, Math.min(100, Math.round(Number(percent) || 25)));
    try { localStorage.setItem(sizeKey, String(currentPercent)); } catch (_) {}
    applyTextSize();
    const slider = document.getElementById('pawcareTextSize');
    const label = document.getElementById('pawcareTextSizeValue');
    if (slider) slider.value = String(currentPercent);
    if (label) label.textContent = textSizeLabel(currentPercent);
    syncControls();
  }

  document.addEventListener('change', function (event) {
    if (event.target.matches('[data-appearance-dark]')) {
      try { localStorage.setItem(darkKey, String(event.target.checked)); } catch (_) {}
      document.body.classList.toggle('dark-mode', event.target.checked);
      syncControls();
    }
    if (event.target.matches('[data-appearance-size]')) setTextSize(event.target.value);
  });
  document.addEventListener('input', function (event) {
    if (event.target.matches('[data-appearance-size]')) setTextSize(event.target.value);
  });

  global.PawCareAppearance = Object.freeze({ apply: apply, setTextSize: setTextSize, textSizeLabel: textSizeLabel });
  apply();
  const observer = new MutationObserver(function (records) {
    if (records.some(function (record) { return record.addedNodes.length > 0; })) { applyTextSize(); syncControls(); }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})(window);
