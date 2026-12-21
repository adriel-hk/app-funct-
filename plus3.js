/* MMDJ FUNCT 2.3 : tenseurs, EDP, rappel de révision, transfert entre appareils, anglais étendu */
(g => {
const add=(id,level,title,body,q)=>M.courses.push({id,level,title,ex:'',body,quiz:[q]});
add('tenseurs','Master','Calcul tensoriel',[['Convention d’Einstein','Un indice répété en haut et en bas est sommé : $v=v^ie_i$.'],['Changement de base','Les composantes d’un vecteur sont contravariantes, celles d’une forme linéaire covariantes.'],['Métrique','$g_{ij}=e_i\\cdot e_j$ abaisse les indices : $v_i=g_{ij}v^j$.']],['En base orthonormée euclidienne, $v_i$ vaut :',['$v^i$','$-v^i$','$0$'],'$g_{ij}=\\delta_{ij}$.']);
add('edp','Master','Équations aux dérivées partielles',[['Exemples','Chaleur : $u_t=ku_{xx}$. Ondes : $u_{tt}=c^2u_{xx}$. Laplace : $u_{xx}+u_{yy}=0$.'],['Séparation des variables','Chaleur sur $[0;L]$ avec $u=0$ aux bords : $u_n=\\sin\\frac{n\\pi x}{L}\\,e^{-k(n\\pi/L)^2t}$, $n\\ge1$.'],['D’Alembert','Sur $\\mathbb R$, les solutions $C^2$ de l’équation des ondes sont $F(x-ct)+G(x+ct)$.']],['$u_{xx}+u_{yy}=0$ est l’équation de :',['Laplace','la chaleur','des ondes'],'Ses solutions sont dites harmoniques.']);
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id);
$('pLang').closest('label').insertAdjacentHTML('afterend','<label>Rappel de révision (application ouverte) <input type="time" id="pRem"></label><div class="row"><button id="pSend">Envoyer vers un autre appareil</button></div><p id="pMsg" class="hint">Sur l’autre appareil, utilisez « Importer ».</p>');
$('pRem').value=Store.d.set.rem||'';
$('pRem').onchange=async e=>{ Store.d.set.rem=e.target.value; Store.save(); if (e.target.value&&g.Notification&&Notification.permission==='default') await Notification.requestPermission(); };
let last='';
setInterval(async()=>{ const d=new Date(), h=d.toTimeString().slice(0,5), k=d.toDateString(); if (h!==Store.d.set.rem||last===k) return; last=k;
  const msg='C’est l’heure de réviser les mathématiques.';
  if (g.Notification&&Notification.permission==='granted') { const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration(); r?r.showNotification('MMDJ FUNCT',{body:msg}):new Notification('MMDJ FUNCT',{body:msg}); } else alert(msg); },20000);
$('pSend').onclick=async()=>{ const f=new File([Store.export()],'mmdj-funct-donnees.json',{type:'application/json'});
  if (navigator.canShare&&navigator.canShare({files:[f]})) { try { await navigator.share({files:[f]}); } catch(e) {} }
  else { const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; a.click(); $('pMsg').textContent='Fichier téléchargé : envoyez-le à l’autre appareil, puis « Importer ».'; } };
})(globalThis);
