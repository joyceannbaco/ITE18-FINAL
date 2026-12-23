// Browser-local demonstration data. This is not a production account system.
(function (global) {
  'use strict';
  global.PAWCARE_DEMO_SEED = {"users":[{"user_id":"U-001","email":"admin@pawcare.test","password":"Admin123!","role":"Admin","first_name":"Ada","last_name":"Admin","phone_number":"0917 000 0001","is_active":true,"created_at":"2026-01-05T08:00:00Z"},{"user_id":"U-002","email":"doctor@pawcare.test","password":"Doctor123!","role":"Veterinarian","first_name":"Sarah","last_name":"Wilson","phone_number":"0917 000 0002","is_active":true,"created_at":"2026-02-10T08:00:00Z"},{"user_id":"U-003","email":"frontdesk@pawcare.test","password":"Desk123!","role":"Receptionist","first_name":"Rica","last_name":"Reyes","phone_number":"0917 000 0003","is_active":true,"created_at":"2026-03-02T08:00:00Z"},{"user_id":"U-004","email":"pharmacy@pawcare.test","password":"Pharma123!","role":"Veterinarian","first_name":"Paolo","last_name":"Cruz","phone_number":"0917 000 0004","is_active":true,"created_at":"2026-03-15T08:00:00Z"},{"user_id":"U-005","email":"olivia@pawcare.test","password":"Client123!","role":"Owner","first_name":"Olivia","last_name":"Martin","phone_number":"(555) 234-8890","is_active":true,"created_at":"2026-04-20T08:00:00Z"},{"user_id":"U-006","email":"ethan@pawcare.test","password":"Client123!","role":"Owner","first_name":"Ethan","last_name":"Brown","phone_number":"(555) 431-1028","is_active":false,"created_at":"2026-05-08T08:00:00Z"}],"owners":[{"owner_id":"OW-1048","user_id":"U-005","first_name":"Olivia","last_name":"Martin","email":"olivia@pawcare.test","phone_number":"(555) 234-8890","address":"142 Willow Lane, Brookfield"},{"owner_id":"OW-1047","user_id":"U-006","first_name":"Ethan","last_name":"Brown","email":"ethan@pawcare.test","phone_number":"(555) 431-1028","address":"908 Cedar Street, Brookfield"}],"specialties":[{"specialty_id":"SP-1","name":"General practice"},{"specialty_id":"SP-2","name":"Surgery"},{"specialty_id":"SP-3","name":"Dermatology"}],"veterinarians":[{"veterinarian_id":"VT-1","user_id":"U-002","specialty_id":"SP-1"},{"veterinarian_id":"VT-2","user_id":"U-004","specialty_id":"SP-1"}],"species":[{"species_id":"SPC-1","name":"Dog"},{"species_id":"SPC-2","name":"Cat"}],"breeds":[{"breed_id":"BR-1","species_id":"SPC-1","name":"Golden Retriever"},{"breed_id":"BR-2","species_id":"SPC-2","name":"Siamese"}],"pets":[{"pet_id":"PET-1048","owner_id":"OW-1048","name":"Milo","species_id":"SPC-1","breed_id":"BR-1","sex":"Male","birth_date":"2019-03-14"},{"pet_id":"PET-1049","owner_id":"OW-1048","name":"Poppy","species_id":"SPC-2","breed_id":"BR-2","sex":"Female","birth_date":"2021-08-02"},{"pet_id":"PET-1047","owner_id":"OW-1047","name":"Luna","species_id":"SPC-2","breed_id":"BR-2","sex":"Female","birth_date":"2020-11-09"}],"appointments":[{"appointment_id":"AP-1","pet_id":"PET-1048","veterinarian_id":"VT-1","scheduled_at":"2026-12-28T09:00:00Z","reason":"Vaccination","status":"Scheduled"},{"appointment_id":"AP-2","pet_id":"PET-1049","veterinarian_id":"VT-1","scheduled_at":"2026-12-29T10:30:00Z","reason":"Check-up","status":"Scheduled"},{"appointment_id":"AP-3","pet_id":"PET-1047","veterinarian_id":"VT-2","scheduled_at":"2026-12-10T14:00:00Z","reason":"Dental cleaning","status":"Completed"}],"medical-records":[{"record_id":"MR-1","pet_id":"PET-1048","diagnosis":"Mild arthritis","recorded_at":"2025-06-20"},{"record_id":"MR-2","pet_id":"PET-1047","diagnosis":"Dental tartar","recorded_at":"2026-12-10"}],"medicines":[{"medicine_id":"MED-1","name":"Carprofen 50mg","stock":40},{"medicine_id":"MED-2","name":"Amoxicillin 50mg","stock":25},{"medicine_id":"MED-3","name":"Meloxicam 1.5mg/ml","stock":12},{"medicine_id":"MED-4","name":"Ivermectin","stock":60}],"prescriptions":[],"prescription-details":[],"payments":[],"statuses":[],"payment-methods":[],"payment-statuses":[],"vacinations":[],"invites":[{"token":"demo-invite-doctor","email":"newdoctor@pawcare.test","role":"Veterinarian"},{"token":"demo-invite-desk","email":"newdesk@pawcare.test","role":"Receptionist"}]};
  const key = 'pawcare-local-demo-v1';
  const keys = {
    users:'user_id', owners:'owner_id', veterinarians:'vet_id', pets:'pet_id',
    appointments:'appointment_id', 'medical-records':'record_id', medicines:'medicine_id',
    breeds:'breed_id', species:'species_id', specialties:'specialty_id',
    'appointment-statuses':'appointment_status_id', statuses:'status_id',
    prescriptions:'prescription_id', 'prescription-details':'detail_id',
    payments:'payment_id', 'payment-methods':'method_id', 'payment-statuses':'payment_status_id',
    vacinations:'vaccination_id'
  };
  function seed() {
    const data = JSON.parse(JSON.stringify(global.PAWCARE_DEMO_SEED));
    data['appointment-statuses'] = ['Scheduled','Confirmed','Waiting','Completed','Cancelled']
      .map((name, i) => ({ appointment_status_id:'AS-'+(i+1), name }));
    data.veterinarians = data.veterinarians.map(v => {
      const user = data.users.find(u => u.user_id === v.user_id) || {};
      return { ...v, vet_id:v.veterinarian_id, first_name:user.first_name, last_name:user.last_name };
    });
    data.pets = data.pets.map(p => ({ ...p, gender:p.sex, date_of_birth:p.birth_date, is_active:true }));
    data.appointments = data.appointments.map(a => ({
      ...a, vet_id:a.veterinarian_id, appointment_date:a.scheduled_at,
      appointment_status_id:data['appointment-statuses'].find(s => s.name === a.status)?.appointment_status_id || 'AS-1'
    }));
    data['medical-records'] = data['medical-records'].map(r => ({ ...r, visit_date:r.recorded_at }));
    data.medicines = data.medicines.map(m => ({ ...m, stock_quantity:m.stock, description:'Demo inventory' }));
    return data;
  }
  function read() {
    const saved = global.localStorage.getItem(key);
    if (saved) { try { return JSON.parse(saved); } catch (_) {} }
    const data = seed();
    write(data);
    return data;
  }
  function write(data) { global.localStorage.setItem(key, JSON.stringify(data)); }
  function fail(status, message) { throw Object.assign(new Error(message), { status }); }
  function id(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
  function publicUser(user) { const { password, ...profile } = user; return profile; }
  function request(path, options = {}) {
    const data = read();
    const [pathname, query = ''] = String(path).replace(/^\/+/, '').split('?');
    const [collection, itemId, extra] = pathname.split('/').map(decodeURIComponent);
    const method = String(options.method || 'GET').toUpperCase();
    const body = options.body || {};
    const user = data.users.find(u => 'demo:' + u.user_id === options.token);
    if (pathname === 'health') return { status:'ok', mode:'local-demo' };
    if (pathname === 'auth/login' && method === 'POST') {
      const found = data.users.find(u => u.email === String(body.email || '').trim().toLowerCase() && u.password === body.password);
      if (!found || found.is_active === false) fail(401, 'Invalid email or password.');
      return { access_token:'demo:' + found.user_id };
    }
    if (pathname === 'auth/me') {
      if (!user) fail(401, 'Please sign in to the local demo.');
      return publicUser(user);
    }
    if ((pathname === 'register' || pathname === 'auth/register') && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!email.includes('@') || String(body.password || '').length < 8 || !body.first_name || !body.last_name)
        fail(400, 'Enter your name, email and a password of at least 8 characters.');
      if (data.users.some(u => u.email === email)) fail(409, 'An account with this email already exists.');
      const created = { user_id:id('U'), email, password:body.password, role:'Owner', first_name:body.first_name,
        last_name:body.last_name, phone_number:body.phone_number || '', is_active:true, created_at:new Date().toISOString() };
      const owner = { owner_id:id('OW'), user_id:created.user_id, first_name:created.first_name,
        last_name:created.last_name, email, phone_number:created.phone_number, address:body.address || '' };
      data.users.push(created); data.owners.push(owner); write(data);
      return { access_token:'demo:' + created.user_id, user:publicUser(created), owner };
    }
    if (collection === 'auth' && itemId === 'staff-invites') {
      const invite = data.invites.find(i => i.token === (extra || body.token));
      if (!invite) fail(404, 'This demo invitation was not found.');
      if (method === 'GET') return invite;
      const created = { user_id:id('U'), email:invite.email, role:invite.role, password:body.password,
        first_name:body.first_name, last_name:body.last_name, is_active:true, created_at:new Date().toISOString() };
      data.users.push(created); data.invites = data.invites.filter(i => i !== invite); write(data);
      return { access_token:'demo:' + created.user_id, user:publicUser(created) };
    }
    if (!user) fail(401, 'Please sign in to the local demo.');
    const field = keys[collection];
    if (!field || !Array.isArray(data[collection])) fail(404, 'Unknown demo resource.');
    const rows = data[collection];
    const row = itemId ? rows.find(r => String(r[field]) === itemId) : null;
    if (itemId && !row) fail(404, 'Record not found.');
    if (method === 'GET') {
      if (row) return collection === 'users' ? publicUser(row) : row;
      const filters = [...new URLSearchParams(query)];
      const filtered = rows.filter(r => filters.every(([k,v]) => String(r[k] ?? '') === v));
      return collection === 'users' ? filtered.map(publicUser) : filtered;
    }
    if (collection === 'users' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!email.includes('@') || String(body.password || '').length < 8) fail(400, 'Enter a valid email and password.');
      if (data.users.some(u => u.email === email)) fail(409, 'An account with this email already exists.');
      const created = { ...body, user_id:id('U'), email, is_active:true, created_at:new Date().toISOString() };
      data.users.push(created);
      if (created.role === 'Veterinarian') data.veterinarians.push({ vet_id:id('VT'), user_id:created.user_id,
        specialty_id:body.specialty_id || '', first_name:body.first_name || '', last_name:body.last_name || '' });
      write(data); return publicUser(created);
    }
    if (method === 'POST') {
      const created = { ...body, [field]:id(collection.slice(0,3).toUpperCase()) };
      rows.push(created); write(data); return created;
    }
    if (method === 'PATCH' && row) { Object.assign(row, body); write(data); return collection === 'users' ? publicUser(row) : row; }
    if (method === 'DELETE' && row) { rows.splice(rows.indexOf(row),1); write(data); return { deleted:true }; }
    fail(405, 'Unsupported demo action.');
  }
  global.PawCareLocal = { request };
})(window);
