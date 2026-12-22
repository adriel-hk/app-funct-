/* MMDJ FUNCT 2.4 : équations, application Android, paramètres */
(() => {
/* collez ici l'adresse de votre Worker, par exemple 'https://mmdj-ai.xxx.workers.dev' */
const SERVEUR='';
const $=id=>document.getElementById(id), say=t=>UI.toast(t);
/* équation a = b -> étude de a - b */
const form=$('fStudy'), run=form.onsubmit;
form.onsubmit=e=>{ const m=$('expr').value.match(/^([^=<>]+)=([^=]+)$/);
  if (m&&!/^\s*(y|[fgh]\s*\(\s*x\s*\))\s*$/.test(m[1])) { $('expr').value=m[2].trim()==='0'?m[1].trim():m[1].trim()+' - ('+m[2].trim()+')'; say('Équation : ses solutions sont les zéros de f.'); }
  return run.call(form,e); };

/* « A x B » saisi dans la première case -> produit */
const go=$('mGo').onclick;
$('mGo').onclick=e=>{ const rows=$('mA').value.trim().split('\n');
  if (rows.some(r=>/[x×*]/.test(r))) { const p=rows.map(r=>r.trim().split(/\s*[x×*]\s*|\t|\s{2,}/));
    if (p.every(c=>c.length===2&&c[0]&&c[1])) { $('mA').value=p.map(c=>c[0]).join('\n'); $('mB').value=p.map(c=>c[1]).join('\n'); $('mOp').value=[...$('mOp').options].find(o=>o.value.startsWith('mu')).value; } }
  return go.call($('mGo'),e); };
document.head.insertAdjacentHTML('beforeend','<style>#aiModel:empty{display:none}</style>');

/* IA via le serveur : aucune clé dans l'application */
if (SERVEUR) { M.ai.ask=async(key,model,niveau,question)=>{ const r=await fetch(SERVEUR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({niveau,question})});
    const d=await r.json().catch(()=>({})); if (!r.ok||!d.texte) throw new Error(d.erreur||'Serveur injoignable.'); return d.texte; };
  localStorage.setItem('mmdj-funct-ai',JSON.stringify({key:'serveur',model:'serveur'})); $('aiKey').closest('details').hidden=true; }

/* paramètres classés */
const head=(id,t)=>$(id).closest('label').insertAdjacentHTML('beforebegin','<h3>'+t+'</h3>');
head('pName','Profil'); head('pTheme','Apparence'); head('pPrec','Calcul'); head('pRem','Rappel de révision');
$('pRem').closest('label').firstChild.nodeValue='Heure du rappel quotidien ';
$('settings').querySelector('.card').insertAdjacentHTML('beforeend','<div class="row"><button id="pTest">Tester la notification</button><button id="pHist">Effacer l’historique</button><button id="pNoColor">Couleur d’origine</button></div><p class="hint">MMDJ FUNCT 3.1</p>');
$('pHist').onclick=()=>{ Store.d.hist=[]; Store.save(); say('Historique effacé.'); };
$('pNoColor').onclick=()=>{ delete Store.d.set.color; Store.save(); Settings.apply(); };

const N=window.AndroidMMDJ, L=window.Capacitor?.Plugins?.LocalNotifications;
if (!N) { $('pTest').hidden=true; return; }
window.print=()=>N.print();
navigator.share=async d=>N.share([d.title,d.text,d.url].filter(Boolean).join('\n'));
navigator.canShare=()=>false;
const click=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function() { if (!this.download||!this.href.startsWith('blob:')) return click.call(this);
  const name=this.download; fetch(this.href).then(r=>r.blob()).then(b=>{ const f=new FileReader(); f.onload=()=>N.file(name,b.type||'application/octet-stream',f.result.split(',')[1]); f.readAsDataURL(b); }).catch(()=>say('Export impossible.')); };

/* rappels : fonctionnent application fermée */
const note=(id,schedule)=>({id,title:'MMDJ FUNCT',body:'C’est l’heure de réviser les mathématiques.',schedule});
async function allowed() { const p=await L.requestPermissions(); if (p.display!=='granted') say('Notifications refusées : activez-les dans les réglages Android.'); return p.display==='granted'; }
const old=$('pRem'), rem=old.cloneNode(); old.replaceWith(rem); rem.value=Store.d.set.nrem||''; Store.d.set.rem='';
rem.onchange=async()=>{ try { await L.cancel({notifications:[{id:1}]}); if (rem.value) { if (!await allowed()) return; const [hour,minute]=rem.value.split(':').map(Number); await L.schedule({notifications:[note(1,{on:{hour,minute},allowWhileIdle:true})]}); }
  Store.d.set.nrem=rem.value; Store.save(); say(rem.value?'Rappel programmé à '+rem.value+'.':'Rappel supprimé.'); } catch(e) { say('Rappel impossible : '+e.message); } };
$('pTest').onclick=async()=>{ try { if (await allowed()) { await L.schedule({notifications:[note(2,{at:new Date(Date.now()+5000),allowWhileIdle:true})]}); say('Notification dans quelques secondes.'); } } catch(e) { say('Test impossible : '+e.message); } };
})();
