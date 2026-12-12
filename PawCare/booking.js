(()=>{
  const form=document.getElementById('publicBookingForm');
  const speciesSelect=document.getElementById('bookingSpecies');
  const breedSelect=document.getElementById('bookingBreed');
  const customWrap=document.getElementById('customBreedWrap');
  const customInput=document.getElementById('customBreed');
  const dateInput=form.elements.date;
  const breeds={
    Dog:['Mixed breed','Labrador Retriever','Golden Retriever','German Shepherd','Poodle','French Bulldog','Bulldog','Beagle','Rottweiler','Dachshund','Yorkshire Terrier','Boxer','Siberian Husky','Corgi','Shih Tzu','Chihuahua','Pomeranian','Australian Shepherd','Border Collie','Other'],
    Cat:['Domestic Shorthair','Domestic Longhair','American Shorthair','Siamese','Maine Coon','Ragdoll','Persian','Bengal','British Shorthair','Russian Blue','Sphynx','Scottish Fold','Abyssinian','Birman','Other'],
    Rabbit:['Holland Lop','Mini Lop','Netherland Dwarf','Lionhead','Rex','Dutch','Flemish Giant','English Angora','Other'],
    Bird:['Parakeet / Budgie','Cockatiel','Lovebird','African Grey','Canary','Finch','Conure','Macaw','Cockatoo','Other'],
    Reptile:['Bearded Dragon','Leopard Gecko','Crested Gecko','Ball Python','Corn Snake','Red-Eared Slider','Russian Tortoise','Blue-Tongued Skink','Other'],
    Other:['Other']
  };
  const today=new Date();
  dateInput.min=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  function updateBreedChoices(){const choices=breeds[speciesSelect.value]||[];breedSelect.innerHTML=`<option value="">${choices.length?'Choose a breed':'Choose a species first'}</option>`+choices.map(breed=>`<option value="${breed}">${breed==='Other'?'Other / not listed':breed}</option>`).join('');breedSelect.disabled=!choices.length;customWrap.hidden=true;customInput.disabled=true;customInput.required=false;customInput.value='';}
  speciesSelect.addEventListener('change',updateBreedChoices);
  breedSelect.addEventListener('change',()=>{const custom=breedSelect.value==='Other';customWrap.hidden=!custom;customInput.disabled=!custom;customInput.required=custom;if(custom)customInput.focus();});
  dateInput.addEventListener('change',()=>{if(!dateInput.value)return;const selected=new Date(dateInput.value+'T12:00:00');if(selected.getDay()===0){dateInput.setCustomValidity('The clinic is closed on Sundays. Choose Monday through Saturday.');dateInput.reportValidity();}else dateInput.setCustomValidity('');});
  const msg=document.getElementById('bookingMessage');
  function showError(message){msg.textContent=message;msg.classList.remove('success');msg.hidden=false;}
  form.addEventListener('submit',event=>{
    event.preventDefault();const data=new FormData(form),date=data.get('date'),visitDay=new Date(date+'T12:00:00'),now=new Date();now.setHours(0,0,0,0);
    if(visitDay.getDay()===0){dateInput.setCustomValidity('The clinic is closed on Sundays. Choose Monday through Saturday.');dateInput.reportValidity();return showError('PawCare is closed on Sunday. Please choose a day from Monday to Saturday.');}
    dateInput.setCustomValidity('');if(Number.isNaN(visitDay.getTime())||visitDay<now)return showError('Choose today or a future day for the visit.');
    const email=data.get('email').trim().toLowerCase();let clients=[];try{clients=JSON.parse(localStorage.getItem('pawcare-client-registered-accounts')||'[]');if(!Array.isArray(clients))clients=[];}catch(_){}
    const client=clients.find(item=>(item.email||'').toLowerCase()===email),timestamp=Date.now(),ownerId=client?.id||`WEB-OWNER-${timestamp}`,appointmentId=`WEB-APT-${timestamp}`,petId=`WEB-PET-${timestamp}`,breed=breedSelect.value==='Other'?customInput.value.trim():breedSelect.value;
    const ownerName=data.get('ownerName').trim(),petName=data.get('petName').trim();
    const request={id:appointmentId,owner:{id:ownerId,name:ownerName,email,phone:data.get('phone').trim(),dob:client?.dob||'',address:client?.address||''},pet:{id:petId,name:petName,species:data.get('species'),breed,weight:Number(data.get('weight')),weightUnit:data.get('weightUnit'),dob:'',sex:'Not specified'},appointment:{id:appointmentId,ownerId,petId,owner:ownerName,pet:petName,service:data.get('reason'),reason:data.get('reason'),date,time:'To be confirmed',doctor:'To be assigned',status:'Waiting',history:false,source:'PawCare website'}};
    try{const previous=JSON.parse(localStorage.getItem('pawcare-public-appointment-requests')||'[]'),requests=Array.isArray(previous)?previous:[];requests.push(request);localStorage.setItem('pawcare-public-appointment-requests',JSON.stringify(requests));window.location.href=`../Front%20Desk/index.html?bookingId=${encodeURIComponent(appointmentId)}`;}catch(_){showError('We could not save the request in this browser. Please try again.');}
  });
})();
