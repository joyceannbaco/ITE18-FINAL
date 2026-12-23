(function (global) {
  'use strict';

  const tokenKey = 'pawcare-api-access-token';

  function isConfigured() {
    return Boolean(global.PawCareLocal);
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

  async function request(path, options = {}) {
    if (!global.PawCareLocal) throw new Error('The local demo could not start. Reload the page.');
    try {
      return global.PawCareLocal.request(path, {
        ...options, token: options.anonymous ? '' : getToken()
      });
    } catch (error) {
      if (error.status === 401 && !options.anonymous) clearToken();
      throw error;
    }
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
