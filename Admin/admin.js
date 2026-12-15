(function () {
  const loginWrap = document.getElementById('adminLoginWrap');
  const loginForm = document.getElementById('adminLoginForm');
  const shell = document.getElementById('adminShell');
  const page = document.getElementById('adminPage');
  const loginError = document.getElementById('adminLoginError');
  loginWrap.hidden = false;
  shell.hidden = true;
  const state = { profile: null, users: [], contentCounts: {}, current: 'dashboard', createOrigin: 'users', selectedUserId: '', query: '', role: 'all', sort: 'created_at', direction: -1, health: null, usersError: '', specialties: [], specialtiesError: '' };
  const titles = { dashboard: 'Dashboard', users: 'Users & roles', create: 'Create staff account', userDetail: 'Account details', data: 'Content & data', settings: 'Settings & logs' };
  const roleLabels = { Admin: 'Admin', Administrator: 'Admin', Owner: 'Client', Veterinarian: 'Doctor', Receptionist: 'Front Desk', Pharmacist: 'Pharmacist' };
  const designationKey = 'pawcare-admin-staff-designations';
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
  function showAdminLogin(message = '') {
    shell.hidden = true;
    loginWrap.hidden = false;
    if (message) { loginError.textContent = message; loginError.hidden = false; }
  }
  function dataRows(result) { return normalize(result); }
  async function fetchUsers() {
    try { state.users = dataRows(await window.PawCareApi.get('users')); state.usersError = ''; }
    catch (error) { state.usersError = error.message || 'Could not load user accounts.'; throw error; }
  }
  async function fetchSpecialties() {
    try { state.specialties = dataRows(await window.PawCareApi.get('specialties')); state.specialtiesError = ''; }
    catch (error) { state.specialties = []; state.specialtiesError = error.message || 'Could not load doctor specialties.'; }
  }
  async function fetchContentCounts() {
    const endpoints = { Owners: 'owners', Pets: 'pets', Appointments: 'appointments', 'Medical records': 'medical-records', Medicines: 'medicines' };
    await Promise.all(Object.entries(endpoints).map(async ([label, path]) => {
      try { state.contentCounts[label] = normalize(await window.PawCareApi.get(path)).length; }
      catch (_) { state.contentCounts[label] = null; }
    }));
  }
  function getDesignation(email) { try { return JSON.parse(localStorage.getItem(designationKey) || '{}')[String(email || '').toLowerCase()] || ''; } catch (_) { return ''; } }
  function saveDesignation(email, designation) { try { const saved = JSON.parse(localStorage.getItem(designationKey) || '{}'); saved[String(email || '').toLowerCase()] = designation; localStorage.setItem(designationKey, JSON.stringify(saved)); } catch (_) {} }
  function accountRole(user) { if (window.PawCareApi.normalizeRole(user.role) === 'veterinarian') return getDesignation(user.email) || 'Doctor'; return roleLabels[user.role] || roleLabels[String(user.role || '').toLowerCase()] || user.role || 'Unknown'; }
  function displayedUsers() {
    return state.users.filter(user => {
      const role = String(user.role || '').toLowerCase();
      const matchesRole = state.role === 'all' || accountRole(user).toLowerCase() === state.role.toLowerCase();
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
    const roleCounts = ['Owner', 'Veterinarian', 'Receptionist', 'Pharmacist', 'Admin'].map(role => ({ role, count: users.filter(user => accountRole(user) === (roleLabels[role] || role)).length }));
    const max = Math.max(1, ...roleCounts.map(item => item.count));
    const recent = [...users].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 5);
    const cards = [
      ['Total accounts', users.length, 'All roles'],
      ['Clinic staff', users.filter(user => ['Veterinarian', 'Receptionist', 'Pharmacist'].includes(user.role)).length, 'Doctor, Front Desk, Pharmacy'],
      ['Client accounts', users.filter(user => user.role === 'Owner').length, 'Registered clients'],
      ['Active accounts', users.filter(user => user.is_active !== false).length, 'Available accounts'],
    ];
    return `${pageHeading('Dashboard', 'Administrator overview of PawCare accounts.')}${state.usersError ? `<p class="admin-notice error">${escapeHtml(state.usersError)}</p>` : ''}
      <div class="grid stats-grid admin-stats">${cards.map(([label, value, foot]) => `<article class="stat-card"><div class="stat-top"><span class="stat-icon">▦</span><span class="badge">Live</span></div><div class="stat-label">${escapeHtml(label)}</div><div class="stat-value">${value}</div><small>${escapeHtml(foot)}</small></article>`).join('')}</div>
      <div class="dashboard-grid admin-dashboard-grid"><section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Accounts by role</h2><p class="card-subtitle">Current accounts from the API</p></div><button class="link-button" data-admin-page="users">Manage users →</button></div><div class="admin-role-chart">${roleCounts.map(item => `<div class="admin-bar-row"><span>${escapeHtml(roleLabels[item.role])}</span><div class="admin-bar-track"><i style="width:${Math.max(item.count ? 8 : 0, Math.round(item.count / max * 100))}%"></i></div><strong>${item.count}</strong></div>`).join('')}</div></section>
      <section class="card admin-card"><div class="card-head"><div><h2 class="card-title">Quick actions</h2><p class="card-subtitle">Manage clinic accounts</p></div></div><button class="admin-alert-row" data-admin-page="users"><span class="admin-alert-icon">♙</span><span><strong>Review users &amp; roles</strong><small>Open account details</small></span><b>→</b></button><button class="admin-alert-row" data-admin-action="new-staff"><span class="admin-alert-icon blue">＋</span><span><strong>Create staff account</strong><small>Add a Doctor, Front Desk, or Pharmacy account</small></span><b>→</b></button></section>
      <section class="card admin-card admin-recent"><div class="card-head"><div><h2 class="card-title">Recently created accounts</h2><p class="card-subtitle">Latest user records returned by the API</p></div><button class="link-button" data-admin-page="users">View all →</button></div>${recent.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Account</th><th>Role</th><th>Created</th></tr></thead><tbody>${recent.map(user => `<tr><td>${escapeHtml(user.email)}</td><td>${escapeHtml(accountRole(user))}</td><td>${escapeHtml(dateText(user.created_at))}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No user records were returned.</div>'}</section></div>`;
  }
  function usersPage() {
    const users = displayedUsers();
    const roles = [...new Set(state.users.map(accountRole).filter(Boolean))].sort();
    return `${pageHeading('Users & roles', 'Search, filter, and review account access across the clinic.', '<button class="btn primary" data-admin-action="new-staff">＋ Create staff account</button>')}${state.usersError ? `<p class="admin-notice error">${escapeHtml(state.usersError)}</p>` : ''}
      <section class="card admin-card"><div class="admin-toolbar"><label class="admin-search">⌕ <input id="userSearch" type="search" value="${escapeHtml(state.query)}" placeholder="Search by name, email, role, or ID"></label><select id="roleFilter" class="input admin-role-filter"><option value="all">All roles</option>${roles.map(role => `<option value="${escapeHtml(role)}" ${role === state.role ? 'selected' : ''}>${escapeHtml(role)}</option>`).join('')}</select><button class="btn outline" data-admin-action="export">Export CSV</button></div>
      <div class="admin-selection-bar"><span>${users.length} account(s) shown</span><span>Roles are fixed by account type.</span></div>
      <div class="table-wrap"><table class="data-table admin-users-table"><thead><tr><th><button class="sort-button" data-sort="email">Account ↕</button></th><th><button class="sort-button" data-sort="role">Role ↕</button></th><th>Status</th><th><button class="sort-button" data-sort="created_at">Created ↕</button></th></tr></thead><tbody>${users.length ? users.map(user => `<tr class="admin-user-row" data-user-id="${escapeHtml(user.user_id || user.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHtml(user.email)}"><td><strong>${escapeHtml([user.first_name, user.last_name].filter(Boolean).join(' ') || user.email)}</strong><small class="admin-secondary">${escapeHtml(user.email)}</small></td><td><span class="role-chip">${escapeHtml(accountRole(user))}${user.user_id === state.profile?.user_id ? ' · You' : ''}</span></td><td><span class="account-state ${user.is_active === false ? 'inactive' : ''}">${user.is_active === false ? 'Inactive' : 'Active'}</span></td><td>${escapeHtml(dateText(user.created_at))}</td></tr>`).join('') : '<tr><td colspan="4" class="admin-empty-cell">No accounts match these filters.</td></tr>'}</tbody></table></div></section>`;
  }
  function createStaffPage() {
    const backTarget = state.createOrigin === 'dashboard' ? 'dashboard' : 'users';
    const options = state.specialties.map(item => `<option value="${escapeHtml(item.specialty_id || item.id)}">${escapeHtml(item.name || item.specialty_name || item.title || 'Specialty')}</option>`).join('');
    return `${pageHeading('Create staff account', 'Create an account for a Doctor, Front Desk, or Pharmacist team member.', `<button class="btn outline" data-admin-action="back-create">← Back to ${backTarget === 'dashboard' ? 'Dashboard' : 'Users & roles'}</button>`)}${state.specialtiesError ? `<p class="admin-notice error">${escapeHtml(state.specialtiesError)}</p>` : ''}<section class="card admin-card admin-create-page-card"><form id="createUserForm" class="admin-create-form"><label>First name<input class="input" name="first_name" maxlength="50" autocomplete="given-name" required></label><label>Last name<input class="input" name="last_name" maxlength="50" autocomplete="family-name" required></label><label>Email<input class="input" name="email" type="email" maxlength="100" autocomplete="off" required></label><label>Phone number <span>(optional)</span><input class="input" name="phone_number" type="tel" maxlength="20" autocomplete="tel"></label><label>Temporary password<input class="input" name="password" type="password" minlength="8" autocomplete="new-password" required></label><label>Staff role<select class="input" name="role" id="staffRole" required><option value="Veterinarian">Doctor</option><option value="Receptionist">Front Desk</option><option value="Pharmacist">Pharmacist</option></select></label><div class="doctor-only-fields"><label>Specialty<select class="input" name="specialty_id" id="staffSpecialty"><option value="">Choose a specialty</option>${options}</select></label></div><div class="admin-form-actions"><button class="btn outline" type="button" data-admin-action="back-create">Cancel</button><button class="btn primary" type="submit">Create staff account</button></div></form></section>`;
  }
  function userDetailPage() {
    const user = state.users.find(item => String(item.user_id || item.id) === String(state.selectedUserId));
    if (!user) return `${pageHeading('Account details', 'This account is no longer in the directory.', '<button class="btn outline" data-admin-page="users">← Back to Users & roles</button>')}`;
    const name = [user.first_name, user.last_name].filter(Boolean).join(' ') || 'Name not provided';
    const roleField = window.PawCareApi.normalizeRole(user.role) === 'veterinarian' ? `<div class="admin-designation-field"><label for="staffDesignation">Staff type</label><select id="staffDesignation" class="input" data-designation-email="${escapeHtml(user.email)}"><option value="Doctor" ${accountRole(user) === 'Doctor' ? 'selected' : ''}>Doctor</option><option value="Pharmacist" ${accountRole(user) === 'Pharmacist' ? 'selected' : ''}>Pharmacist</option></select><small>The backend uses the Doctor role value for both staff types.</small></div>` : '';
    return `${pageHeading('Account details', 'Profile and account information.', '<button class="btn outline" data-admin-page="users">← Back to Users & roles</button>')}<section class="card admin-card admin-user-detail-hero"><span class="admin-profile-avatar large">${escapeHtml(name.split(/\s+/).map(part => part[0]).slice(0,2).join('').toUpperCase())}</span><div><h2>${escapeHtml(name)}</h2><p>${escapeHtml(accountRole(user))} · ${escapeHtml(user.email || '')}</p></div></section><section class="card admin-card admin-user-detail-grid"><h2 class="card-title">Account information</h2>${roleField}<div class="admin-user-fields">${[['First name',user.first_name],['Last name',user.last_name],['Email',user.email],['Phone number',user.phone_number],['Role',accountRole(user)],['Status',user.is_active === false ? 'Inactive' : 'Active'],['Created',dateText(user.created_at)],['Account ID',user.user_id || user.id]].map(([label,value])=>`<div><small>${escapeHtml(label)}</small><strong>${escapeHtml(value || 'Not provided')}</strong></div>`).join('')}</div></section>`;
  }
  function dataPage() {
    const counts = ['Owner', 'Veterinarian', 'Receptionist', 'Pharmacist', 'Admin'].map(role => ({ role, count: state.users.filter(user => accountRole(user) === (roleLabels[role] || role)).length }));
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
    const renderers = { dashboard: dashboardPage, users: usersPage, create: createStaffPage, userDetail: userDetailPage, data: dataPage, settings: settingsPage };
    page.innerHTML = renderers[state.current]();
    document.getElementById('adminBreadcrumb').textContent = titles[state.current];
    document.querySelectorAll('[data-admin-page]').forEach(button => button.classList.toggle('active', button.dataset.adminPage === state.current));
    const menu = document.getElementById('adminSidebar'); if (menu) menu.classList.remove('open');
    const role = document.getElementById('staffRole'); if (role) { const doctor = role.value === 'Veterinarian'; const fields = document.querySelector('.doctor-only-fields'); if (fields) fields.hidden = !doctor; const specialty = document.getElementById('staffSpecialty'); if (specialty) specialty.required = doctor; }
  }
  async function refreshData() {
    await Promise.allSettled([fetchUsers(), fetchContentCounts()]);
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
    const rows = displayedUsers();
    const quote = value => '"' + String(value ?? '').replace(/"/g, '""') + '"';
    const csv = [['ID', 'Email', 'First name', 'Last name', 'Role', 'Status', 'Created'], ...rows.map(user => [user.user_id, user.email, user.first_name, user.last_name, accountRole(user), user.is_active === false ? 'Inactive' : 'Active', user.created_at])].map(row => row.map(quote).join(',')).join('\r\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); link.download = 'pawcare-users.csv'; link.click(); URL.revokeObjectURL(link.href);
    audit('Exported user list', `${rows.length} account records`);
  }
  function go(pageName) { if (!titles[pageName]) return; state.current = pageName; state.query = ''; render(); if (pageName === 'users' || pageName === 'dashboard' || pageName === 'data') refreshData(); }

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
    if (action === 'new-staff') { state.createOrigin = state.current === 'dashboard' ? 'dashboard' : 'users'; state.current = 'create'; state.query = ''; fetchSpecialties().then(() => { if (state.current === 'create') render(); }); render(); }
    if (action === 'back-create') { state.current = state.createOrigin; render(); }
    if (action === 'export') downloadCsv();
    if (action === 'refresh-data') { await Promise.allSettled([fetchUsers(), fetchContentCounts()]); render(); }
    if (action === 'health') { try { await window.PawCareApi.checkHealth(); state.health = true; } catch (_) { state.health = false; } audit('Checked API connection', state.health ? 'Connected' : 'Unavailable'); render(); }
    const sortButton = event.target.closest('[data-sort]'); if (sortButton) { const key = sortButton.dataset.sort; state.direction = state.sort === key ? -state.direction : 1; state.sort = key; render(); }
    const userRow = event.target.closest('[data-user-id]');
    if (userRow) { state.selectedUserId = userRow.dataset.userId; state.current = 'userDetail'; render(); return; }
  });
  document.addEventListener('input', event => { if (event.target.id === 'userSearch') { state.query = event.target.value; const cursor = state.query.length; render(); const input = document.getElementById('userSearch'); input.focus(); input.setSelectionRange(cursor, cursor); } });
  document.addEventListener('change', event => {
    if (event.target.id === 'roleFilter') { state.role = event.target.value; render(); }
    if (event.target.id === 'staffRole') { const doctor = event.target.value === 'Veterinarian'; const fields = document.querySelector('.doctor-only-fields'); if (fields) fields.hidden = !doctor; const specialty = document.getElementById('staffSpecialty'); if (specialty) specialty.required = doctor; }
    if (event.target.id === 'staffDesignation') { saveDesignation(event.target.dataset.designationEmail, event.target.value); render(); }
  });
  document.addEventListener('keydown', event => { const row = event.target.closest('[data-user-id]'); if (row && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); state.selectedUserId = row.dataset.userId; state.current = 'userDetail'; render(); } });
  document.addEventListener('submit', async event => {
    if (event.target.id !== 'createUserForm') return;
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const email = String(data.get('email')).trim().toLowerCase();
      const role = String(data.get('role'));
      const apiRole = role === 'Pharmacist' ? 'Veterinarian' : role;
      const accountDetails = { email, password: data.get('password'), role: apiRole };
      const phone = String(data.get('phone_number') || '').trim();
      if (phone) accountDetails.phone_number = phone;
      if (role === 'Veterinarian') accountDetails.specialty_id = String(data.get('specialty_id') || '');
      await window.PawCareApi.create('users', accountDetails);
      if (role === 'Pharmacist' || role === 'Veterinarian') saveDesignation(email, role === 'Pharmacist' ? 'Pharmacist' : 'Doctor');
      audit('Created staff account', `${email} · ${roleLabels[role] || role}`);
      form.reset();
      state.current = state.createOrigin;
      await refreshData();
      setNotice('Staff account created successfully.', 'success');
    } catch (error) {
      setNotice(error.message || 'Could not create the staff account.', 'error');
    } finally {
      button.disabled = false;
    }
  });
  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.PawCareApi) { showAdminLogin('The PawCare sign-in service did not load. Refresh this page or return to the main login page.'); return; }
    if (!window.PawCareApi.getToken()) { showAdminLogin(); return; }
    try {
      const profile = await window.PawCareApi.getProfile();
      if (isAdmin(profile)) await enterAdmin(profile);
      else { window.PawCareApi.logout(); showAdminLogin('This account does not have Admin access. Sign in with an administrator account.'); }
    } catch (error) {
      window.PawCareApi.logout();
      showAdminLogin(error.message || 'Your Admin session expired. Please sign in again.');
    }
  });
})();
