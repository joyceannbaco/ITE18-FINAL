(function (global) {
  const api = () => global.PawCareApi;
  function rows(value) {
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.data)) return value.data;
    throw new Error('Unexpected clinic data response.');
  }
  async function load() {
    const paths = ['owners','pets','breeds','species','veterinarians','appointment-statuses','appointments','medical-records'];
    const values = await Promise.all(paths.map(path => api().get(path).then(rows)));
    const [owners,pets,breeds,species,vets,statuses,appointments,records] = values;
    const people = owners.map(o => ({
      id:o.owner_id, userId:o.user_id, name:[o.first_name,o.last_name].filter(Boolean).join(' '),
      email:o.email || '', phone:o.phone_number || '', address:o.address || '', pets:[]
    }));
    for (const p of pets) {
      const owner = people.find(o => o.id === p.owner_id);
      if (!owner || p.is_active === false) continue;
      const breed = breeds.find(b => b.breed_id === p.breed_id);
      const sp = species.find(s => s.species_id === breed?.species_id);
      owner.pets.push({id:p.pet_id,name:p.name,species:sp?.name || '',breed:breed?.name || '',
        dob:p.date_of_birth || '',sex:p.gender,weight:p.weight_kg,records:records.filter(r=>r.pet_id===p.pet_id)
          .map(r=>({id:r.record_id,appointmentId:r.appointment_id,type:'Medical record',kind:'Medical record',title:r.diagnosis || 'Visit record',date:r.visit_date,detail:r.treatment_plan || ''}))});
    }
    const visits = appointments.map(a => {
      const owner = people.find(o=>o.pets.some(p=>p.id===a.pet_id));
      const pet = owner?.pets.find(p=>p.id===a.pet_id);
      const vet = vets.find(v=>v.vet_id===a.vet_id);
      const date = new Date(a.appointment_date);
      return {id:a.appointment_id,petId:a.pet_id,pet:pet?.name || '',ownerId:owner?.id,owner:owner?.name || '',
        vetId:a.vet_id,doctor:[vet?.first_name,vet?.last_name].filter(Boolean).join(' '),
        date:date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),
        time:date.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}),
        service:a.reason || '',reason:a.reason || '',status:statuses.find(s=>s.appointment_status_id===a.appointment_status_id)?.name || '',
        history:date < new Date()};
    }).filter(a=>a.petId && a.ownerId);
    return {people,visits,breeds,species,vets,statuses};
  }
  function status(data, names) {
    const found = data.statuses.find(s=>names.includes(String(s.name).toLowerCase()));
    if (!found) throw new Error('The required appointment status is not configured.');
    return found.appointment_status_id;
  }
  async function book(data, {petId,vetId,date,reason,confirmed}) {
    if (!petId || !vetId || !date) throw new Error('Choose a pet, doctor and appointment time.');
    return api().create('appointments',{pet_id:petId,vet_id:vetId,appointment_date:date,reason,
      appointment_status_id:status(data,confirmed?['confirmed','scheduled']:['waiting','pending','requested'])});
  }
  async function breedId(name,speciesName) {
    const [breeds,species] = await Promise.all(['breeds','species'].map(p=>api().get(p).then(rows)));
    const sp = species.find(s=>s.name.toLowerCase()===String(speciesName).toLowerCase());
    const breed = breeds.find(b=>b.name.toLowerCase()===String(name).toLowerCase() && b.species_id===sp?.species_id);
    if (!breed) throw new Error('Choose a breed and species from the clinic database.');
    return breed.breed_id;
  }
  global.PawCareClinical = {load,book,breedId,rows};
})(window);
