'use strict';
(()=>{
 const $=id=>document.getElementById(id),id=document.body.dataset.manual,storage='ncp-rx-access-v1-'+id;
 const record=window.RX_MANUALS?.[id];let generation=0;
 const bytes=text=>Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-text.length%4)%4)),c=>c.charCodeAt(0));
 function clear(){generation++;$('manual-content').replaceChildren();$('manual-content').hidden=true;$('lock-manual').hidden=true;$('manual-code').value='';try{localStorage.removeItem(storage);}catch{}}
 async function unlock(code,remember=true){
  const current=++generation;
  if(!window.crypto?.subtle){$('manual-status').textContent='Secure reading is unavailable here. Open this manual from the HTTPS archive website.';return;}
  try{
   if(!record)throw Error('Unavailable edition');
   const key=await crypto.subtle.importKey('raw',bytes(code),{name:'AES-GCM'},false,['decrypt']);
   const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(record.iv),additionalData:new TextEncoder().encode(id)},key,bytes(record.data));
   if(current!==generation)return;
   $('manual-content').innerHTML=new TextDecoder().decode(result);$('manual-content').hidden=false;$('lock-manual').hidden=false;$('manual-code').value='';$('manual-status').textContent=id+' unlocked. This code authorizes this supplement only.';
   if(remember)try{localStorage.setItem(storage,code);}catch{}
  }catch{if(current!==generation)return;clear();$('manual-status').textContent='That code did not unlock '+id+'. Check the code with your DM and try again.';}
 }
 $('unlock-form').onsubmit=e=>{e.preventDefault();unlock($('manual-code').value.trim());};
 $('lock-manual').onclick=()=>{clear();$('manual-status').textContent=id+' is locked.';};
 try{const saved=localStorage.getItem(storage);if(saved)unlock(saved,false);}catch{}
})();
