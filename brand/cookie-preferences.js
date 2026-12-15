const cookieChoiceKey="tilike-preview-cookies";
let cookiePromptShown=false;
function cookieChoiceExpiry(timestamp){
 const date=new Date(timestamp),day=date.getUTCDate();
 date.setUTCDate(1);
 date.setUTCMonth(date.getUTCMonth()+6);
 const lastDay=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
 date.setUTCDate(Math.min(day,lastDay));
 return date.getTime();
}
function readCookieChoice(now=Date.now()){
 try{
  const choice=JSON.parse(storage.get(cookieChoiceKey)||'null');
  if(typeof choice?.analytics!=='boolean'||typeof choice.updatedAt!=='string')return null;
  const timestamp=Date.parse(choice.updatedAt);
  if(!Number.isFinite(timestamp)||timestamp>now||now>=cookieChoiceExpiry(timestamp)){
   return null;
  }
  return choice;
 }catch{return null;}
}
function maybePromptCookies(){
 if(activePage.startsWith('policy/')||activePage==='law-enforcement')return;
 if(!cookiePromptShown&&!readCookieChoice()&&!$('#dialog-root').firstElementChild){
  cookiePromptShown=true;
  showCookies();
 }
}
function openCookiePolicy(){
 const dialog=document.createElement('dialog');
 dialog.className='modal-shell cookie-reader';
 dialog.setAttribute('aria-labelledby','cookie-reader-title');
 dialog.innerHTML=`<div class="dialog-title"><h2 id="cookie-reader-title">${escape(data().footer.cookies)}</h2>${closeButton()}</div>${COOKIE_REVIEW_DOCUMENT}`;
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-action="close-dialog"]')){
   event.stopPropagation();
   dialog.close();
  }else if(event.target.closest('a[href="#/policy/privacy"]')){
   closeDialog();
  }
 });
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 $('#dialog-root').append(dialog);
 dialog.showModal();
}
function showCookies(){
 const t=data(),c=t.cookie,saved=readCookieChoice()||{};
 const label=lang==='zh'?`《${t.footer.cookies}》`:t.footer.cookies;
 const policy=link('policy/cookies',escape(label),'text-link cookie-policy-link','aria-haspopup="dialog"');
 const intro=c.intro.includes('{policy}')?c.intro.replace('{policy}',policy):c.intro+' '+policy;
 openDialog(`<div class="dialog-title"><h2 id="dialog-heading">${c.title}</h2>${closeButton()}</div><p>${intro}</p><div class="cookie-option"><div><strong>${c.essential}</strong><p>${c.essentialText}</p></div><small>${c.always}</small></div><label class="cookie-option"><div><strong>${c.analytics}</strong><p>${c.analyticsText}</p></div><input id="analytics-choice" type="checkbox" ${saved.analytics?'checked':''}></label><p class="modal-note">${c.note}</p><div class="modal-actions cookie-actions"><button class="button" type="button" data-action="cookie-reject">${c.reject}</button><button class="button" type="button" data-action="cookie-save">${c.save}</button></div>`);}
