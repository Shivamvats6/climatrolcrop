/* Cloud CMS data transport. The server, not browser state, determines authorization. */
let backendUser=null,backendRevision=0,backendSnapshot=null,backendLoading=true,backendError='',backendSaving=false,backendMembers=[];
const backendKeys=['products','blogs','categories','media','seo','settings','gallery','careers'];
const cloneRecord=x=>JSON.parse(JSON.stringify(x));
async function backendRequest(path,options={}){
 const headers={Accept:'application/json',...(options.headers||{})};
 if(!['GET','HEAD'].includes((options.method||'GET').toUpperCase())){
   const csrfResponse=await fetch('/api/csrf',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});
   if(!csrfResponse.ok) throw new Error('Unable to establish a secure session.');
   headers['X-CSRF-TOKEN']=(await csrfResponse.json()).token;
 }
 let body=options.body;
 if(body&&!(body instanceof Blob)&&!(body instanceof FormData)&&typeof body!=='string'){headers['Content-Type']='application/json';body=JSON.stringify(body)}
 const r=await fetch(path,{...options,body,headers,credentials:'same-origin',cache:'no-store'});
 let d;try{d=await r.json()}catch{throw new Error('The server returned an unexpected response.')}
 if(!r.ok)throw Object.assign(new Error(d.error||d.message||'The operation failed.'),{status:r.status});return d;
}
function backendApplyPublic(d){
 if(!d)return;cmsProducts=d.products||[];cmsBlogs=d.blogs||[];cmsCategories=d.categories||[];cmsMedia=d.media||[];cmsSeo=d.seo||{};cmsGallery=d.gallery||[];cmsCareers=d.careers||[];cmsSyncPublished();
}
function backendApplyAdmin(d){
 backendUser=d.user;backendRevision=d.revision;backendSnapshot=cloneRecord(d.data);backendMembers=d.data.members||[];
 cmsRole=d.user.role;cmsProducts=d.data.products||[];cmsBlogs=d.data.blogs||[];cmsCategories=d.data.categories||[];cmsMedia=d.data.media||[];cmsSeo=d.data.seo||{};cmsSettings=d.data.settings||{workspaceName:'Climatrol Studio',siteContact:'',timezone:'Asia/Kolkata'};cmsActivity=d.data.activity||[];leads=d.data.leads||[];cmsGallery=d.data.gallery||[];cmsCareers=d.data.careers||[];cmsApplications=d.data.applications||[];cmsSyncPublished();
}
async function backendLoad(){
 backendLoading=true;backendError='';
 try{backendApplyPublic(await backendRequest('/api/catalog'))}catch(e){backendError=e.message}
 try{backendApplyAdmin(await backendRequest('/api/admin/state'));backendError=''}catch(e){backendUser=null;backendSnapshot=null;leads=[];if(e.status!==403&&e.status!==401)backendError=e.message}
 backendLoading=false;render(false);
}
function backendBusy(on){backendSaving=on;document.documentElement.classList.toggle('cms-saving',on);const el=document.querySelector('.cms-workspace-notice');if(el){el.classList.toggle('saving',on);let s=el.querySelector('[data-db-status]');if(s)s.textContent=on?'Saving to database…':'Database connected'}}
async function backendRefresh(silent=false){
 try{backendApplyAdmin(await backendRequest('/api/admin/state'));backendError='';render(false);if(!silent)toast('Workspace refreshed from database.')}catch(e){if(e.status===403||e.status===401){backendUser=null;backendSnapshot=null;leads=[];render(false)}if(!silent)toast(e.message)}
}
async function backendSave(message){
 if(!backendUser||!backendSnapshot||backendSaving)return;
 const current={products:cmsProducts,blogs:cmsBlogs,categories:cmsCategories,media:cmsMedia,seo:cmsSeo,settings:cmsSettings,gallery:cmsGallery,careers:cmsCareers};
 const allowed={admin:backendKeys,editor:['products','blogs','categories','media','gallery','careers'],seo:['seo'],sales:[]}[backendUser.role]||[];
 const patch=Object.fromEntries(allowed.filter(k=>JSON.stringify(current[k])!==JSON.stringify(backendSnapshot[k])).map(k=>[k,current[k]]));
 if(!Object.keys(patch).length){render(false);return}
 backendBusy(true);
 try{backendApplyAdmin(await backendRequest('/api/admin/state',{method:'PATCH',body:{revision:backendRevision,patch}}));render(false);toast(message)}
 catch(e){const snap=backendSnapshot;backendApplyAdmin({user:backendUser,revision:backendRevision,data:snap});render(false);toast('Not saved: '+e.message);if(e.status===409)await backendRefresh(true)}
 finally{backendBusy(false)}
}
async function backendLeadSave(id,fields){
 const l=leads.find(x=>x.id===id);if(!l||backendSaving)return;backendBusy(true);
 try{backendApplyAdmin(await backendRequest('/api/admin/leads/'+encodeURIComponent(id),{method:'PATCH',body:{status:fields.status||l.status,notes:fields.notes??l.notes??'',revision:l.revision}}));render(false);toast('Enquiry saved to database.')}
 catch(e){toast('Not saved: '+e.message);if(e.status===409)await backendRefresh(true);else render(false)}
 finally{backendBusy(false)}
}
async function backendUpload(file){
 if(backendSaving)return;backendBusy(true);
 try{const image=await backendRequest('/api/admin/media',{method:'POST',headers:{'Content-Type':file.type,'X-File-Name':encodeURIComponent(file.name)},body:file});cmsMedia=[...cmsMedia,image];backendBusy(false);await backendSave('Image added to media library.')}
 catch(e){toast('Upload failed: '+e.message)}finally{backendBusy(false)}
}
async function backendMemberSave(email,role){
 if(backendSaving)return;backendBusy(true);
 try{backendApplyAdmin(await backendRequest('/api/admin/members',{method:'POST',body:{email,role}}));render(false);toast(role==='remove'?'Team role removed.':'Team role saved. Create a login with the team account command if needed.')}
 catch(e){toast('Not saved: '+e.message)}finally{backendBusy(false)}
}
async function backendSubmitQuote(f,d){
 const btn=f.querySelector('[type="submit"]');if(btn?.disabled)return;const old=btn?.innerHTML;if(btn){btn.disabled=true;btn.textContent='Saving enquiry…'}
 try{const saved=await backendRequest('/api/enquiries',{method:'POST',body:d});
 if(f.id==='quote-inline-form'){f.reset();const el=document.getElementById('quote-inline-status');el.innerHTML=I('check')+' <span>Enquiry saved securely to the preview database. Reference: '+escapeHTML(saved.id.slice(0,8).toUpperCase())+'.</span>';el.classList.add('quote-saved')}
 else{closeModal();toast('Enquiry saved securely to the preview database.')}
 if(backendUser&&['admin','sales'].includes(backendUser.role)){try{backendApplyAdmin(await backendRequest('/api/admin/state'))}catch{}}
 }catch(e){toast('Enquiry not saved: '+e.message);const el=document.getElementById('quote-inline-status');if(f.id==='quote-inline-form'&&el){el.classList.remove('quote-saved');el.textContent=e.message}}
 finally{if(btn){btn.disabled=false;btn.innerHTML=old}}
}

async function backendLogin(email,password){
 await backendRequest('/api/login',{method:'POST',body:{email,password}});
 await backendLoad();
 if(!backendUser)throw new Error('Your account is not authorized for the administration workspace.');
}
async function backendLogout(){
 try{await backendRequest('/api/logout',{method:'POST'});backendUser=null;backendSnapshot=null;backendMembers=[];leads=[];cmsApplications=[];await backendLoad();location.hash='#/admin/login';render(false)}
 catch(e){toast(e.message)}
}
