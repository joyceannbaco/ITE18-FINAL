(function () {
  const loginForm = document.getElementById('loginForm');
  const clientForm = document.getElementById('registerForm');
  const staffInviteForm = document.getElementById('staffInviteForm');
  const portalChoice = document.getElementById('portalChoice');
  const loginError = document.getElementById('loginError');
  const clientError = document.getElementById('registerError');
  const staffInviteError = document.getElementById('staffInviteError');
  const portalRoutes = {
    client: { path: 'Clients/index.html', role: 'owner' },
    doctor: { path: 'Doctor/index.html', role: 'veterinarian' },
    frontdesk: { path: 'Front%20Desk/index.html', role: 'receptionist' },
    pharmacy: { path: 'Pharmacy/index.html', role: 'veterinarian' },
    admin: { path: 'Admin/index.html', role: 'admin' },
  };
  let staffInviteToken = '';
  let invitePortal = '';

  function showCard(card) {
    [loginForm, clientForm, staffInviteForm].forEach(form => { form.hidden = form !== card; });
  }
  function openPortal(portal) {
    window.location.assign(portalRoutes[portal].path + '?portal-session=1');
  }
  function portalForRole(role) {
    if (role === 'Veterinarian') return 'doctor';
    if (role === 'Receptionist') return 'frontdesk';
    if (role === 'Pharmacist') return 'pharmacy';
    return '';
  }

  document.getElementById('showRegister').addEventListener('click', function () {
    clientError.hidden = true;
    showCard(clientForm);
  });
  document.getElementById('backToLogin').addEventListener('click', () => showCard(loginForm));

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    loginError.hidden = true;
    const submit = document.getElementById('loginSubmit');
    submit.disabled = true;
    submit.textContent = 'Connecting…';
    try {
      const profile = await window.PawCareApi.login(loginForm.elements.email.value, loginForm.elements.password.value, document.getElementById('remember').checked);
      const roleValue = profile?.role || profile?.profile?.role || profile?.owner?.role || (profile?.owner?.owner_id || profile?.profile?.owner_id ? 'Owner' : '');
      const role = window.PawCareApi.normalizeRole(roleValue);
      const selectedPortal = portalChoice.value;
      const allowed = role === portalRoutes[selectedPortal].role;
      if (!allowed) {
        window.PawCareApi.logout();
        throw new Error(`This account is registered as ${roleValue || 'an unknown role'}, but ${portalChoice.selectedOptions[0]?.textContent || 'the selected portal'} requires a different role.`);
      }
      if (selectedPortal === 'client') {
        let owner = profile.owner || (profile.profile?.owner_id ? profile.profile : null);
        if (!owner && window.PawCareApi.getToken()) {
          try {
            owner = await window.PawCareApi.getOwnerProfile();
          } catch (error) {
            if (error.status === 404 || error.status === 403) {
              window.PawCareApi.logout();
              throw new Error('This email has no linked client profile.');
            }
            throw error;
          }
        }
        if (!owner || !owner.owner_id) {
          window.PawCareApi.logout();
          throw new Error('This email has no linked client profile.');
        }
        try {
          sessionStorage.setItem('pawcare-client-login-handoff', JSON.stringify({ email: profile.email || loginForm.elements.email.value.trim().toLowerCase(), owner }));
        } catch (_) {}
      }
      openPortal(selectedPortal);
    } catch (error) {
      loginError.textContent = error.message || 'Unable to sign in. Check your email, password, and API connection.';
      loginError.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Log in';
    }
  });

  clientForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    clientError.hidden = true;
    const data = new FormData(clientForm);
    const submit = document.getElementById('registerSubmit');
    if (data.get('password') !== data.get('confirmPassword')) {
      clientError.textContent = 'The passwords do not match.';
      clientError.hidden = false;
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
      try {
        sessionStorage.setItem('pawcare-client-login-handoff', JSON.stringify({ email: result.user?.email || data.get('email'), owner: result.owner }));
        sessionStorage.setItem('pawcare-client-account-created', '1');
      } catch (_) {}
      openPortal('client');
    } catch (error) {
      clientError.textContent = error.message || 'Unable to create the client account.';
      clientError.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  staffInviteForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    staffInviteError.hidden = true;
    const data = new FormData(staffInviteForm);
    const submit = document.getElementById('staffInviteSubmit');
    if (data.get('password') !== data.get('confirmPassword')) {
      staffInviteError.textContent = 'The passwords do not match.';
      staffInviteError.hidden = false;
      return;
    }
    submit.disabled = true;
    try {
      await window.PawCareApi.completeStaffInvite({
        token: staffInviteToken,
        first_name: String(data.get('first_name')).trim(),
        last_name: String(data.get('last_name')).trim(),
        phone_number: String(data.get('phone_number')).trim(),
        password: data.get('password'),
      }, true);
      openPortal(invitePortal);
    } catch (error) {
      staffInviteError.textContent = error.message || 'Unable to finish creating this account.';
      staffInviteError.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  const params = new URLSearchParams(window.location.search);
  const signInReason = params.get('reason');
  if (signInReason) {
    loginError.textContent = signInReason;
    loginError.hidden = false;
  }
  staffInviteToken = params.get('staffInvite') || '';
  const requestedPortal = params.get('portal');
  if (requestedPortal && portalRoutes[requestedPortal]) portalChoice.value = requestedPortal;
  if (!staffInviteToken) window.PawCareApi.checkHealth().catch(() => {});
  if (staffInviteToken) {
    showCard(staffInviteForm);
    window.PawCareApi.getStaffInvite(staffInviteToken).then(invite => {
      invitePortal = portalForRole(invite.role);
      if (!invitePortal) throw new Error('This invite is not for a supported staff role.');
      document.getElementById('inviteEmail').value = invite.email;
      document.getElementById('inviteRole').value = invite.role === 'Veterinarian' ? 'Doctor' : invite.role === 'Receptionist' ? 'Front Desk' : 'Pharmacy';
    }).catch(error => {
      staffInviteError.textContent = error.message || 'This account invitation is invalid or expired.';
      staffInviteError.hidden = false;
      document.getElementById('staffInviteSubmit').disabled = true;
    });
  }
})();
