(function () {
  const portal = document.body && document.body.dataset.portal;
  if (!portal) return;
  let token = '';
  try {
    token = sessionStorage.getItem('pawcare-api-access-token') || localStorage.getItem('pawcare-api-access-token') || '';
  } catch (_) {}
  if (!token) window.location.replace('../index.html?portal=' + encodeURIComponent(portal));
})();
