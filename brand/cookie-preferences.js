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
// Preferences float independently so browsing and the site's modal dialogs still work.
let cookieOpener=null;
function closeCookiePanel(){
 const panel=$('#cookie-preferences');
 if(!panel)return;
 const restore=panel.contains(document.activeElement);
 panel.remove();
 if(restore&&cookieOpener?.isConnected)cookieOpener.focus({preventScroll:true});
 cookieOpener=null;
}
function openCookiePanel(inner){
 let panel=$('#cookie-preferences');
 const checked=panel?.querySelector('#analytics-choice')?.checked;
 if(!panel){
  panel=document.createElement('section');
  panel.id='cookie-preferences';
  panel.className='modal-shell';
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','false');
  panel.setAttribute('aria-labelledby','cookie-heading');
  panel.tabIndex=-1;
  document.body.append(panel);
 }
 panel.dataset.page=activePage;
 panel.lang=document.documentElement.lang;
 panel.innerHTML=inner;
 if(checked!==undefined)$('#analytics-choice',panel).checked=checked;
}
function showCookies(){
 const t=data(),c=t.cookie,saved=readCookieChoice()||{};
 const label=lang==='zh'?`《${t.footer.cookies}》`:t.footer.cookies;
 const policy=link('policy/cookies',escape(label),'text-link cookie-policy-link','aria-haspopup="dialog"');
 const intro=c.intro.includes('{policy}')?c.intro.replace('{policy}',policy):c.intro+' '+policy;
 const current=$('#cookie-preferences .cookie-toggle');
 const expanded=current?current.getAttribute('aria-expanded')==='true':!window.matchMedia('(max-width:680px)').matches;
 openCookiePanel(`
  <div class="dialog-title">
   <h2 id="cookie-heading"><button class="cookie-toggle" type="button" aria-expanded="${expanded}" aria-controls="cookie-details">${c.title}</button></h2>
   <label><input id="analytics-choice" type="checkbox" aria-describedby="analytics-info" ${saved.analytics?'checked':''}>${c.analytics}</label>
   ${closeButton()}
  </div>
  <p>${intro}</p>
  <div id="cookie-details" ${expanded?'':'hidden'}>
   <div class="cookie-option"><div><strong>${c.essential}</strong><p>${c.essentialText}</p></div><small>${c.always}</small></div>
   <p id="analytics-info"><strong>${c.analytics}</strong> ${c.analyticsText}</p>
   <p>${c.note}</p>
  </div>
  <div class="modal-actions cookie-actions">
   <button class="button" type="button" data-action="cookie-reject">${c.reject}</button>
   <button class="button" type="button" data-action="cookie-save">${c.save}</button>
  </div>`);
 $('#cookie-preferences .close-button').onclick=event=>{
  event.stopPropagation();
  closeCookiePanel();
 };
 const toggle=$('#cookie-preferences .cookie-toggle');
 toggle.onclick=()=>{
  const details=$('#cookie-details');
  details.hidden=!details.hidden;
  toggle.setAttribute('aria-expanded',String(!details.hidden));
 };
}
function maybePromptCookies(){
 const panel=$('#cookie-preferences');
 if((activePage.startsWith('policy/')||activePage==='law-enforcement')&&panel?.dataset.page!==activePage){
  closeCookiePanel();
  return;
 }
 if(panel){
  panel.dataset.page=activePage;
  if(panel.lang!==document.documentElement.lang)showCookies();
  return;
 }
 if(!cookiePromptShown&&!readCookieChoice()&&!$('#dialog-root').firstElementChild){
  cookiePromptShown=true;
  showCookies();
 }
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.defaultPrevented&&!$('#dialog-root').firstElementChild&&!document.body.classList.contains('mobile-menu-open')){
  closeCookiePanel();
 }
});
