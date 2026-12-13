(function () {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const portalChoice = document.getElementById('portalChoice');
  const loginError = document.getElementById('loginError');
  const registerError = document.getElementById('registerError');
  const showRegister = document.getElementById('showRegister');
  const portalRoutes = {
    client: { path: 'Clients/index.html', role: 'owner' },
    doctor: { path: 'Doctor/index.html', role: 'veterinarian' },
    frontdesk: { path: 'Front%20Desk/index.html', role: 'receptionist' },
    pharmacy: { path: 'Pharmacy/index.html', role: 'pharmacy' },
  };

  function syncRoleChoice() {
    const isClient = portalChoice.value === 'client';
    showRegister.hidden = !isClient;
    if (!isClient && !registerForm.hidden) {
      registerForm.hidden = true;
      loginForm.hidden = false;
    }
  }

  function openPortal(portal) {
    window.location.assign(portalRoutes[portal].path + '?portal-session=1');
  }

  portalChoice.addEventListener('change', syncRoleChoice);
  showRegister.addEventListener('click', function () {
    loginError.hidden = true;
    loginForm.hidden = true;
    registerForm.hidden = false;
  });
  document.getElementById('backToLogin').addEventListener('click', function () {
    registerError.hidden = true;
    registerForm.hidden = true;
    loginForm.hidden = false;
  });

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    loginError.hidden = true;
    const submit = document.getElementById('loginSubmit');
    submit.disabled = true;
    try {
      const profile = await window.PawCareApi.login(
        loginForm.elements.email.value,
        loginForm.elements.password.value,
        document.getElementById('remember').checked,
      );
      const role = String(profile && profile.role || '').trim().toLowerCase();
      const selectedPortal = portalChoice.value;
      const expectedRole = portalRoutes[selectedPortal].role;
      const allowed = selectedPortal === 'pharmacy'
        ? role !== 'admin' && role !== 'administrator'
        : role === expectedRole;
      if (!allowed) {
        window.PawCareApi.logout();
        throw new Error('This account does not have access to the selected portal. Choose the portal that matches your account.');
      }
      openPortal(selectedPortal);
    } catch (error) {
      loginError.textContent = error.message || 'Unable to sign in. Check your email, password, and API connection.';
      loginError.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    registerError.hidden = true;
    const data = new FormData(registerForm);
    const submit = document.getElementById('registerSubmit');
    if (data.get('password') !== data.get('confirmPassword')) {
      registerError.textContent = 'The passwords do not match.';
      registerError.hidden = false;
      return;
    }
    submit.disabled = true;
    try {
      const result = await window.PawCareApi.registerOwner({
        email: String(data.get('email')).trim().toLowerCase(),
        password: data.get('password'),
        first_name: String(data.get('first_name')).trim(),
        last_name: String(data.get('last_name')).trim(),
        phone_number: String(data.get('phone_number')).trim(),
        address: String(data.get('address') || '').trim(),
      }, true);
      if (!result.owner) throw new Error('The registration response did not include your client profile.');
      openPortal('client');
    } catch (error) {
      registerError.textContent = error.message || 'Unable to create the client account.';
      registerError.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  const requestedPortal = new URLSearchParams(window.location.search).get('portal');
  if (requestedPortal && portalRoutes[requestedPortal]) portalChoice.value = requestedPortal;
  syncRoleChoice();
})();
