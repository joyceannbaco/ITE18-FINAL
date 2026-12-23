const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('public/legacy/clinical-data.js', 'utf8');

function fixture() {
  const data = {
    owners: [{ owner_id:'o', first_name:'Alex', last_name:'Lee' }],
    pets: [{ pet_id:'p', owner_id:'o', breed_id:'b', name:'Milo', gender:'Male' }],
    breeds: [{ breed_id:'b', species_id:'s', name:'Retriever' }],
    species: [{ species_id:'s', name:'Dog' }],
    veterinarians: [{ vet_id:'v', first_name:'Sam', last_name:'Lee' }],
    'appointment-statuses': [{ appointment_status_id:'st', name:'Confirmed' }],
    appointments: [{ appointment_id:'a', pet_id:'p', vet_id:'v', appointment_status_id:'st', appointment_date:'2027-01-10T10:00:00' }],
    'medical-records': [{ record_id:'r', pet_id:'p', appointment_id:'a', diagnosis:'Check-up' }]
  };
  const writes = [];
  const window = { PawCareApi: {
    get: async path => data[path],
    create: async (path, body) => { writes.push({path,body}); return body; }
  } };
  vm.runInNewContext(source, { window, Date, Error, String });
  return { clinical:window.PawCareClinical, writes };
}
test('loads linked clinic records', async () => {
  const {clinical} = fixture();
  const data = await clinical.load();
  assert.equal(data.people[0].pets[0].breed, 'Retriever');
  assert.equal(data.people[0].pets[0].records[0].appointmentId, 'a');
  assert.equal(data.visits[0].ownerId, 'o');
});
test('books with linked IDs and configured status', async () => {
  const {clinical,writes} = fixture();
  const data = await clinical.load();
  await clinical.book(data,{petId:'p',vetId:'v',date:'2027-01-10T10:00:00',reason:'Check-up',confirmed:true});
  assert.equal(writes[0].path,'appointments');
  assert.equal(writes[0].body.appointment_status_id,'st');
});
test('rejects missing status and unknown breed', async () => {
  const {clinical} = fixture();
  await assert.rejects(clinical.book({statuses:[]},{petId:'p',vetId:'v',date:'2027-01-10',confirmed:true}));
  await assert.rejects(clinical.breedId('Unknown','Dog'));
});
