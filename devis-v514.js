(() => {
 'use strict';
 const el=id=>document.getElementById(id), form=el('quoteForm'), send=form.querySelector('[type=submit]');
 const input=form.elements.pieces_jointes, title=send.textContent, help=el('repli'), status=el('progression');
 const max=10*1024*1024, wa='https://wa.me/33631383166', mail='mailto:voltasolutions71@mail.fr';
 let busy=false, requestId, sent=false, revision=0;
 function track(event,params={}){
  try{if(localStorage.getItem('voltaGoogleConsentV2')==='granted'&&typeof window.gtag==='function')
   window.gtag('event',event,params)}catch{}
 }
 function focus(box){
  box.hidden=false;box.focus({preventScroll:true});box.scrollIntoView({block:'center'});
 }
 function summary(){
  const data=new FormData(form);
  if(!data.has('projet'))form.querySelectorAll('input[name=projet]:checked').forEach(x=>data.append('projet',x.value));
  return ['Bonjour, je souhaite un devis pour mon projet.',...[
   ['Projet',data.getAll('projet').join(', ')],['Nom',data.get('nom')],['Téléphone',data.get('telephone')],
   ['E-mail',data.get('email')],['Commune',data.get('ville')],['Message',data.get('message')]
  ].filter(([,v])=>v.trim()).map(([k,v])=>k+' : '+v.trim())].join('\n');
 }
 function fail(message){
  el('motif').textContent=message;
  el('resume').value=summary();
  el('copie').open=false;
  el('aideRepli').textContent='Vérifiez le message prérempli, ajoutez les fichiers dans l’application choisie et appuyez sur Envoyer.';
  focus(help);
 }
 function direct(phone){
  const body=summary(),base=phone?wa+'?text=':mail+'?subject=Demande%20de%20devis&body=';
  const link=base+encodeURIComponent(body);
  if(link.length>1900){
   el('copie').open=true;el('resume').value=body;
   el('aideRepli').textContent='Message long. Copiez le texte ci-dessous et collez-le dans votre application. Ajoutez vos fichiers avant de valider.';
   if(!window.confirm('Votre message est trop long pour être prérempli. Annulez pour le copier ou continuez pour ouvrir une conversation vide.'))return;
  }
  track(phone?'click_whatsapp':'click_email',{event_category:'secours_devis'});
  const target=link.length>1900?(phone?wa:mail):link;
  if(phone)window.open(target,'_blank','noopener,noreferrer');
  else window.location.href=target;
 }
 el('versWa').onclick=()=>direct(true);
 el('versMail').onclick=()=>direct(false);
 el('copier').onclick=async()=>{
  const text=el('resume');text.value=summary();text.select();
  try{await navigator.clipboard.writeText(text.value);el('copier').textContent='Texte copié'}
  catch{el('copier').textContent='Sélectionnez le texte et utilisez Copier'}
 };
 el('autre').onclick=()=>{sent=false;requestId=null;el('recu').hidden=true;form.hidden=false;send.disabled=false;form.scrollIntoView()};
 function edited(){revision++;requestId=null;help.hidden=true;el('copier').textContent='Copier le texte'}
 form.addEventListener('input',edited);
 input.addEventListener('change',()=>{
  edited();
  const files=Array.from(input.files);
  el('selection').textContent=files.length?files.length+' fichier(s) · '+(files.reduce((n,f)=>n+f.size,0)/1048576).toFixed(1).replace('.',',')+' Mo avant optimisation':'';
 });
 async function optimize(file,i){
  if(!/\.jpe?g$/i.test(file.name)||file.size<800000||!window.createImageBitmap)return file;
  let img,canvas;
  try{
   img=await createImageBitmap(file,{imageOrientation:'from-image'});
   const ratio=Math.min(1,2400/Math.max(img.width,img.height));
   canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.86));
   if(blob&&blob.type==='image/jpeg'&&blob.size<file.size)return new File([blob],'photo-'+(i+1)+'.jpg',{type:blob.type});
  }catch{}finally{img?.close();if(canvas)canvas.width=canvas.height=0}
  return file;
 }
 async function available(){
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),6000);
  try{
   const r=await fetch('/api/devis/etat',{cache:'no-store',signal:controller.signal,redirect:'error'});
   return r.ok&&(await r.json()).version==='5.14';
  }catch{return false}finally{clearTimeout(timer)}
 }
 function validReceipt(result){
  return result?.saved===true && typeof result.reference==='string' && /^VS-[0-9A-F]{14}$/.test(result.reference);
 }
 function success(result){
  if(sent)return;
  sent=true;form.reset();form.hidden=true;el('selection').textContent='';el('resume').value='';
  el('reference').textContent=result.reference;focus(el('recu'));
  track('generate_lead',{method:'quote_form'});
 }
 async function recover(id){
  // La réponse au dépôt a pu se perdre. Vérifier le numéro sans retransmettre le dossier.
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
  try{
   const r=await fetch('/api/devis/confirmation',{method:'POST',
    headers:{'X-Volta':'5.14','X-Demande':id},signal:controller.signal,cache:'no-store',redirect:'error'});
   if(!r.ok)return false;
   const result=await r.json();
   if(!validReceipt(result))return false;
   success(result);return true;
  }catch{return false}finally{clearTimeout(timer)}
 }
 let online=null,checking;
 function probe(){
  if(!checking)checking=available().then(ok=>{
   online=ok;el('modeDirect').hidden=ok;
   if(!busy)send.textContent=ok?title:'Choisir comment envoyer ma demande';
   return ok;
  }).finally(()=>{checking=null});
  return checking;
 }
 form.addEventListener('focusin',()=>{if(online===null)probe()},{once:true});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(busy||sent||!form.reportValidity())return;
  const data=new FormData(form),files=Array.from(input.files);
  data.set('telephone',data.get('telephone').replace(/[\u202f\u00a0]/g,' '));
  if(!data.get('nom').trim())return fail('Indiquez votre nom.');
  if(!/^\+?[0-9(). \-]+$/.test(data.get('telephone').trim())||!/^\d{7,15}$/.test(data.get('telephone').replace(/\D/g,'')))return fail('Vérifiez votre numéro de téléphone.');
  if(!data.get('projet')&&!data.get('message').trim())return fail('Sélectionnez votre projet ou décrivez votre besoin.');
  if(online!==false && (files.length>8||files.some(f=>!f.size||!(/\.(pdf|jpg|jpeg|png|webp)$/i.test(f.name)))))return fail('Choisissez jusqu’à 8 fichiers non vides au format JPG, PNG, WebP ou PDF.');
  if(online!==false && files.some(f=>f.size>25*1024*1024))return fail('Un fichier est trop volumineux. Réduisez-le avant de le joindre.');
  busy=true;send.disabled=true;help.hidden=true;status.hidden=false;send.textContent='Envoi en cours…';
  form.setAttribute('aria-busy','true');
  const current=revision;
  const fields=[...form.querySelectorAll('input,textarea:not([readonly])')];
  fields.forEach(x=>x.readOnly=true);
  const toggles=fields.filter(x=>['checkbox','file'].includes(x.type));toggles.forEach(x=>x.disabled=true);
  let timeout,attempted=false;
  try{
   status.textContent='Vérification du service…';
   if(online===false || (online===null && !await probe())){
    fail('Envoi direct par e-mail ou WhatsApp');
    el('aideRepli').textContent='Rien n’a encore été envoyé. Choisissez une application, ajoutez vos fichiers et validez l’envoi.';
    return;
   }
   data.delete('pieces_jointes');
   let bytes=0;
   for(const [i,f] of files.entries()){
    status.textContent='Préparation du fichier '+(i+1)+' sur '+files.length+'…';
    let guard;
    const file=await Promise.race([optimize(f,i),new Promise(resolve=>{guard=setTimeout(()=>resolve(f),5000)})]);
    clearTimeout(guard);
    bytes+=file.size;
    if(bytes>max)return fail('Le total dépasse encore 10 Mo. Retirez un fichier ou envoyez les photos séparément.');
    data.append('pieces_jointes',file);
   }
   if(revision!==current)return fail('Votre saisie a changé. Vérifiez votre demande.');
   if(!requestId)requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   data.set('id',requestId);
   const controller=new AbortController();
   timeout=setTimeout(()=>controller.abort(),45000);
   status.textContent='Enregistrement de votre demande… Gardez cette page ouverte.';
   attempted=true;
   const response=await fetch('/api/devis',{method:'POST',headers:{'X-Volta':'5.14'},body:data,signal:controller.signal,cache:'no-store',redirect:'error'});
   const result=await response.json();
   if(response.ok&&validReceipt(result))return success(result);
   if(response.status>=500 || response.ok || response.status===409){
    status.textContent='Vérification de la confirmation…';
    if(await recover(requestId))return;
   }
   fail(typeof result?.message==='string'?result.message:'Enregistrement non confirmé. Veuillez réessayer.');
  }catch{
   if(attempted && !sent){
    status.textContent='Vérification de la confirmation…';
    if(await recover(requestId))return;
   }
   online=null;if(!sent)fail('Je ne peux pas confirmer l’enregistrement. Réessayez ici ou contactez-moi directement.');
  }finally{
   clearTimeout(timeout);busy=false;form.removeAttribute('aria-busy');status.hidden=true;
   fields.forEach(x=>x.readOnly=false);toggles.forEach(x=>x.disabled=false);
   send.disabled=sent;send.textContent=online===false?'Choisir comment envoyer ma demande':title;
  }
 });
 el('retester').onclick=async()=>{
  if(busy)return;
  el('retester').disabled=true;
  const ok=await probe();
  el('retester').disabled=false;
  el('etatService').textContent=ok?'':'Le service reste indisponible. ';
  if(ok)help.hidden=true;
 };
 el('demarrage').hidden=true;send.disabled=false;
 if(location.hash==='#devis')probe();
})();
