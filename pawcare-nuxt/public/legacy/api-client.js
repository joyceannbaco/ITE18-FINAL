(function (global) {
  'use strict';

  const config = global.PAWCARE_CONFIG || {};
  const baseUrl = String(config.apiBaseUrl || '').trim().replace(/\/+$/, '');
  const prefix = ('/' + String(config.apiPrefix || '/api/v1').replace(/^\/+|\/+$/g, ''));
  const tokenKey = 'pawcare-api-access-token';

  function isConfigured() {
    return Boolean(baseUrl);
  }

  function getToken() {
    try {
      return sessionStorage.getItem(tokenKey) || localStorage.getItem(tokenKey) || '';
    } catch (_) {
      return '';
    }
  }

  function storeToken(token, remember) {
    clearToken();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(tokenKey, token);
  }

  function clearToken() {
    try {
      sessionStorage.removeItem(tokenKey);
      localStorage.removeItem(tokenKey);
    } catch (_) {}
  }

  function normalizeProfile(profile) {
    let current = profile;
    for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth += 1) {
      if (current.data && typeof current.data === 'object') current = current.data;
      else if (!current.role && current.user && typeof current.user === 'object') current = current.user;
      else break;
    }
    return current || {};
  }

  function normalizeRole(value) {
    const role = String(value || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    const aliases = { client: 'owner', petowner: 'owner', vet: 'veterinarian', doctor: 'veterinarian', frontdesk: 'receptionist', frontdeskstaff: 'receptionist', pharmacy: 'pharmacist' };
    return aliases[role] || role;
  }

  function findNestedValue(value, key, depth) {
    if (!value || typeof value !== 'object' || depth > 6) return undefined;
    if (value[key] !== undefined && value[key] !== null && value[key] !== '') return value[key];
    for (const child of Object.values(value)) {
      const found = findNestedValue(child, key, depth + 1);
      if (found !== undefined) return found;
    }
    return undefined;
  }

  async function request(path, options) {
    if (!isConfigured()) {
      throw new Error('PawCare API is not configured. Set apiBaseUrl in api-config.js.');
    }

    const normalizedPath = String(path || '').replace(/^\/+/, '');
    const url = baseUrl + prefix + (normalizedPath ? '/' + normalizedPath : '');
    const headers = new Headers(options && options.headers ? options.headers : {});
    const token = options && options.anonymous ? '' : getToken();
    if (token) headers.set('Authorization', 'Bearer ' + token);

    const hasBody = options && options.body !== undefined && options.body !== null;
    if (hasBody && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const fetchOptions = { ...(options || {}) };
    delete fetchOptions.anonymous;
    const method = String(fetchOptions.method || 'GET').toUpperCase();
    const canRetry = method === 'GET' || normalizedPath === 'auth/login';
    const retryDelays = canRetry ? [1200, 3000] : [];
    let response;
    let networkFailed = false;
    let serviceWaking = false;
    for (let attempt = 0; ; attempt += 1) {
      try {
        response = await fetch(url, {
          ...fetchOptions,
          signal: fetchOptions.signal || AbortSignal.timeout(12000),
          headers,
          body: hasBody && typeof options.body !== 'string' && !(options.body instanceof FormData)
            ? JSON.stringify(options.body)
            : options && options.body,
        });
        networkFailed = false;
        const responseType = response.headers.get('content-type') || '';
        serviceWaking = response.ok && responseType.includes('text/html');
      } catch (_) {
        networkFailed = true;
      }

      const isTransientResponse = response && ([502, 503, 504].includes(response.status) || serviceWaking);
      if ((!networkFailed && !isTransientResponse) || attempt >= retryDelays.length) break;
      if (response && isTransientResponse) {
        try { await response.body?.cancel(); } catch (_) {}
      }
      await new Promise(resolve => setTimeout(resolve, retryDelays[attempt]));
    }

    if (networkFailed) {
      throw new Error(canRetry
        ? 'The PawCare API is waking up or temporarily unreachable. Wait a moment, then try again. If it continues, check the API URL, server status, and CORS settings.'
        : 'Could not reach the PawCare API. Check the API URL, server status, and CORS settings.');
    }
    if (serviceWaking) {
      throw new Error('The PawCare API is still starting. Wait a moment and try signing in again.');
    }
    if (response && [502, 503, 504].includes(response.status) && canRetry) {
      throw new Error('The PawCare API is still starting. Wait a moment and try signing in again.');
    }

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => '');

    if (!response.ok) {
      const message = Array.isArray(payload && payload.message)
        ? payload.message.join('; ')
        : payload && payload.message
          ? payload.message
          : 'API request failed (' + response.status + ').';
      if (response.status === 401) clearToken();
      const error = new Error(message);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  async function login(email, password, remember) {
    const result = await request('auth/login', {
      method: 'POST',
      body: { email: String(email || '').trim().toLowerCase(), password },
      anonymous: true,
    });
    if (!result || typeof result !== 'object') throw new Error('The API login response was empty.');
    const hasToken = typeof result.access_token === 'string' && Boolean(result.access_token);
    if (hasToken) storeToken(result.access_token, Boolean(remember));
    else clearToken();
    const authenticated = hasToken ? await request('auth/me') : result;
    const source = authenticated.data && typeof authenticated.data === 'object' ? authenticated.data : authenticated;
    const returnedProfile = findNestedValue(source, 'profile', 0) || findNestedValue(source, 'owner', 0) || null;
    const account = normalizeProfile(source.user || source);
    const role = account.role || findNestedValue(source, 'role', 0) || (findNestedValue(source, 'owner_id', 0) ? 'Owner' : '');
    return { ...account, role, profile: returnedProfile, owner: findNestedValue(source, 'owner', 0) || (returnedProfile?.owner_id ? returnedProfile : null) };
  }

  async function registerOwner(ownerDetails, remember) {
    const clientDetails = { ...ownerDetails, role: 'Owner' };
    let result;
    try {
      // The deployed Swagger lists /register, while the local backend copy
      // mounts registration under /auth/register. Support both route layouts.
      result = await request('register', { method: 'POST', body: clientDetails, anonymous: true });
    } catch (error) {
      if (error.status !== 404 && error.status !== 405) throw error;
      result = await request('auth/register', { method: 'POST', body: clientDetails, anonymous: true });
    }
    if (!result || typeof result !== 'object') throw new Error('The account registration response was empty.');
    if (typeof result.access_token === 'string' && result.access_token) storeToken(result.access_token, Boolean(remember));
    else clearToken();
    if (!result.owner && result.profile?.owner_id) result.owner = result.profile;
    if (!result.owner) {
      if (getToken()) result.owner = await getOwnerProfile();
    }
    if (!result.owner || !result.owner.owner_id) {
      clearToken();
      throw new Error('The account was created, but the API did not return a linked client profile. Ask the backend team to create or link an Owner record for this account.');
    }
    return result;
  }

  async function getOwnerProfile() {
    const profile = normalizeProfile(await request('auth/me'));
    const response = await get('owners');
    const owners = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : Array.isArray(response?.owners) ? response.owners : [];
    const userId = profile.user_id || profile.id;
    return owners.find(owner => String(owner.user_id || '') === String(userId || '')) || null;
  }

  function getStaffInvite(token) {
    return get('auth/staff-invites/' + encodeURIComponent(String(token || '')));
  }

  async function completeStaffInvite(accountDetails, remember) {
    const result = await create('auth/staff-invites', accountDetails);
    if (!result || typeof result.access_token !== 'string' || !result.access_token) {
      throw new Error('The account response did not include an access token.');
    }
    storeToken(result.access_token, Boolean(remember));
    return result;
  }

  function endpoint(name) {
    return function (id, options) {
      const suffix = id === undefined || id === null ? '' : '/' + encodeURIComponent(String(id));
      return request(name + suffix, options || {});
    };
  }

  function get(path, query) {
    const params = new URLSearchParams();
    Object.keys(query || {}).forEach(function (key) {
      const value = query[key];
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });
    return request(path + (params.size ? '?' + params.toString() : ''));
  }

  function create(path, body) { return request(path, { method: 'POST', body: body }); }
  function update(path, body) { return request(path, { method: 'PATCH', body: body }); }
  function remove(path) { return request(path, { method: 'DELETE' }); }

  const resources = Object.freeze({
    users: endpoint('users'), owners: endpoint('owners'), veterinarians: endpoint('veterinarians'),
    pets: endpoint('pets'), appointments: endpoint('appointments'), medicalRecords: endpoint('medical-records'),
    prescriptions: endpoint('prescriptions'), prescriptionDetails: endpoint('prescription-details'),
    medicines: endpoint('medicines'), payments: endpoint('payments'), species: endpoint('species'),
    breeds: endpoint('breeds'), specialties: endpoint('specialties'), statuses: endpoint('statuses'),
    paymentMethods: endpoint('payment-methods'), paymentStatuses: endpoint('payment-statuses'),
    vaccinations: endpoint('vacinations'),
  });

  global.PawCareApi = Object.freeze({
    isConfigured,
    request,
    login,
    registerOwner,
    getStaffInvite,
    completeStaffInvite,
    getProfile: function () { return request('auth/me').then(normalizeProfile); },
    getOwnerProfile,
    normalizeRole,
    checkHealth: function () { return request('health'); },
    get,
    create,
    update,
    remove,
    resources,
    logout: clearToken,
    getToken,
  });
})(window);
