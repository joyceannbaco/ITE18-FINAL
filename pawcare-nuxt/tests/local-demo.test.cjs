const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const store = new Map();
  const storage = { getItem:k => store.get(k) || null, setItem:(k,v) => store.set(k,String(v)) };
  const window = { localStorage:storage };
  vm.runInNewContext(fs.readFileSync('public/legacy/local-demo.js','utf8'),
    { window, URLSearchParams, Date, Math, JSON, Error });
  return window.PawCareLocal.request;
}

test('local demo signs in and exposes linked records', () => {
  const request = setup();
  const { access_token:token } = request('auth/login', {
    method:'POST', body:{ email:'olivia@pawcare.test', password:'Client123!' }
  });
  const user = request('auth/me', { token });
  assert.equal(user.role,'Owner');
  const owner = request('owners', { token }).find(o => o.user_id === user.user_id);
  const pet = request('pets', { token }).find(p => p.owner_id === owner.owner_id);
  assert.ok(pet.gender);
  assert.ok(pet.date_of_birth);
  assert.ok(request('appointment-statuses', { token }).length);
});

test('local changes persist across portal sessions', () => {
  const request = setup();
  const login = (email,password) => request('auth/login', { method:'POST', body:{email,password} }).access_token;
  const ownerToken = login('olivia@pawcare.test','Client123!');
  const deskToken = login('frontdesk@pawcare.test','Desk123!');
  const pet = request('pets', { method:'POST', token:ownerToken, body:{
    owner_id:'OW-1048', breed_id:'BR-1', name:'Test pet', gender:'Male'
  }});
  assert.equal(request('pets/'+pet.pet_id, { token:deskToken }).name,'Test pet');
  request('pets/'+pet.pet_id, { method:'PATCH', token:deskToken, body:{name:'Updated'} });
  assert.equal(request('pets/'+pet.pet_id, { token:ownerToken }).name,'Updated');
});

test('registration creates an owner locally', () => {
  const request = setup();
  const result = request('register', { method:'POST', body:{
    email:'new@example.test', password:'DemoPass123!', first_name:'New', last_name:'Client'
  }});
  assert.equal(result.owner.user_id,result.user.user_id);
  const token = request('auth/login', { method:'POST', body:{email:'new@example.test',password:'DemoPass123!'} }).access_token;
  assert.equal(request('auth/me', { token }).user_id,result.user.user_id);
});
