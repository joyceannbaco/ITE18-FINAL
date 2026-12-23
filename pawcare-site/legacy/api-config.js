/*
 * PawCare API environments.
 * Local pages use the backend team's local server. Hosted pages use Render.
 * Override PAWCARE_CONFIG before loading this file when a different environment
 * is needed. Keep the API origin free of the /api/v1 prefix.
 */
(function (global) {
  'use strict';

  const existing = global.PAWCARE_CONFIG || {};
  const host = global.location && global.location.hostname;
  const isLocal = !host || host === 'localhost' || host === '127.0.0.1';

  global.PAWCARE_CONFIG = {
    apiBaseUrl: existing.apiBaseUrl || (isLocal
      ? 'http://localhost:3000'
      : 'https://vet-clinic-management-system.onrender.com'),
    apiPrefix: existing.apiPrefix || '/api/v1',
    ...existing,
  };
})(window);
