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

/* 2.7 : tableau de bord, défi du jour, badges, arithmétique, finances, formulaire */
(g => {
const gcd=(a,b)=>b?gcd(b,a%b):a;
function arith(a,b) { const x=BigInt(a), y=BigInt(b); if (x<1n||y<1n) throw new Error('Entiers positifs uniquement.'); const p=gcd(x,y); return {pgcd:p, ppcm:x/p*y}; }
function factors(n) { if (!Number.isSafeInteger(n)||n<2||n>1e12) throw new Error('Entrez un entier entre 2 et 10¹².'); const f=[]; for (let d=2;d*d<=n;d+=d>2?2:1) while (n%d===0) { f.push(d); n/=d; } if (n>1) f.push(n); return f; }
function finance(C,taux,ans) { if (!(C>0&&taux>=0&&ans>0)) throw new Error('Valeurs positives requises.'); const t=taux/100, m=t/12, n=Math.round(ans*12); if (n<1) throw new Error('Durée trop courte.');
  return { simple:C*(1+t*ans), compose:C*(1+t)**ans, mensualite:m?C*m/(1-(1+m)**-n):C/n, n }; }
g.Extra={arith,factors,finance};
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id), add=(id,h)=>$(id).insertAdjacentHTML('beforeend',h), r2=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:2});
add('home','<div class="card" id="dash"></div>');
function dash() { const d=Store.d, day=new Date().toDateString(); let s={}; try { s=JSON.parse(localStorage.getItem('mmdj-funct-jour'))||{}; } catch(e) {}
  if (s.day!==day||s.base>d.score.total) { s={day,base:d.score.total}; localStorage.setItem('mmdj-funct-jour',JSON.stringify(s)); }
  const fait=d.score.total-s.base, moy=d.exams.length?r2(d.exams.reduce((a,e)=>a+e.note,0)/d.exams.length)+' / 20':'pas encore d’examen';
  const badges=[[d.score.ok>=1,'Premier succès'],[d.score.ok>=25,'25 réussites'],[d.score.ok>=100,'100 réussites'],[d.exams.some(e=>e.note>=16),'16/20 à un examen']].filter(b=>b[0]).map(b=>b[1]);
  const conseil=!d.score.total?'Commencez par un exercice.':d.score.ok/d.score.total<0.6?'Relisez un cours avant de continuer les exercices.':!d.exams.length?'Essayez un examen blanc.':'Passez à un chapitre plus difficile.';
  $('dash').innerHTML='<h3>Ma progression</h3><p>Exercices réalisés : '+d.score.total+' (réussis : '+d.score.ok+')</p><p>Moyenne aux examens : '+moy+'</p><p>Défi du jour : '+Math.min(fait,5)+' / 5 exercices'+(fait>=5?' ✔':'')+'</p><p>Points : '+d.score.ok*10+'</p><p>Badges : '+(badges.join(', ')||'aucun pour le moment')+'</p><p class="hint">Conseil : '+conseil+'</p>'; }
dash(); document.addEventListener('click',()=>setTimeout(dash));
const F={'Identités remarquables':['(a+b)^2=a^2+2ab+b^2','(a-b)^2=a^2-2ab+b^2','a^2-b^2=(a-b)(a+b)'],
 'Dérivées':["(x^n)'=nx^{n-1}","(e^x)'=e^x","(\\ln x)'=\\frac1x\\ (x>0)","(\\sin x)'=\\cos x","(\\cos x)'=-\\sin x","(uv)'=u'v+uv'"],
 'Primitives':['\\int x^n dx=\\frac{x^{n+1}}{n+1}+C\\ (n\\neq-1)','\\int \\frac{dx}{x}=\\ln|x|+C','\\int e^x dx=e^x+C','\\int \\cos x\\,dx=\\sin x+C','\\int \\sin x\\,dx=-\\cos x+C'],
 'Trigonométrie':['\\cos^2x+\\sin^2x=1','\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b','\\sin(a+b)=\\sin a\\cos b+\\cos a\\sin b'],
 'Géométrie':['\\text{Disque : }A=\\pi r^2','\\text{Boule : }V=\\tfrac43\\pi r^3','\\text{Triangle rectangle : }c^2=a^2+b^2','\\text{Trapèze : }A=\\tfrac{(B+b)h}{2}']};
add('tools','<div class="card"><h2>Formulaire</h2>'+Object.entries(F).map(([t,l])=>'<details><summary>'+t+'</summary>'+l.map(x=>'<div style="overflow-x:auto">'+(g.katex?katex.renderToString(x,{displayMode:true}):x)+'</div>').join('')+'</details>').join('')+'</div>'+
 '<div class="card"><h2>Arithmétique</h2><label>a <input id="ex_aA" type="number" value="84"></label><label>b <input id="ex_aB" type="number" value="36"></label><button id="ex_aGo" class="primary">PGCD, PPCM, facteurs</button><p id="ex_aOut"></p></div>'+
 '<div class="card"><h2>Mathématiques financières</h2><label>Capital <input id="ex_mC" type="number" value="100000"></label><label>Taux annuel (%) <input id="ex_mT" type="number" value="6"></label><label>Durée (années) <input id="ex_mN" type="number" value="2"></label><button id="ex_mFin" class="primary">Calculer</button><p id="ex_mFinOut"></p></div>');
$('ex_aGo').onclick=()=>{ try { const a=$('ex_aA').value, x=arith(a,$('ex_aB').value), f=factors(Number(a)); $('ex_aOut').textContent='PGCD = '+x.pgcd+' ; PPCM = '+x.ppcm+' ; a = '+f.join(' × ')+(f.length===1?' (nombre premier)':''); } catch(e) { $('ex_aOut').textContent=e.message; } };
$('ex_mFin').onclick=()=>{ try { const x=finance(+$('ex_mC').value,+$('ex_mT').value,+$('ex_mN').value); $('ex_mFinOut').textContent='Intérêts simples : '+r2(x.simple)+' ; composés : '+r2(x.compose)+' ; emprunt : '+x.n+' mensualités de '+r2(x.mensualite)+' (taux mensuel = taux annuel / 12).'; } catch(e) { $('ex_mFinOut').textContent=e.message; } };
})(globalThis);

/* 2.8 : surface 3D, géométrie interactive, tableur, défi hebdomadaire, suivi par matière */
(g => {
function sheet(cells) { const seen=new Set(), memo={};
  const val=id=>{ if (id in memo) return memo[id]; const s=String(cells[id]??'').trim(); if (!s) return 0; if (seen.has(id)) throw new Error('référence circulaire'); seen.add(id);
    let v; if (s[0]!=='=') v=Number(s.replace(',','.')); else { const e=s.slice(1).toUpperCase()
      .replace(/(SOMME|MOYENNE)\(([A-D])([1-8]):([A-D])([1-8])\)/g,(m,f,a,i,b,j)=>{ const l=[]; for (let c=a.charCodeAt(0);c<=b.charCodeAt(0);c++) for (let r=+i;r<=+j;r++) l.push('('+val(String.fromCharCode(c)+r)+')'); if (!l.length) throw new Error('plage vide'); return '('+l.join('+')+')'+(f==='MOYENNE'?'/'+l.length:''); })
      .replace(/[A-D][1-8]/g,r=>'('+val(r)+')'); v=M.eval(M.parse(e.toLowerCase(),[]),{}); }
    seen.delete(id); if (!isFinite(v)) throw new Error('valeur invalide'); return memo[id]=v; };
  return val; }
const triangle=(a,b,c)=>{ const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]), s=[d(b,c),d(a,c),d(a,b)], aire=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
  const ang=(i)=>{ const [x,y,z]=[s[i],s[(i+1)%3],s[(i+2)%3]]; return Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-x*x)/(2*y*z))))*180/Math.PI; };
  return {cotes:s, aire, angles:[ang(0),ang(1),ang(2)]}; };
Object.assign(g.Extra,{sheet,triangle});
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id), add=(id,h)=>$(id).insertAdjacentHTML('beforeend',h), n=v=>(+v.toFixed(2)).toString();
let cells='';
for (let r=1;r<=8;r++) { cells+='<tr><th>'+r+'</th>'; for (const c of 'ABCD') cells+='<td><input data-c="'+c+r+'" style="width:100%;min-width:0;padding:4px"></td>'; cells+='</tr>'; }
add('tools','<div class="card"><h2>Surface 3D</h2><label>z = f(x, y) <input id="s3f" value="sin(x)*cos(y)"></label><label>Rotation <input id="s3a" type="range" min="0" max="6.28" step="0.05" value="0.7"></label><canvas id="s3" width="320" height="260" style="width:100%"></canvas><p id="s3o" class="hint">x et y entre -4 et 4.</p></div>'+
 '<div class="card"><h2>Géométrie interactive</h2><p class="hint">Faites glisser les sommets du triangle.</p><canvas id="geo" width="320" height="260" style="width:100%;touch-action:none"></canvas><p id="geoO"></p><label><input type="checkbox" id="g_med"> Médianes</label><label><input type="checkbox" id="g_cir"> Cercle circonscrit</label><label><input type="checkbox" id="g_ins"> Cercle inscrit</label></div>'+
 '<div class="card"><h2>Tableur</h2><p class="hint">Formules : =A1*B1, =SOMME(A1:A8), =MOYENNE(A1:B4)</p><table style="width:100%;table-layout:fixed"><tr><th style="width:1.5em"></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>'+cells+'</table></div>');
const ink=()=>getComputedStyle(document.body).color;
function surf() { const c=$('s3').getContext('2d'), a=+$('s3a').value; try { const f=M.parse($('s3f').value,['x','y']), pt=(i,j)=>{ const x=-4+i*.4, y=-4+j*.4, z=M.eval(f,{x,y}); if (!isFinite(z)||Math.abs(z)>8) return null;
      const u=x*Math.cos(a)-y*Math.sin(a), v=x*Math.sin(a)+y*Math.cos(a); return [160+u*26, 130+v*12-z*22]; };
    c.clearRect(0,0,320,260); c.strokeStyle='#2878FF';
    for (let k=0;k<=20;k++) for (const line of [j=>pt(k,j), i=>pt(i,k)]) { c.beginPath(); let pen=false; for (let t=0;t<=20;t++) { const p=line(t); if (p) pen?c.lineTo(...p):c.moveTo(...p); pen=!!p; } c.stroke(); }
    $('s3o').textContent='x et y entre -4 et 4.'; } catch(e) { c.clearRect(0,0,320,260); $('s3o').textContent=e.message; } }
const P=[[60,210],[260,210],[60,60]]; let drag=-1; // 1 unité = 20 pixels
function geo() { const c=$('geo').getContext('2d'); c.clearRect(0,0,320,260); c.strokeStyle=c.fillStyle=ink(); c.beginPath(); P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p)); c.closePath(); c.stroke();
  P.forEach((p,i)=>{ c.beginPath(); c.arc(p[0],p[1],7,0,7); c.fill(); c.fillText('ABC'[i],p[0]+10,p[1]-8); });
  const [A,B,C]=P, t0=triangle(A,B,C), on=id=>$(id)&&$(id).checked, circ=(x,y,r)=>{ c.beginPath(); c.arc(x,y,r,0,7); c.stroke(); };
  if (t0.aire>1) { if (on('g_med')) P.forEach((p,i)=>{ const q=P[(i+1)%3], r=P[(i+2)%3]; c.beginPath(); c.moveTo(...p); c.lineTo((q[0]+r[0])/2,(q[1]+r[1])/2); c.stroke(); });
    if (on('g_cir')) { const D=2*(A[0]*(B[1]-C[1])+B[0]*(C[1]-A[1])+C[0]*(A[1]-B[1])), k=p=>p[0]**2+p[1]**2, x=(k(A)*(B[1]-C[1])+k(B)*(C[1]-A[1])+k(C)*(A[1]-B[1]))/D, y=(k(A)*(C[0]-B[0])+k(B)*(A[0]-C[0])+k(C)*(B[0]-A[0]))/D; circ(x,y,Math.hypot(A[0]-x,A[1]-y)); }
    if (on('g_ins')) { const [a,b,d]=t0.cotes, p=a+b+d; circ((a*A[0]+b*B[0]+d*C[0])/p,(a*A[1]+b*B[1]+d*C[1])/p,2*t0.aire/p); } }
  const t=triangle(...P.map(p=>[p[0]/20,p[1]/20])); $('geoO').textContent='BC = '+n(t.cotes[0])+', AC = '+n(t.cotes[1])+', AB = '+n(t.cotes[2])+' ; aire = '+n(t.aire)+' ; périmètre = '+n(t.cotes[0]+t.cotes[1]+t.cotes[2])+(t.aire>.01?' ; angles A, B, C ≈ '+t.angles.map(x=>n(x)+'°').join(', '):' ; points alignés'); }
const pos=e=>{ const r=$('geo').getBoundingClientRect(); return [Math.max(0,Math.min(320,(e.clientX-r.left)*320/r.width)),Math.max(0,Math.min(260,(e.clientY-r.top)*260/r.height))]; };
$('geo').onpointerdown=e=>{ const q=pos(e); drag=P.findIndex(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<25); if (drag>=0) $('geo').setPointerCapture(e.pointerId); };
$('geo').onpointermove=e=>{ if (drag>=0) { P[drag]=pos(e).map(v=>Math.round(v/10)*10); geo(); } };
$('geo').onpointerup=$('geo').onpointercancel=()=>drag=-1;
const boxes=[...document.querySelectorAll('[data-c]')]; let data={}; try { data=JSON.parse(localStorage.getItem('mmdj-funct-tableur'))||{}; } catch(e) {}
const show=()=>{ const v=sheet(data); boxes.forEach(b=>{ const id=b.dataset.c, s=data[id]||''; b.title=s; if (s[0]!=='=') b.value=s; else try { b.value=+v(id).toPrecision(10); } catch(e) { b.value='Erreur'; } }); };
boxes.forEach(b=>{ b.onfocus=()=>b.value=data[b.dataset.c]||''; b.onblur=()=>{ data[b.dataset.c]=b.value; localStorage.setItem('mmdj-funct-tableur',JSON.stringify(data)); show(); }; });
for (const i of ['g_med','g_cir','g_ins']) $(i).onchange=geo; $('s3f').onchange=surf; $('s3a').oninput=surf; show(); setTimeout(()=>{ surf(); geo(); });
/* suivi */
const get=k=>{ try { return JSON.parse(localStorage.getItem(k))||{}; } catch(e) { return {}; } }, put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
add('home','<div class="card" id="suivi"></div>');
function suivi() { const d=new Date(); d.setDate(d.getDate()-(d.getDay()+6)%7); const week=d.toDateString(); let w=get('mmdj-funct-semaine');
  if (w.week!==week||w.base>Store.d.score.ok) { w={week,base:Store.d.score.ok}; put('mmdj-funct-semaine',w); }
  const m=Object.entries(get('mmdj-funct-matieres')), fait=Store.d.score.ok-w.base;
  $('suivi').innerHTML='<h3>Défi de la semaine</h3><p>'+Math.min(fait,20)+' / 20 exercices réussis'+(fait>=20?' ✔':'')+'</p><h3>Par matière</h3>'+(m.length?m.map(([k,v])=>'<p>'+k.replace(/</g,'&lt;')+' : '+v.ok+' / '+v.total+' (erreurs : '+v.err+')</p>').join(''):'<p class="hint">Faites un exercice pour commencer le suivi.</p>'); }
const track=()=>{ const a={...Store.d.score}, sel=$('xType'), k=sel.options[sel.selectedIndex].text; setTimeout(()=>{ const t=Store.d.score.total-a.total, ok=Store.d.score.ok-a.ok, m=get('mmdj-funct-matieres'), v=m[k]||{ok:0,total:0,err:0};
  const wrong=$('xOut').textContent.includes('❌'); v.total+=t; v.ok+=ok; if (wrong) v.err++; if (t||wrong) { m[k]=v; put('mmdj-funct-matieres',m); } suivi(); }); };
document.addEventListener('submit',e=>{ if (e.target.id==='fEx') track(); },true);
document.addEventListener('click',e=>{ if (e.target.id==='xSol') track(); else setTimeout(suivi); },true);
suivi();
})(globalThis);

/* 2.9 : convertisseur universel */
(g => {
const U={'Longueur':'mm .001,cm .01,dm .1,m 1,km 1000,pouce .0254,pied .3048,yard .9144,mile 1609.344,mille_marin 1852,UA 149597870700,année-lumière 9460730472580800',
 'Masse':'mg 1e-6,g .001,kg 1,quintal 100,tonne 1000,once .028349523125,livre .45359237',
 'Aire':'mm² 1e-6,cm² 1e-4,m² 1,are 100,hectare 1e4,km² 1e6,pied² .09290304,acre 4046.8564224',
 'Volume':'mL .001,cL .01,dL .1,L 1,hL 100,m³ 1000,pinte_US .473176473,gallon_US 3.785411784,gallon_UK 4.54609',
 'Temps':'ms .001,s 1,min 60,h 3600,jour 86400,semaine 604800,année_julienne 31557600',
 'Vitesse':'m/s 1,km/h '+1/3.6+',mph .44704,nœud '+1852/3600,
 'Pression':'Pa 1,hPa 100,kPa 1000,bar 1e5,atm 101325,mmHg 133.322387415,psi 6894.757293168',
 'Énergie':'J 1,kJ 1000,cal 4.184,kcal 4184,Wh 3600,kWh 3600000,BTU 1055.05585262,eV 1.602176634e-19',
 'Puissance':'W 1,kW 1000,MW 1e6,ch 735.49875,hp 745.69987158227',
 'Force':'N 1,kN 1000,kgf 9.80665,lbf 4.4482216152605',
 'Données':'bit .125,octet 1,Ko 1000,Mo 1e6,Go 1e9,To 1e12,Kio 1024,Mio 1048576,Gio 1073741824',
 'Débit':'bit/s 1,kbit/s 1000,Mbit/s 1e6,Gbit/s 1e9,Mo/s 8e6',
 'Angle':'degré '+Math.PI/180+',radian 1,grade '+Math.PI/200+',tour '+2*Math.PI,
 'Fréquence':'Hz 1,kHz 1000,MHz 1e6,GHz 1e9,tr/min '+1/60};
const T={'°C':[v=>v+273.15,k=>k-273.15],'°F':[v=>(v-32)*5/9+273.15,k=>(k-273.15)*9/5+32],'K':[v=>v,k=>k]};
const B={'Binaire':2,'Octal':8,'Décimal':10,'Hexadécimal':16};
const list=c=>c==='Température'?Object.keys(T):c==='Bases numériques'?Object.keys(B):U[c].split(',').map(x=>x.split(' ')[0]);
function convert(cat,unit,text) { const s=String(text).trim().replace(',','.'), names=list(cat);
  if (cat==='Bases numériques') { const base=B[unit], d='0123456789abcdef'; let n=0n; if (!s) throw new Error('Entrez un nombre.'); for (const c of s.toLowerCase()) { const k=d.indexOf(c); if (k<0||k>=base) throw new Error('Chiffre invalide en base '+base+' (entiers positifs).'); n=n*BigInt(base)+BigInt(k); }
    return names.map(u=>[u,n.toString(B[u]).toUpperCase()]); }
  const v=Number(s); if (!s||!isFinite(v)) throw new Error('Entrez un nombre valide.');
  if (cat==='Température') { const k=T[unit][0](v); if (k<-1e-9) throw new Error('Température sous le zéro absolu.'); return names.map(u=>[u,T[u][1](k)]); }
  const f=Object.fromEntries(U[cat].split(',').map(x=>{ const [n,k]=x.split(' '); return [n,Number(k)]; })); return names.map(u=>[u,v*f[unit]/f[u]]); }
g.Extra.convert=convert;
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id), opt=a=>a.map(x=>'<option value="'+x+'">'+x.replace(/_/g,' ')+'</option>').join('');
$('tools').insertAdjacentHTML('afterbegin','<div class="card"><h2>Convertisseur universel</h2><label>Catégorie <select id="cv_c">'+opt([...Object.keys(U),'Température','Bases numériques'])+'</select></label><label>Valeur <input id="cv_v" value="1"></label><label>Unité <select id="cv_u"></select></label><div id="cv_o"></div></div>');
const fmt=v=>typeof v==='string'?v:v===0?'0':Math.abs(v)>=1e15||Math.abs(v)<1e-6?v.toExponential(8):v.toLocaleString('fr-FR',{maximumSignificantDigits:10});
const run=()=>{ try { $('cv_o').innerHTML=convert($('cv_c').value,$('cv_u').value,$('cv_v').value).map(([u,v])=>'<p style="overflow-wrap:anywhere"><b>'+fmt(v)+'</b> '+u.replace(/_/g,' ')+'</p>').join(''); } catch(e) { $('cv_o').textContent=e.message; } };
const units=()=>{ $('cv_u').innerHTML=opt(list($('cv_c').value)); run(); };
$('cv_c').onchange=units; $('cv_u').onchange=run; $('cv_v').oninput=run; units();
})(globalThis);

/* 3.0 : inéquations, histogramme, amortissement, plan complexe, bibliothèque */
(g => {
function ineq(src) { const m=src.replace(/≤/g,'<=').replace(/≥/g,'>=').match(/^([^<>=]+)(<=|>=|<|>)([^<>=]+)$/); if (!m) throw new Error('Exemple : x^2-4 <= 0');
  const node=M.parse(m[1]+'-('+m[3]+')',['x']), f=x=>M.eval(node,{x}), ok=v=>isFinite(v)&&(m[2][0]==='<'?v<-1e-9:v>1e-9)||(m[2].length>1&&Math.abs(v)<=1e-9);
  const cuts=[], state=v=>isFinite(v)?Math.sign(Math.abs(v)<1e-12?0:v):NaN;
  for (let i=-10000;i<10000;i++) { let a=i/100, b=(i+1)/100; const u=state(f(a)), v=state(f(b));
    if (u===0||isNaN(u)&&!isNaN(v)) cuts.push(a);
    if (!Object.is(u,v)&&u!==0&&v!==0) { for (let k=0;k<60;k++) { const c=(a+b)/2; Object.is(state(f(c)),u)?a=c:b=c; } cuts.push(+b.toFixed(9)); }
    else if (u===v&&u&&Math.abs(f(a))<Math.abs(f(a-.01))&&Math.abs(f(a))<=Math.abs(f(b))) { let l=a-.01, r=b; for (let k=0;k<80;k++) { const p=l+(r-l)/3, q=r-(r-l)/3; Math.abs(f(p))<Math.abs(f(q))?r=q:l=p; } if (Math.abs(f(l))<1e-9) cuts.push(+l.toFixed(6)); } }
  const c=[...new Set(cuts)].sort((a,b)=>a-b), e=[-100,...c,100], out=[]; let cur=null;
  const name=x=>x===-100?'-∞':x===100?'+∞':String(+x.toFixed(6));
  for (let i=0;i<e.length-1;i++) { const a=e[i], b=e[i+1], inside=ok(f((a+b)/2)), at=i>0&&ok(f(a));
    if (cur&&!(at&&inside)) { out.push(cur.t+name(a)+(at?']':'[')); if (at) cur=null; else cur=null; }
    else if (!cur&&at&&!inside&&!out.some(o=>o.endsWith(name(a)+']'))) out.push('{'+name(a)+'}');
    if (inside&&!cur) cur={t:(at?'[':']')+name(a)+' ; '}; }
  if (cur) out.push(cur.t+'+∞['); return out.join(' ∪ ')||'∅'; }
function loan(C,taux,n) { if (!(C>0&&taux>=0&&Number.isInteger(n)&&n>=1&&n<=600)) throw new Error('Capital positif et 1 à 600 mois.'); const t=taux/1200, m=t?C*t/(1-(1+t)**-n):C/n; let r=C; const rows=[];
  for (let k=1;k<=n;k++) { const i=r*t, p=m-i; r-=p; rows.push([k,m,i,p,Math.abs(r)<1e-6?0:r]); } return rows; }
Object.assign(g.Extra,{ineq,loan});
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id), card=(t,h)=>'<div class="card"><h2>'+t+'</h2>'+h+'</div>', f2=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:2});
const LIB=[['Pythagore','Un triangle est rectangle en A si et seulement si BC² = AB² + AC².'],['Thalès','Si M ∈ (AB), N ∈ (AC) et (MN) ∥ (BC), alors AM/AB = AN/AC = MN/BC.'],['Valeurs intermédiaires','Si f est continue sur [a ; b], elle prend toute valeur entre f(a) et f(b).'],['Accroissements finis','f continue sur [a ; b] et dérivable sur ]a ; b[ : il existe c avec f(b) − f(a) = f′(c)(b − a).'],['Définition : dérivée','f′(a) est la limite de (f(a+h) − f(a))/h quand h tend vers 0, si elle existe et est finie.'],['Théorème fondamental','Si f est continue sur [a ; b] et F′ = f, l’intégrale de f de a à b vaut F(b) − F(a).'],['Définition : suite convergente','(uₙ) tend vers L si pour tout ε > 0 il existe N tel que |uₙ − L| < ε dès que n ≥ N.'],['Propriété : parité','f paire : f(−x) = f(x). f impaire : f(−x) = −f(x), sur un domaine symétrique.']];
$('tools').insertAdjacentHTML('beforeend',card('Inéquations','<input id="i_q" value="x^2-5x+6 <= 0"><button id="i_go" class="primary">Résoudre</button><p id="i_o"></p><p class="hint">Résolution numérique, recherchée entre -100 et 100. Les bornes sont approchées ; vérifiez les cas particuliers.</p>')+
 card('Histogramme','<input id="h_d" value="8 12 9 15 11 10 14 12 7 13"><button id="h_go" class="primary">Tracer</button><div id="h_o"></div>')+
 card('Tableau d’amortissement','<label>Capital <input id="l_c" type="number" value="100000"></label><label>Taux annuel (%) <input id="l_t" type="number" value="6"></label><label>Mois <input id="l_n" type="number" value="12"></label><button id="l_go" class="primary">Afficher</button><div id="l_o" style="max-height:300px;overflow:auto;font-size:.8em"></div>')+
 card('Plan complexe','<input id="z_q" value="3+4i; -2+i"><button id="z_go" class="primary">Représenter</button><svg id="z_s" viewBox="-110 -110 220 220" style="width:100%;max-height:300px" stroke="currentColor" fill="currentColor"></svg><p id="z_o"></p>')+
 card('Théorèmes et définitions',LIB.map(([t,x])=>'<details><summary>'+t+'</summary><p>'+x+'</p></details>').join('')));
const act=(id,out,fn)=>$(id).onclick=()=>{ try { fn(); } catch(e) { $(out).textContent=e.message; } };
act('i_go','i_o',()=>$('i_o').textContent='S = '+ineq($('i_q').value));
act('h_go','h_o',()=>{ const d=$('h_d').value.trim().split(/[\s;]+/).map(x=>Number(x.replace(',','.'))); if (d.some(x=>!isFinite(x))||d.length<2) throw new Error('Au moins deux nombres, séparés par des espaces.');
  const lo=Math.min(...d), hi=Math.max(...d), k=Math.ceil(Math.log2(d.length)+1), w=(hi-lo)/k||1, n=Array(k).fill(0); d.forEach(x=>n[Math.min(k-1,Math.floor((x-lo)/w))]++);
  $('h_o').innerHTML=n.map((v,i)=>'<div class="hint">['+f2(lo+i*w)+' ; '+f2(lo+(i+1)*w)+(i===k-1?']':'[')+' : '+v+'<div style="height:12px;background:var(--blue);width:'+100*v/Math.max(...n)+'%"></div></div>').join(''); });
act('l_go','l_o',()=>{ $('l_o').innerHTML='<table style="width:100%;text-align:right"><tr><th>Mois</th><th>Mensualité</th><th>Intérêts</th><th>Capital</th><th>Reste</th></tr>'+loan(+$('l_c').value,+$('l_t').value,+$('l_n').value).map(r=>'<tr>'+r.map(v=>'<td>'+f2(v)+'</td>').join('')+'</tr>').join('')+'</table>'; });
act('z_go','z_o',()=>{ const z=$('z_q').value.split(';').filter(s=>s.trim()).map(s=>M.cev(M.parse(s,['i']))); if (!z.length||z.some(c=>!isFinite(c.re+c.im))) throw new Error('Exemple : 3+4i; -2+i');
  const k=95/Math.max(1e-9,...z.map(c=>Math.hypot(c.re,c.im)));
  $('z_s').innerHTML='<path d="M-105 0H105M0 -105V105" opacity=".4"/>'+z.map((c,i)=>'<line x1="0" y1="0" x2="'+c.re*k+'" y2="'+-c.im*k+'"/><circle cx="'+c.re*k+'" cy="'+-c.im*k+'" r="3"/><text x="'+(c.re*k+4)+'" y="'+(-c.im*k-4)+'" font-size="9" stroke="none">z'+(i+1)+'</text>').join('');
  $('z_o').textContent=z.map((c,i)=>'z'+(i+1)+' : module '+f2(Math.hypot(c.re,c.im))+', argument '+f2(Math.atan2(c.im,c.re)*180/Math.PI)+'°').join(' | '); });
})(globalThis);

/* 3.1 : nouveautés visibles en haut de l'accueil */
(() => {
if (typeof document==='undefined') return;
const tools=document.querySelector('#home .tiles'); if (!tools) return;
tools.insertAdjacentHTML('beforebegin','<div class="card" id="news" style="border:2px solid var(--blue)"><h3>Nouveautés · version 3.1</h3><div class="row"><button data-n="cv_c">Convertisseur</button><button data-n="i_q">Inéquations</button><button data-n="h_d">Histogramme</button><button data-n="z_q">Plan complexe</button><button data-n="s3f">Surface 3D</button><button data-n="geo">Géométrie</button></div></div>');
const news=document.getElementById('news'), dash=document.getElementById('dash'); if (dash) news.after(dash);
news.onclick=e=>{ const id=e.target.dataset.n; if (!id) return; document.querySelector('[data-go="tools"]').click(); setTimeout(()=>document.getElementById(id).closest('.card').scrollIntoView(),100); };
})();
