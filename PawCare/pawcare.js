(()=>{
  const portalUrl='../Clients/index.html';
  const tabs={login:document.getElementById('loginTab'),register:document.getElementById('registerTab')};
  const panels={login:document.getElementById('loginPanel'),register:document.getElementById('registerPanel')};
  const demoAccounts=[
    {id:'OW-1048',email:'olivia.martin@email.com'},
    {id:'OW-1047',email:'ethan.brown@email.com'},
    {id:'OW-1046',email:'sophia.davis@email.com'},
    {id:'OW-1045',email:'noah.johnson@email.com'}
  ];
  const registeredAccounts=()=>{try{const value=JSON.parse(localStorage.getItem('pawcare-client-registered-accounts')||'[]');return Array.isArray(value)?value:[];}catch(_){return[];}};
  const passwordKey=id=>'pawcare-client-password-'+id;
  const showMessage=(id,message,success=false)=>{const node=document.getElementById(id);node.textContent=message;node.classList.toggle('success',success);node.hidden=false;};
  const encodeBytes=bytes=>{let binary='';bytes.forEach(byte=>binary+=String.fromCharCode(byte));return btoa(binary);};
  async function passwordRecord(password){if(!crypto.subtle)throw new Error('Secure password storage is unavailable. Open PawCare in a modern browser.');const salt=crypto.getRandomValues(new Uint8Array(16)),key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']),bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},key,256);return{salt:encodeBytes(salt),hash:encodeBytes(new Uint8Array(bits))};}
  async function verifyPassword(password,record){if(!crypto.subtle||!record)return false;const salt=Uint8Array.from(atob(record.salt),char=>char.charCodeAt(0)),key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']),bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},key,256);return encodeBytes(new Uint8Array(bits))===record.hash;}
  function activate(tab){for(const key of Object.keys(tabs)){const active=key===tab;tabs[key].classList.toggle('active',active);tabs[key].setAttribute('aria-selected',String(active));panels[key].hidden=!active;}document.getElementById('account').scrollIntoView({behavior:'smooth',block:'start'});}
  tabs.login.addEventListener('click',()=>activate('login'));
  tabs.register.addEventListener('click',()=>activate('register'));

  document.getElementById('loginPanel').addEventListener('submit',async event=>{
    event.preventDefault();const form=event.currentTarget,email=form.elements.email.value.trim().toLowerCase(),password=form.elements.password.value,accounts=registeredAccounts();
    let account=accounts.find(item=>item.email.toLowerCase()===email);
    if(!account){const demo=demoAccounts.find(item=>item.email===email||(localStorage.getItem('pawcare-client-email-'+item.id)||'').toLowerCase()===email);if(demo)account={...demo,email};}
    if(!account)return showMessage('loginMessage','We could not find an account with that email. Create a new account or check the address and try again.');
    try{const key=passwordKey(account.id),saved=localStorage.getItem(key);if(saved){if(!(await verifyPassword(password,JSON.parse(saved))))return showMessage('loginMessage','That email and password combination was not recognized.');}else localStorage.setItem(key,JSON.stringify(await passwordRecord(password)));const user={email,ownerId:account.id},storage=form.elements.remember.checked?localStorage:sessionStorage;storage.setItem('pawcare-role-session-client',JSON.stringify(user));window.location.href=portalUrl;}catch(error){showMessage('loginMessage',error.message||'Unable to sign in. Please try again.');}
  });

  document.getElementById('registerPanel').addEventListener('submit',async event=>{
    event.preventDefault();const form=event.currentTarget,data=new FormData(form),email=data.get('email').trim().toLowerCase(),accounts=registeredAccounts(),taken=demoAccounts.some(item=>item.email===email||(localStorage.getItem('pawcare-client-email-'+item.id)||'').toLowerCase()===email)||accounts.some(item=>item.email.toLowerCase()===email);
    if(taken)return showMessage('registerMessage','An account already uses that email. Sign in or use a different address.');
    if(data.get('password')!==data.get('confirmPassword'))return showMessage('registerMessage','The passwords do not match. Please try again.');
    try{const id='OW-'+Date.now(),name=data.get('name').trim(),petName=data.get('petName').trim(),account={id,name,dob:data.get('dob'),email,phone:data.get('phone').trim(),address:data.get('address').trim(),pets:[{id:'PET-'+Date.now(),ownerId:id,owner:name,name:petName,species:data.get('species'),breed:data.get('breed').trim()||'Not specified',dob:data.get('petDob')||'',sex:'Unknown',photo:'',records:[]}]},storedPassword=await passwordRecord(data.get('password'));localStorage.setItem('pawcare-client-registered-accounts',JSON.stringify([...accounts,account]));localStorage.setItem('pawcare-client-profile-'+id,JSON.stringify({...account}));localStorage.setItem('pawcare-client-pets-'+id,JSON.stringify(account.pets));localStorage.setItem(passwordKey(id),JSON.stringify(storedPassword));localStorage.setItem('pawcare-role-session-client',JSON.stringify({email,ownerId:id}));window.location.href=portalUrl;}catch(error){showMessage('registerMessage',error.message||'Unable to create the account. Please try again.');}
  });
  if(location.hash==='#register')activate('register');
})();
