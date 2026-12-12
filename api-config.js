/*
 * Set apiBaseUrl to the deployed backend origin when the backend team provides it.
 * Example: https://pawcare-api.example.com
 * Do not include /api/v1 here; the API client adds that prefix.
 * Leave blank to keep the current front-end demo behavior.
 */
window.PAWCARE_CONFIG = window.PAWCARE_CONFIG || {
  apiBaseUrl: 'http://localhost:3000',
  apiPrefix: '/api/v1',
};
