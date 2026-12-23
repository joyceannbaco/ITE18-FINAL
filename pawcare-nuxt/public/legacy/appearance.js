(function () {
  'use strict';

  const darkKey = 'pawcare-dark-mode';

  function syncDarkMode() {
    let enabled = false;
    try {
      enabled = localStorage.getItem(darkKey) === 'true';
      localStorage.removeItem('pawcare-text-size-v3');
      localStorage.removeItem('pawcare-text-size-v2');
    } catch (_) {}
    document.body.classList.toggle('dark-mode', enabled);
    document.querySelectorAll('[data-appearance-dark]').forEach(function (control) {
      control.checked = enabled;
    });
  }

  document.addEventListener('change', function (event) {
    if (!event.target.matches('[data-appearance-dark]')) return;
    try { localStorage.setItem(darkKey, String(event.target.checked)); } catch (_) {}
    document.body.classList.toggle('dark-mode', event.target.checked);
    document.querySelectorAll('[data-appearance-dark]').forEach(function (control) {
      control.checked = event.target.checked;
    });
  });

  syncDarkMode();
})();
