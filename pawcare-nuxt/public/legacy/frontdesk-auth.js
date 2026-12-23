(function () {
  const loginScreen = document.getElementById('loginScreen');
  const appShell = document.getElementById('appShell');
  const form = document.getElementById('loginForm');
  const error = document.getElementById('loginError');
  const authKey = 'pawcare-demo-user';

  function passwordKey(email) {
    return 'pawcare-password-' + email.trim().toLowerCase();
  }

  function encodeBytes(bytes) {
    let binary = '';
    bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
    return btoa(binary);
  }

  function decodeBytes(value) {
    const binary = atob(value);
    return Uint8Array.from(binary, function (character) { return character.charCodeAt(0); });
  }

  async function createPasswordRecord(password) {
    if (!crypto.subtle) throw new Error('Secure password storage is unavailable in this browser.');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
    return { salt: encodeBytes(salt), hash: encodeBytes(new Uint8Array(bits)) };
  }

  async function matchesPassword(password, record) {
    if (!record || !crypto.subtle) return false;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: decodeBytes(record.salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
    return encodeBytes(new Uint8Array(bits)) === record.hash;
  }

  function readUser() {
    try {
      return JSON.parse(localStorage.getItem(authKey) || sessionStorage.getItem(authKey) || 'null');
    } catch (_) {
      return null;
    }
  }

  function displayName(email) {
    const localPart = (email.split('@')[0] || 'Clinic user').replace(/[._-]+/g, ' ').trim();
    return localPart.split(/\s+/).map(function (part) {
      return part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : '';
    }).join(' ') || 'Clinic user';
  }

  function profileName(profile, email) {
    const detail = profile && (profile.profile || profile.owner || profile);
    const first = detail && (detail.first_name || detail.firstName);
    const last = detail && (detail.last_name || detail.lastName);
    return [first, last].filter(Boolean).join(' ').trim() || (detail && detail.name) || displayName(email);
  }

  function setSignedIn(user) {
    try { user = { ...user, ...JSON.parse(localStorage.getItem('pawcare-frontdesk-profile-' + String(user.email || '').toLowerCase()) || '{}') }; } catch (_) {}
    const accountStorage = localStorage.getItem(authKey) !== null ? localStorage : sessionStorage;
    accountStorage.setItem(authKey, JSON.stringify(user));
    loginScreen.hidden = true;
    appShell.hidden = false;
    document.body.classList.remove('auth-page');
    const name = user.name || displayName(user.email);
    document.querySelectorAll('.sidebar-user strong').forEach(function (node) { node.textContent = name; });
    const initials = name.split(/\s+/).map(function (part) { return part.charAt(0); }).join('').slice(0, 2).toUpperCase();
    document.querySelectorAll('.sidebar-bottom .user-avatar, .top-actions .user-avatar').forEach(function (node) { node.textContent = initials; });
    window.dispatchEvent(new CustomEvent('pawcare-frontdesk-authenticated', { detail: user }));
  }

  function setSignedOut() {
    window.PawCareApi.logout();
    localStorage.removeItem(authKey);
    sessionStorage.removeItem(authKey);
    window.location.replace(pawcarePath('/?portal=frontdesk'));
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    if (!email || !password) {
      error.textContent = 'Enter your work email and password to log in.';
      error.hidden = false;
      return;
    }

    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const profile = await window.PawCareApi.login(email, password, form.elements.remember.checked);
      if (window.PawCareApi.normalizeRole(profile && profile.role) !== 'receptionist') {
        window.PawCareApi.logout();
        throw new Error('This account is not registered as Front Desk/Receptionist.');
      }
      const detail = profile.profile || profile;
      const user = { email: profile.email || email, name: profileName(profile, profile.email || email), firstName: detail.first_name || detail.firstName || '', lastName: detail.last_name || detail.lastName || '', phone: detail.phone_number || detail.phone || '', role: profile.role || 'Receptionist' };
      const storage = form.elements.remember.checked ? localStorage : sessionStorage;
      storage.setItem(authKey, JSON.stringify(user));
      error.hidden = true;
      setSignedIn(user);
    } catch (failure) {
      error.textContent = failure.message || 'Unable to log in right now. Please try again.';
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  document.getElementById('signOutBtn').addEventListener('click', setSignedOut);

  window.PawCareAuth = {
    verifyCurrentPassword: async function (password) {
      const user = readUser();
      if (!user || !user.email) return { ok: false, message: 'Log in to the Front Desk first.' };
      const stored = localStorage.getItem(passwordKey(user.email));
      if (!stored) return { ok: false, message: 'No Front Desk password is set for this account. Sign out and log in again to set one.' };
      try {
        return { ok: await matchesPassword(password, JSON.parse(stored)), message: 'That password is incorrect.' };
      } catch (failure) {
        return { ok: false, message: failure.message || 'Unable to verify the password.' };
      }
    },
    hasPassword: function () {
      const user = readUser();
      return Boolean(user && user.email && localStorage.getItem(passwordKey(user.email)));
    },
    changePassword: async function (currentPassword, newPassword) {
      const user = readUser();
      if (!user || !user.email) return { ok: false, message: 'Log in before changing your password.' };
      if (newPassword.length < 8) return { ok: false, message: 'Use at least 8 characters for your new password.' };
      const key = passwordKey(user.email);
      const stored = localStorage.getItem(key);
      try {
        if (stored && !(await matchesPassword(currentPassword, JSON.parse(stored)))) {
          return { ok: false, message: 'Your current password is incorrect.' };
        }
        if (stored && await matchesPassword(newPassword, JSON.parse(stored))) {
          return { ok: false, message: 'Choose a password you are not already using.' };
        }
        localStorage.setItem(key, JSON.stringify(await createPasswordRecord(newPassword)));
        return { ok: true };
      } catch (failure) {
        return { ok: false, message: failure.message || 'Unable to update your password.' };
      }
    },
    getUser: readUser,
    saveUser: function (user) {
      const current = readUser();
      if (!current) return;
      const storage = localStorage.getItem(authKey) !== null ? localStorage : sessionStorage;
      const updated = { ...current, ...user };
      storage.setItem(authKey, JSON.stringify(updated));
      try { localStorage.setItem('pawcare-frontdesk-profile-' + String(current.email || '').toLowerCase(), JSON.stringify(user)); } catch (_) {}
    }
  };

  const websiteBookingId = new URLSearchParams(window.location.search).get('bookingId');
  if (websiteBookingId) {
    const loginNote = document.querySelector('.login-note');
    if (loginNote) loginNote.textContent = 'A PawCare website booking is ready to review after you sign in.';
  }
  const forceLogin = new URLSearchParams(window.location.search).get('login') === '1';
  if (window.PawCareApi.getToken() && !forceLogin) {
    window.PawCareApi.getProfile().then(function (profile) {
      if (window.PawCareApi.normalizeRole(profile && profile.role) !== 'receptionist') throw new Error('Wrong employee role');
      const detail = profile.profile || profile;
      const user = { email: profile.email, name: profileName(profile, profile.email), firstName: detail.first_name || detail.firstName || '', lastName: detail.last_name || detail.lastName || '', phone: detail.phone_number || detail.phone || '', role: profile.role || 'Receptionist' };
      const storage = localStorage.getItem(authKey) !== null ? localStorage : sessionStorage;
      storage.setItem(authKey, JSON.stringify(user));
      setSignedIn(user);
    }).catch(function (failure) {
      window.PawCareApi.logout();
      localStorage.removeItem(authKey);
      sessionStorage.removeItem(authKey);
      window.location.replace(pawcarePath('/?portal=frontdesk&reason=') + encodeURIComponent(failure.message || 'Please sign in again.'));
    });
  } else {
    if (forceLogin) setSignedOut();
    else window.location.replace(pawcarePath('/?portal=frontdesk'));
  }
})();
