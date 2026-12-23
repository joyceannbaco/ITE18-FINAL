/* Base-URL aware path helper used by the legacy portal scripts.
   Nuxt sets window.PAWCARE_BASE (app.baseURL) before any script loads. */
window.pawcarePath = function (p) {
  var base = (window.PAWCARE_BASE || '/').replace(/\/$/, '');
  return base + p;
};
