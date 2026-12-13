(function () {
  const loginWrap = document.getElementById('adminLoginWrap');
  const loginForm = document.getElementById('adminLoginForm');
  const shell = document.getElementById('adminShell');
  const page = document.getElementById('adminPage');
  const loginError = document.getElementById('adminLoginError');
  const state = { profile: null, users: [], requests: [], contentCounts: {}, current: 'dashboard', query: '', role: 'all', sort: 'created_at', direction: -1, selected: new Set(), health: null, createOpen: false, roleEdits: {}, usersError: '', requestsError: '' };
  const titles = { dashboard: 'Dashboard', users: 'Users & roles', approvals: 'Staff approvals', data: 'Content & data', settings: 'Settings & logs' };
  const roleLabels = { Admin: 'Admin', Administrator: 'Admin', Owner: 'Client', Veterinarian: 'Doctor', Receptionist: 'Front Desk', Pharmacist: 'Pharmacy' };
  const editableRoles = ['Owner', 'Veterinarian', 'Receptionist', 'Pharmacist', 'Admin'];
  function roleSelect(value, id, bulk = false) {
    const selectedRole = editableRoles.find(role => role.toLowerCase() === String(value || '').toLowerCase()) || 'Owner';
    return `<select class="admin-inline-select" ${bulk ? 'id="bulkRole"' : `data-role-edit="${escapeHtml(id)}"`}>${editableRoles.map(role => `<option value="${role}" ${role === selectedRole ? 'selected' : ''}>${escapeHtml(roleLabels[role])}</option>`).join('')}</select>`;
  }

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const dateText = value => { const date = value ? new Date(value) : null; return date && !Number.isNaN(date.valueOf()) ? date.toLocaleDateString() : '—'; };
  const normalize = value => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.users) ? value.users : Array.isArray(value?.requests) ? value.requests : [];
  function isAdmin(profile) { return window.PawCareApi.normalizeRole(profile?.role) === 'admin'; }
  function audit(action, detail) {
    try {
      const entries = JSON.parse(localStorage.getItem('pawcare-admin-activity') || '[]');
      entries.unshift({ action, detail, by: state.profile?.email || 'Administrator', at: new Date().toISOString() });
      localStorage.setItem('pawcare-admin-activity', JSON.stringify(entries.slice(0, 50)));
    } catch (_) {}
  }
  function getAudit() { try { return JSON.parse(localStorage.getItem('pawcare-admin-activity') || '[]'); } catch (_) { return []; } }
  function setNotice(message, type = 'info') {
    let notice = document.getElementById('adminNotice');
    if (!notice) { notice = document.createElement('p'); notice.id = 'adminNotice'; notice.className = 'admin-notice'; page.prepend(notice); }
    notice.className = 'admin-notice ' + type; notice.textContent = message; notice.hidden = false;
  }
  function dataRows(result) { return normalize(result); }
  async function fetchUsers() {
    try { state.users = dataRows(await window.PawCareApi.get('users')); state.usersError = ''; }
    catch (error) { state.usersError = error.message || 'Could not load user accounts.'; throw error; }
  }
  async function fetchRequests() {
    try { state.requests = dataRows(await window.PawCareApi.get('users/staff-requests')); state.requestsError = ''; }
    catch (error) { state.requests = []; state.requestsError = error.message || 'Staff approvals are not available from the backend.'; }
  }
  async function fetchContentCounts() {
    const endpoints = { Owners: 'owners', Pets: 'pets', Appointments: 'appointments', 'Medical records': 'medical-records', Medicines: 'medicines' };
    await Promise.all(Object.entries(endpoints).map(async ([label, path]) => {
      try { state.contentCounts[label] = normalize(await window.PawCareApi.get(path)).length; }
      catch (_) { state.contentCounts[label] = null; }
    }));
  }
  function pendingRequests() { return state.requests.filter(request => request.status === 'pending').length; }
  function accountRole(user) { return roleLabels[user.role] || roleLabels[String(user.role || '').toLowerCase()] || user.role || 'Unknown'; }
  function displayedUsers() {
    return state.users.filter(user => {
      const role = String(user.role || '').toLowerCase();
      const matchesRole = state.role === 'all' || role === state.role.toLowerCase();
      const search = state.query.trim().toLowerCase();
      const matchesQuery = !search || [user.email, user.first_name, user.last_name, user.role, user.user_id].some(value => String(value || '').toLowerCase().includes(search));
      return matchesRole && matchesQuery;
    }).sort((a, b) => {
      const av = state.sort === 'created_at' ? new Date(a.created_at || 0).getTime() : String(a[state.sort] || '').toLowerCase();
      const bv = state.sort === 'created_at' ? new Date(b.created_at || 0).getTime() : String(b[state.sort] || '').toLowerCase();
      return (av < bv ? -1 : av > bv ? 1 : 0) * state.direction;
    });
  }
  function pageHeading(title, subtitle, action = '') {
    return `<div class="page-heading"><div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></div>${action ? `<div class="heading-actions">${action}</div>` : ''}</div>`;
  }
  function dashboardPage() {
    const users = state.users;
    const roleCounts = ['Owner', 'Veterinarian', 'Receptionist', 'Pharmacist', 'Admin'].map(role => ({ role, count: users.filter(user => String(user.role).toLowerCase() === role.toLowerCase()).length }));
    const max = Math.max(1, ...roleCounts.map(item => item.count));
    const recent = [...users].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 5);
    const cards = [
      ['Total accounts', users.length, 'All roles'],
      ['Clinic staff', users.filter(user => ['Veterinarian', 'Receptionist', 'Pharmacist'].includes(user.role)).length, 'Doctor, Front Desk, Pharmacy'],
      ['Client accounts', users.filter(user => user.role === 'Owner').length, 'Registered clients'],
      ['Awaiting approval', pendingRequests(), 'Staff requests'],
    ];
    return `${pageHeading('Dashboard', 'Administrator overview of PawCare accounts and staff requests.', '<button class="btn primary" data-admin-action="new-user">＋ Create account</button>')}${state.usersError ? `<p class="admin-notice error">${escapeHtml(state.usersError)}</p>` : ''}${state.requestsError ? `<p class="admin-notice error">Staff request service: ${escapeHtml(state.requestsError)}</p>` : ''}
      <div class="grid stats-grid admin-stats">${cards.map(([label, value, foot]) => `<article class="stat-card"><div class="stat-top"><span class="stat-icon">▦</span><span class="badge">Live</span></div><div class="stat-label">${escapeHtml(label)}</div><div class="stat-value">${value}</div><small>${escapeHtml(foot)}</small></article>`).join('')}</div>
      <div class="dashboard-grid admin-dashboard-grid"><section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Accounts by role</h2><p class="card-subtitle">Current accounts from the API</p></div><button class="link-button" data-admin-page="users">Manage users →</button></div><div class="admin-role-chart">${roleCounts.map(item => `<div class="admin-bar-row"><span>${escapeHtml(roleLabels[item.role])}</span><div class="admin-bar-track"><i style="width:${Math.max(item.count ? 8 : 0, Math.round(item.count / max * 100))}%"></i></div><strong>${item.count}</strong></div>`).join('')}</div></section>
      <section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Needs attention</h2><p class="card-subtitle">Open admin workflows</p></div></div><button class="admin-alert-row" data-admin-page="approvals"><span class="admin-alert-icon">!</span><span><strong>${pendingRequests()} staff requests</strong><small>Review account access requests</small></span><b>→</b></button><div class="admin-alert-row static"><span class="admin-alert-icon blue">↗</span><span><strong>API and data services</strong><small>Check availability under Settings &amp; logs</small></span></div></section>
      <section class="card admin-card admin-recent"><div class="card-head"><div><h2 class="card-title">Recently created accounts</h2><p class="card-subtitle">Latest user records returned by the API</p></div><button class="link-button" data-admin-page="users">View all →</button></div>${recent.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Account</th><th>Role</th><th>Created</th></tr></thead><tbody>${recent.map(user => `<tr><td>${escapeHtml(user.email)}</td><td>${escapeHtml(accountRole(user))}</td><td>${escapeHtml(dateText(user.created_at))}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No user records were returned.</div>'}</section></div>`;
  }
  function usersPage() {
    const users = displayedUsers();
    const roles = [...new Set(state.users.map(user => user.role).filter(Boolean))].sort();
    const selected = users.filter(user => state.selected.has(user.user_id)).length;
    return `${pageHeading('Users & roles', 'Search, filter, and review account access across the clinic.', '<button class="btn primary" data-admin-action="new-user">＋ Create account</button>')}${state.usersError ? `<p class="admin-notice error">${escapeHtml(state.usersError)}</p>` : ''}
      <section class="card admin-card"><div class="admin-toolbar"><label class="admin-search">⌕ <input id="userSearch" type="search" value="${escapeHtml(state.query)}" placeholder="Search by name, email, role, or ID"></label><select id="roleFilter" class="input admin-role-filter"><option value="all">All roles</option>${roles.map(role => `<option value="${escapeHtml(role)}" ${role === state.role ? 'selected' : ''}>${escapeHtml(roleLabels[role] || role)}</option>`).join('')}</select><button class="btn outline" data-admin-action="export">Export CSV</button><button class="btn outline" data-admin-action="new-user">＋ Add user</button></div>
      <div class="admin-selection-bar"><span>${selected} selected · ${users.length} shown</span><div class="admin-bulk-tools">${roleSelect('Receptionist', '', true)}<button class="btn outline" data-admin-action="bulk-role" ${selected ? '' : 'disabled'}>Set role for selected</button><button class="link-button" data-admin-action="clear-selection">Clear selection</button></div></div>
      <div class="table-wrap"><table class="data-table admin-users-table"><thead><tr><th><input type="checkbox" id="selectVisible" aria-label="Select visible users"></th><th><button class="sort-button" data-sort="email">Account ↕</button></th><th><button class="sort-button" data-sort="role">Role ↕</button></th><th>Status</th><th><button class="sort-button" data-sort="created_at">Created ↕</button></th></tr></thead><tbody>${users.length ? users.map(user => `<tr><td><input type="checkbox" data-user-select="${escapeHtml(user.user_id)}" ${state.selected.has(user.user_id) ? 'checked' : ''} aria-label="Select ${escapeHtml(user.email)}"></td><td><strong>${escapeHtml([user.first_name, user.last_name].filter(Boolean).join(' ') || user.email)}</strong><small class="admin-secondary">${escapeHtml(user.email)}</small></td><td>${user.user_id === state.profile?.user_id ? `<span class="role-chip">${escapeHtml(accountRole(user))} · You</span>` : `<div class="admin-inline-role">${roleSelect(user.role, user.user_id)}<button class="admin-inline-save" data-admin-action="save-role" data-user-id="${escapeHtml(user.user_id)}">Save</button></div>`}</td><td><span class="account-state ${user.is_active === false ? 'inactive' : ''}">${user.is_active === false ? 'Inactive' : 'Active'}</span></td><td>${escapeHtml(dateText(user.created_at))}</td></tr>`).join('') : '<tr><td colspan="5" class="admin-empty-cell">No accounts match these filters.</td></tr>'}</tbody></table></div></section>
      <section class="card admin-card admin-create-card" id="createUserCard" ${state.createOpen ? '' : 'hidden'}><div class="card-head"><div><h2 class="card-title">Create an account</h2><p class="card-subtitle">Create a login for a clinic role. Staff can also request access from the shared login page.</p></div><button class="icon-button" data-admin-action="close-create" aria-label="Close">×</button></div><form id="createUserForm" class="admin-create-form"><label>Email<input class="input" name="email" type="email" maxlength="100" required></label><label>Temporary password<input class="input" name="password" type="password" minlength="6" required></label><label>Role<select class="input" name="role" required><option value="Receptionist">Front Desk</option><option value="Veterinarian">Doctor</option><option value="Pharmacist">Pharmacy</option><option value="Owner">Client</option></select></label><div class="admin-form-actions"><button class="btn outline" type="button" data-admin-action="close-create">Cancel</button><button class="btn primary" type="submit">Create account</button></div></form></section>`;
  }
  function approvalsPage() {
    const requests = state.requests;
    return `${pageHeading('Staff approvals', 'Review new staff access requests and send one-time account invitations.')}${state.requestsError ? `<p class="admin-notice error">${escapeHtml(state.requestsError)}</p>` : ''}
      <section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Requests</h2><p class="card-subtitle">Doctor, Front Desk, and Pharmacy access</p></div><button class="btn outline" data-admin-action="refresh">↻ Refresh</button></div><div class="request-list">${requests.length ? requests.map(request => {
        const approved = request.status === 'approved'; const roleName = roleLabels[request.role] || request.role;
        const status = approved ? 'Approved · invite sent or ready to resend' : request.status === 'pending' ? 'Waiting for review' : request.status;
        return `<article class="request-card"><div class="request-details"><strong>${escapeHtml(request.email)}</strong><span>${escapeHtml(roleName)}</span><small>Requested ${escapeHtml(dateText(request.created_at))}</small>${approved && request.invite_expires_at ? `<small>Invite expires ${escapeHtml(dateText(request.invite_expires_at))}</small>` : ''}<span class="request-status ${approved ? 'approved' : ''}">${escapeHtml(status)}</span></div><div class="request-actions">${approved ? `<button class="resend-button" data-request-action="resend" data-id="${escapeHtml(request.request_id)}">Resend invite</button>` : request.status === 'pending' ? `<button class="approve-button" data-request-action="approved" data-id="${escapeHtml(request.request_id)}">Approve &amp; email invite</button><button class="reject-button" data-request-action="rejected" data-id="${escapeHtml(request.request_id)}">Reject</button>` : ''}</div></article>`;
      }).join('') : '<div class="request-empty">No pending requests or approved invites awaiting setup.</div>'}</div></section>`;
  }
  function dataPage() {
    const counts = ['Owner', 'Veterinarian', 'Receptionist', 'Pharmacist', 'Admin'].map(role => ({ role, count: state.users.filter(user => String(user.role).toLowerCase() === role.toLowerCase()).length }));
    const inventory = Object.entries(state.contentCounts);
    return `${pageHeading('Content & data', 'Review clinic records and account totals returned by the API.')}${state.usersError ? `<p class="admin-notice error">${escapeHtml(state.usersError)}</p>` : ''}
      <div class="grid stats-grid admin-stats">${counts.map(item => `<article class="stat-card"><div class="stat-label">${escapeHtml(roleLabels[item.role])}</div><div class="stat-value">${item.count}</div><small>Accounts</small></article>`).join('')}</div>
      <section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Clinic data inventory</h2><p class="card-subtitle">Record counts from the current API</p></div><button class="btn outline" data-admin-action="refresh-data">↻ Refresh data</button></div><div class="admin-inventory-grid">${inventory.map(([label, count]) => `<article class="admin-inventory-item"><span>${escapeHtml(label)}</span><strong>${count === null || count === undefined ? 'Unavailable' : count}</strong></article>`).join('')}</div><p class="admin-footnote">The current backend exposes these record lists for review. Content editing, bulk record changes, and server-wide audit history need dedicated admin-protected endpoints.</p></section>
      <section class="card admin-card"><h2 class="card-title">Account directory export</h2><p class="card-subtitle">Export the filtered user table as a CSV for reporting.</p><button class="btn primary" data-admin-action="export">Download users CSV</button></section>`;
  }
  function settingsPage() {
    const logs = getAudit();
    return `${pageHeading('Settings & logs', 'Review API availability and recent admin actions.')}
      <section class="card admin-card admin-settings-card"><div><h2 class="card-title">API connection</h2><p class="card-subtitle">Check whether the configured PawCare API responds.</p></div><div class="admin-health-row"><span class="health-indicator ${state.health === true ? 'online' : state.health === false ? 'offline' : ''}"></span><strong>${state.health === true ? 'Connected' : state.health === false ? 'Unavailable' : 'Not checked'}</strong><button class="btn outline" data-admin-action="health">Check API</button></div></section>
      <section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Recent admin activity</h2><p class="card-subtitle">Actions recorded on this browser only</p></div></div>${logs.length ? `<div class="admin-log-list">${logs.slice(0, 20).map(item => `<div class="admin-log-row"><span class="admin-log-dot"></span><div><strong>${escapeHtml(item.action)}</strong><small>${escapeHtml(item.detail)} · ${escapeHtml(item.by)}</small></div><time>${escapeHtml(dateText(item.at))}</time></div>`).join('')}</div>` : '<div class="empty">No local admin actions recorded yet.</div>'}<p class="admin-footnote">Server-wide audit logs and editable system settings are not exposed by the current backend API.</p></section>`;
  }
  function render() {
    const renderers = { dashboard: dashboardPage, users: usersPage, approvals: approvalsPage, data: dataPage, settings: settingsPage };
    page.innerHTML = renderers[state.current]();
    document.getElementById('adminBreadcrumb').textContent = titles[state.current];
    document.querySelectorAll('[data-admin-page]').forEach(button => button.classList.toggle('active', button.dataset.adminPage === state.current));
    const badge = document.getElementById('pendingCount'); badge.textContent = String(pendingRequests()); badge.hidden = pendingRequests() === 0;
    const menu = document.getElementById('adminSidebar'); if (menu) menu.classList.remove('open');
  }
  async function refreshData() {
    await Promise.allSettled([fetchUsers(), fetchRequests(), fetchContentCounts()]);
    render();
  }
  async function enterAdmin(profile) {
    state.profile = profile || state.profile;
    loginWrap.hidden = true; shell.hidden = false;
    const email = state.profile?.email || 'Admin workspace';
    document.getElementById('adminUserEmail').textContent = email;
    const name = [state.profile?.first_name, state.profile?.last_name].filter(Boolean).join(' ') || 'Administrator';
    document.getElementById('adminUserName').textContent = name;
    document.getElementById('adminAvatar').textContent = name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
    document.getElementById('adminToday').textContent = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    await refreshData();
  }
  async function signIn(email, password) {
    const profile = await window.PawCareApi.login(email, password, true);
    if (!isAdmin(profile)) { window.PawCareApi.logout(); throw new Error('This page is available to administrator accounts only.'); }
    await enterAdmin(profile);
  }
  function downloadCsv() {
    const selected = displayedUsers().filter(user => state.selected.has(user.user_id));
    const rows = selected.length ? selected : displayedUsers();
    const quote = value => '"' + String(value ?? '').replace(/"/g, '""') + '"';
    const csv = [['ID', 'Email', 'First name', 'Last name', 'Role', 'Status', 'Created'], ...rows.map(user => [user.user_id, user.email, user.first_name, user.last_name, user.role, user.is_active === false ? 'Inactive' : 'Active', user.created_at])].map(row => row.map(quote).join(',')).join('\r\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); link.download = 'pawcare-users.csv'; link.click(); URL.revokeObjectURL(link.href);
    audit('Exported user list', `${rows.length} account records`);
  }
  function go(pageName) { if (!titles[pageName]) return; state.current = pageName; state.createOpen = false; state.query = ''; state.selected.clear(); render(); if (pageName === 'users' || pageName === 'dashboard' || pageName === 'data') refreshData(); if (pageName === 'approvals') fetchRequests().then(render); }

  loginForm.addEventListener('submit', async event => {
    event.preventDefault(); loginError.hidden = true;
    const button = loginForm.querySelector('button[type="submit"]'); button.disabled = true;
    try { await signIn(loginForm.elements.email.value, loginForm.elements.password.value); }
    catch (error) { loginError.textContent = error.message || 'Unable to sign in.'; loginError.hidden = false; }
    finally { button.disabled = false; }
  });

  document.addEventListener('click', async event => {
    const nav = event.target.closest('[data-admin-page]'); if (nav) { go(nav.dataset.adminPage); return; }
    if (event.target.closest('#adminLogout')) { window.PawCareApi.logout(); window.location.replace('../index.html'); return; }
    if (event.target.closest('#adminMenuToggle')) { document.getElementById('adminSidebar').classList.toggle('open'); return; }
    const action = event.target.closest('[data-admin-action]')?.dataset.adminAction;
    if (action === 'new-user') { state.current = 'users'; state.createOpen = true; state.query = ''; render(); refreshData(); const card = document.getElementById('createUserCard'); if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (action === 'close-create') { state.createOpen = false; render(); }
    if (action === 'clear-selection') { state.selected.clear(); render(); }
    if (action === 'export') downloadCsv();
    if (action === 'refresh') { await fetchRequests(); render(); }
    if (action === 'refresh-data') { await Promise.allSettled([fetchUsers(), fetchContentCounts()]); render(); }
    if (action === 'health') { try { await window.PawCareApi.checkHealth(); state.health = true; } catch (_) { state.health = false; } audit('Checked API connection', state.health ? 'Connected' : 'Unavailable'); render(); }
    if (action === 'save-role') {
      const id = event.target.closest('[data-user-id]')?.dataset.userId;
      const role = state.roleEdits[id] || page.querySelector(`[data-role-edit="${CSS.escape(id)}"]`)?.value;
      if (id && role) {
        try { await window.PawCareApi.update('users/' + encodeURIComponent(id), { role }); audit('Changed account role', `${id} · ${roleLabels[role] || role}`); await refreshData(); setNotice('Account role updated.', 'success'); }
        catch (error) { setNotice(error.message || 'Could not update this role.', 'error'); }
      }
    }
    if (action === 'bulk-role') {
      const role = document.getElementById('bulkRole')?.value;
      const ids = [...state.selected].filter(id => id !== state.profile?.user_id);
      try {
        const results = await Promise.allSettled(ids.map(id => window.PawCareApi.update('users/' + encodeURIComponent(id), { role })));
        const failures = results.filter(result => result.status === 'rejected').length;
        audit('Applied role to selected accounts', `${ids.length - failures} updated to ${roleLabels[role] || role}`);
        await refreshData(); setNotice(`${ids.length - failures} account(s) updated${failures ? `; ${failures} failed` : ''}. Your own admin account was skipped.`, failures ? 'error' : 'success');
      } catch (error) { setNotice(error.message || 'Could not apply the role.', 'error'); }
    }
    const sortButton = event.target.closest('[data-sort]'); if (sortButton) { const key = sortButton.dataset.sort; state.direction = state.sort === key ? -state.direction : 1; state.sort = key; render(); }
    const requestButton = event.target.closest('[data-request-action]');
    if (requestButton) {
      const id = requestButton.dataset.id, operation = requestButton.dataset.requestAction; requestButton.disabled = true;
      try {
        if (operation === 'resend') await window.PawCareApi.create('users/staff-requests/' + encodeURIComponent(id) + '/resend', {});
        else await window.PawCareApi.update('users/staff-requests/' + encodeURIComponent(id), { status: operation });
        audit(operation === 'approved' ? 'Approved staff request' : operation === 'rejected' ? 'Rejected staff request' : 'Resent staff invitation', id);
        await fetchRequests(); render(); setNotice(operation === 'approved' ? 'Request approved and invitation sent.' : operation === 'rejected' ? 'Request rejected.' : 'Invitation email sent.', 'success');
      } catch (error) { render(); setNotice(error.message || 'Could not update the request.', 'error'); }
    }
  });
  document.addEventListener('input', event => { if (event.target.id === 'userSearch') { state.query = event.target.value; const cursor = state.query.length; render(); const input = document.getElementById('userSearch'); input.focus(); input.setSelectionRange(cursor, cursor); } });
  document.addEventListener('change', event => {
    if (event.target.id === 'roleFilter') { state.role = event.target.value; render(); }
    if (event.target.matches('[data-role-edit]')) state.roleEdits[event.target.dataset.roleEdit] = event.target.value;
    if (event.target.id === 'selectVisible') { displayedUsers().forEach(user => event.target.checked ? state.selected.add(user.user_id) : state.selected.delete(user.user_id)); render(); }
    const selected = event.target.closest('[data-user-select]'); if (selected) { selected.checked ? state.selected.add(selected.dataset.userSelect) : state.selected.delete(selected.dataset.userSelect); render(); }
  });
  document.addEventListener('submit', async event => {
    if (event.target.id !== 'createUserForm') return;
    event.preventDefault(); const form = event.target, data = new FormData(form), button = form.querySelector('button[type="submit"]'); button.disabled = true;
    try {
      const created = await window.PawCareApi.create('users', { email: String(data.get('email')).trim().toLowerCase(), password: data.get('password'), role: data.get('role') });
      audit('Created user account', `${data.get('email')} · ${roleLabels[data.get('role')] || data.get('role')}`);
      form.reset(); state.createOpen = false; await refreshData(); setNotice('Account created successfully.', 'success');
    } catch (error) { setNotice(error.message || 'Could not create the account.', 'error'); }
    finally { button.disabled = false; }
  });
  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.PawCareApi.getToken()) return;
    try { const profile = await window.PawCareApi.getProfile(); if (isAdmin(profile)) await enterAdmin(profile); else window.PawCareApi.logout(); }
    catch (_) { window.PawCareApi.logout(); }
  });
})();
