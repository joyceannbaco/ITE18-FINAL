(function () {
  const loginForm = document.getElementById('adminLoginForm');
  const panel = document.getElementById('adminPanel');
  const requestList = document.getElementById('requestList');
  const loginError = document.getElementById('adminLoginError');
  const notice = document.getElementById('adminNotice');

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }
  function isAdmin(profile) {
    const role = String(profile && profile.role || '').trim().toLowerCase();
    return role === 'admin' || role === 'administrator';
  }
  function showNotice(message, type) {
    notice.textContent = message;
    notice.className = 'admin-notice ' + (type || '');
    notice.hidden = false;
  }
  function formatDate(value) {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.valueOf()) ? date.toLocaleString() : '—';
  }
  async function loadRequests() {
    requestList.innerHTML = '<p>Loading requests…</p>';
    try {
      const requests = await window.PawCareApi.get('users/staff-requests');
      if (!Array.isArray(requests) || requests.length === 0) {
        requestList.innerHTML = '<div class="request-empty">There are no pending requests or approved invites awaiting account setup.</div>';
        return;
      }
      requestList.innerHTML = requests.map(request => {
        const approved = request.status === 'approved';
        const roleName = request.role === 'Veterinarian' ? 'Doctor' : request.role === 'Receptionist' ? 'Front Desk' : 'Pharmacy';
        const statusLabel = approved ? 'Approved · invite sent or ready to resend' : 'Waiting for review';
        return `<article class="request-card"><div class="request-details"><strong>${escapeHtml(request.email)}</strong><span>${escapeHtml(roleName)}</span><small>Requested ${escapeHtml(formatDate(request.created_at))}</small>${approved && request.invite_expires_at ? `<small>Invite expires ${escapeHtml(formatDate(request.invite_expires_at))}</small>` : ''}<span class="request-status ${approved ? 'approved' : ''}">${statusLabel}</span></div><div class="request-actions">${approved ? `<button class="resend-button" data-request-action="resend" data-id="${escapeHtml(request.request_id)}">Resend invite</button>` : `<button class="approve-button" data-request-action="approved" data-id="${escapeHtml(request.request_id)}">Approve &amp; email invite</button><button class="reject-button" data-request-action="rejected" data-id="${escapeHtml(request.request_id)}">Reject</button>`}</div></article>`;
      }).join('');
    } catch (error) {
      requestList.innerHTML = '';
      showNotice(error.message || 'Could not load staff account requests.', 'error');
    }
  }
  async function enterAdmin() {
    loginForm.hidden = true;
    panel.hidden = false;
    await loadRequests();
  }
  async function signIn(email, password) {
    const profile = await window.PawCareApi.login(email, password, false);
    if (!isAdmin(profile)) {
      window.PawCareApi.logout();
      throw new Error('This page is available to administrator accounts only.');
    }
    await enterAdmin();
  }

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    loginError.hidden = true;
    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await signIn(loginForm.elements.email.value, loginForm.elements.password.value);
    } catch (error) {
      loginError.textContent = error.message || 'Unable to sign in.';
      loginError.hidden = false;
    } finally {
      button.disabled = false;
    }
  });

  document.addEventListener('click', async event => {
    if (event.target.closest('#adminLogout')) {
      window.PawCareApi.logout();
      window.location.replace('../index.html');
      return;
    }
    const action = event.target.closest('[data-request-action]');
    if (!action) return;
    const id = action.dataset.id;
    const operation = action.dataset.requestAction;
    action.disabled = true;
    notice.hidden = true;
    try {
      if (operation === 'resend') {
        await window.PawCareApi.create('users/staff-requests/' + encodeURIComponent(id) + '/resend', {});
        showNotice('Approval invite email sent.', 'success');
      } else {
        await window.PawCareApi.update('users/staff-requests/' + encodeURIComponent(id), { status: operation });
        showNotice(operation === 'approved' ? 'Request approved and invite email sent.' : 'Request rejected.', 'success');
      }
    } catch (error) {
      showNotice(error.message || 'Could not update this request.', 'error');
    } finally {
      await loadRequests();
    }
  });

  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.PawCareApi.getToken()) return;
    try {
      const profile = await window.PawCareApi.getProfile();
      if (isAdmin(profile)) await enterAdmin();
      else window.PawCareApi.logout();
    } catch (_) {
      window.PawCareApi.logout();
    }
  });
})();
