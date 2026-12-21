/* MMDJ FUNCT - interface */
(() => {
const $=id=>document.getElementById(id), A=M.alg;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* texte avec $formules$ et **gras** */
function rich(s) { return String(s).split('$').map((p,i)=>i%2?katex.renderToString(p,{throwOnError:false}):esc(p).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')).join(''); }
const lines=a=>a.map(l=>'<div class="line">'+rich(l)+'</div>').join('');
const fail=(el,e)=>{ el.innerHTML='<p class="err">'+esc(e.message)+'</p>'; };
const guard=(el,fn)=>{ try { el.innerHTML=fn(); } catch(e) { fail(el,e); } };
const submit=(id,fn)=>{ $(id).onsubmit=e=>{ e.preventDefault(); fn(); }; };
let toastT; function toast(t) { $('toast').textContent=t; $('toast').hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>$('toast').hidden=true,3000); }
function download(name,blob) { const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); }
const value=s=>{ const v=M.eval(M.parse(s,[]),{}); if (!isFinite(v)) throw new Error('Valeur invalide : '+s); return v; };

function go(id) { document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===id));
  if (id==='home') home(); if (id==='graph') Graph.draw(); if (id==='calc') calcHist(); scrollTo(0,0); }
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));

function home() {
  const item=e=>'<li><button data-e="'+esc(e)+'">'+esc(e)+'</button></li>', q=$('search').value.toLowerCase();
  $('favs').innerHTML=Store.d.fav.map(item).join('')||'<li class="hint">Aucun favori pour le moment.</li>';
  $('hist').innerHTML=Store.d.hist.filter(h=>h.kind==='study'&&h.e.toLowerCase().includes(q)).slice(0,15).map(h=>item(h.e)).join('')||'<li class="hint">Aucune étude trouvée.</li>';
  document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ $('expr').value=b.dataset.e; go('study'); analyse(); }); }
$('search').oninput=home;

/* étude */
let current=null;
function preview() { try { const n=M.parse($('expr').value); $('preview').innerHTML=rich('$f(x)='+M.tex(n)+'$'); } catch(e) { fail($('preview'),e); }
  $('bFav').textContent=Store.d.fav.includes($('expr').value)?'★ Favori':'☆ Favori'; }
function analyse() { preview(); current=null; $('tanOut').innerHTML=$('intOut').innerHTML='';
  try { const node=M.parse($('expr').value), r=M.study(node); current=node; Store.add($('expr').value,'study');
    const open=['Domaine de définition','Zéros et intersections','Variations','Dérivées'];
    $('result').innerHTML=r.sections.map(s=>'<details'+(open.includes(s.title)?' open':'')+'><summary>'+esc(s.title)+'</summary>'+lines(s.lines)+(s.note?'<p class="note">'+esc(s.note)+'</p>':'')+'</details>').join('');
  } catch(e) { fail($('result'),e); } }
submit('fStudy',analyse); $('expr').oninput=preview;
['x','^','√(','(',')','π','e^(','ln(','sin(','cos(','|','/'].forEach(k=>{ const b=document.createElement('button'); b.type='button'; b.textContent=k;
  b.onclick=()=>{ const i=$('expr'); i.setRangeText(k,i.selectionStart,i.selectionEnd,'end'); i.focus(); preview(); }; document.querySelector('.keys').append(b); });
$('bFav').onclick=()=>{ Store.toggleFav($('expr').value); preview(); };
$('bGraph').onclick=()=>{ $('gExpr').value=$('expr').value; go('graph'); plot(); };
$('bPrint').onclick=()=>{ if (!current) return toast('Lancez d’abord une analyse.'); document.querySelectorAll('details').forEach(d=>d.open=true); print(); };
$('bShare').onclick=async()=>{ const t='f(x) = '+$('expr').value+'\n\n'+$('result').innerText;
  try { if (navigator.share) await navigator.share({title:'MMDJ FUNCT',text:t}); else { await navigator.clipboard.writeText(t); toast('Résultat copié.'); } } catch(e) { if (e.name!=='AbortError') toast('Partage impossible sur ce navigateur.'); } };
submit('fTan',()=>guard($('tanOut'),()=>{ if (!current) throw new Error('Lancez d’abord une analyse.'); const t=M.tangent(current,value($('x0').value)), p=Store.d.set.prec, f=v=>M.fmt(v,+p);
  const line=(m,q)=>'y = '+f(m)+'x '+(q<0?'− ':'+ ')+f(Math.abs(q));
  return lines(['Point : ('+f(t.x0)+' ; '+f(t.y)+')', 'Tangente : '+line(t.m,t.y-t.m*t.x0), Math.abs(t.m)<1e-12?'Normale : x = '+f(t.x0):'Normale : '+line(-1/t.m,t.y+t.x0/t.m)]); }));
submit('fInt',()=>guard($('intOut'),()=>{ if (!current) throw new Error('Lancez d’abord une analyse.'); const a=value($('ia').value), b=value($('ib').value);
  return lines(['$\\int_{'+M.fmt(a)+'}^{'+M.fmt(b)+'} f(x)\\,dx \\approx '+M.fmt(M.calc.definite(current,a,b),+Store.d.set.prec)+'$','Méthode de Simpson adaptative (valeur numérique).']); }));

/* grapheur */
function plot() { const src=$('gExpr').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,5);
  try { Graph.set(src); $('pts').innerHTML=src.map((s,i)=>'<li style="color:'+Graph.COL[i]+'">● f'+(i+1)+'(x) = '+esc(s)+'</li>').join(''); } catch(e) { fail($('pts'),e); } }
Graph.init($('cv'),$('trace'));
$('gDraw').onclick=plot; $('gD').onchange=e=>Graph.derivative(e.target.checked);
$('aSl').oninput=e=>{ $('aOut').textContent=e.target.value; Graph.param(+e.target.value); };
$('zi').onclick=()=>Graph.zoom(1.4); $('zo').onclick=()=>Graph.zoom(1/1.4); $('zr').onclick=Graph.reset;
$('gPts').onclick=()=>{ $('pts').innerHTML=Graph.points().map(p=>'<li>'+esc(p)+'</li>').join('')||'<li>Aucun point dans la fenêtre.</li>'; };
$('gPng').onclick=()=>Graph.png(b=>download('mmdj-graphe.png',b));
$('gSvg').onclick=()=>download('mmdj-graphe.svg',new Blob([Graph.svg()],{type:'image/svg+xml'}));

/* calculatrice */
const keys=['sin(','cos(','tan(','(',')','asin(','acos(','atan(','^','√(','ln(','log(','exp(','!','%','7','8','9','/','π','4','5','6','*','e','1','2','3','-','i','0','.','C','+','⌫','sinh(','cosh(','tanh(','|','='];
keys.forEach(k=>{ const b=document.createElement('button'); b.textContent=k; if (k==='=') b.className='primary';
  b.onclick=()=>{ const i=$('cIn'); if (k==='=') return compute(); if (k==='C') { i.value=''; $('cOut').textContent='0'; } else if (k==='⌫') i.value=i.value.slice(0,-1); else i.value+=k; }; $('pad').append(b); });
function compute() { try { const out=M.calculate($('cIn').value,{deg:$('cDeg').checked,complex:$('cCx').checked,prec:+Store.d.set.prec});
    $('cOut').textContent=out; Store.add($('cIn').value+' = '+out.split('\n')[0],'calc'); calcHist(); } catch(e) { $('cOut').textContent=e.message; } }
$('cIn').onkeydown=e=>{ if (e.key==='Enter') compute(); };
$('cDeg').checked=Store.d.set.deg; $('cDeg').onchange=e=>{ Store.d.set.deg=e.target.checked; Store.save(); };
function calcHist() { $('cHist').innerHTML=Store.d.hist.filter(h=>h.kind==='calc').slice(0,8).map(h=>'<li class="hint">'+esc(h.e)+'</li>').join(''); }

/* algèbre */
submit('fAlg',()=>guard($('aOut2'),()=>{ const n=M.parse($('aIn').value,['x']), R=A.toRational(n);
  if (!R) throw new Error('Cette page traite les polynômes et les fractions rationnelles en x. Utilisez « Étude » pour les autres fonctions.');
  const frac=(p,q)=>q.length===1?p:'\\dfrac{'+p+'}{'+q+'}', excl=R.excl.flatMap(p=>A.roots(p));
  const bad=[...new Set(excl.map(r=>r.tex))], sol=A.roots(R.num).filter(z=>!excl.some(e=>Math.abs(e.v-z.v)<1e-9));
  return lines(['Développé et réduit : $'+frac(A.ptex(R.num),A.ptex(R.den))+'$', 'Factorisé : $'+frac(A.factorTex(R.num),A.factorTex(R.den))+'$',
    ...(bad.length?['Valeurs interdites : '+bad.map(t=>'$'+t+'$').join(', ')]:[]),
    'Équation $f(x)=0$ (solutions réelles) : '+(!R.num.length?'tout le domaine':sol.length?sol.map(z=>'$x'+(z.exact?'=':'')+z.tex+'$').join(' , '):'aucune')]); }));
const matrix=s=>{ const m=s.trim().split('\n').map(l=>l.trim().split(/[\s;]+/).map(M.Q.parse)); if (m.length>8||m[0].length>9||m.some(r=>r.length!==m[0].length)) throw new Error('Lignes de même longueur, 8 × 9 au maximum.'); return m; };
const mtex=m=>'$\\begin{pmatrix}'+m.map(r=>r.map(M.Q.tex).join('&')).join('\\\\')+'\\end{pmatrix}$';
$('mGo').onclick=()=>guard($('mOut'),()=>{ const X=matrix($('mA').value), o=$('mOp').value;
  if (o==='det') return lines(['$\\det A='+M.Q.tex(A.det(X))+'$']);
  if (o==='inv') return lines([mtex(A.inverse(X))]);
  if (o==='rref') { const r=A.rref(X); return lines([mtex(r.A),'Rang : '+r.piv.length]); }
  if (o==='mul') return lines([mtex(A.mmul(X,matrix($('mB').value)))]);
  if (o==='eig') { const p=A.charpoly(X), rs=A.roots(p); return lines(['Polynôme caractéristique : $'+A.ptex(p,'\\lambda')+'$', rs.length?'Valeurs propres réelles distinctes : '+rs.map(r=>'$'+r.tex+'$').join(' , '):'Aucune valeur propre réelle.']); }
  if (X[0].length<2) throw new Error('Il faut au moins deux colonnes.');
  const s=A.solve(X); return lines([s.type==='unique'?'Solution unique : '+s.x.map((v,i)=>'$x_{'+(i+1)+'}='+M.Q.tex(v)+'$').join(' , '):s.type==='aucune'?'Aucune solution (système incompatible).':'Une infinité de solutions (rang '+s.rank+' pour '+s.n+' inconnues).']); });

/* statistiques */
$('sGo').onclick=()=>guard($('sOut'),()=>{ const s=M.stats($('sIn').value), f=v=>M.fmt(v,+Store.d.set.prec);
  return lines([['Effectif',s.n],['Somme',f(s.sum)],['Minimum',f(s.min)],['Maximum',f(s.max)],['Moyenne',f(s.mean)],['Médiane',f(s.median)],['Q1 (interpolation)',f(s.q1)],['Q3 (interpolation)',f(s.q3)],['Mode',s.mode.length?s.mode.join(' ; '):'aucun'],['Variance (population)',f(s.varPop)],['Écart type (population)',f(s.sdPop)],['Écart type (échantillon)',isFinite(s.sdSample)?f(s.sdSample):'—']].map(([k,v])=>k+' : '+v)); });
submit('fBin',()=>guard($('bOut'),()=>{ const k=+$('bk').value, r=M.binomial(+$('bn').value,value($('bp').value),k), f=v=>M.fmt(v,+Store.d.set.prec);
  return lines(['P(X = '+k+') ≈ '+f(r.exact),'P(X ≤ '+k+') ≈ '+f(r.atMost),'P(X ≥ '+k+') ≈ '+f(r.atLeast),'Espérance : '+f(r.mean),'Écart type : '+f(r.sd)]); }));

/* exercices */
let ex=null, done=false;
const score=()=>{ $('xScore').textContent='Score : '+Store.d.score.ok+' / '+Store.d.score.total; };
function newEx() { ex=M.exercise($('xType').value,+$('xLev').value); done=false; $('xQ').innerHTML=lines([ex.q]); $('xOut').innerHTML=''; $('xA').value=''; }
$('xNew').onclick=newEx;
submit('fEx',()=>{ try { const good=ex.check($('xA').value); if (!done) { Store.d.score.total++; if (good) Store.d.score.ok++; done=true; Store.save(); score(); }
    $('xOut').innerHTML=lines([good?'✅ Correct. '+ex.sol:'❌ Pas encore. Réessayez, ou demandez un indice.']); } catch(e) { fail($('xOut'),e); } });
$('xHint').onclick=()=>{ $('xOut').innerHTML=lines(['💡 '+ex.hint]); };
$('xSol').onclick=()=>{ if (!done) { done=true; Store.d.score.total++; Store.save(); score(); } $('xOut').innerHTML=lines([ex.sol]); };

/* données */
$('pExp').onclick=()=>download('mmdj-funct-donnees.json',new Blob([Store.export()],{type:'application/json'}));
$('pImp').onchange=async e=>{ try { Store.import(await e.target.files[0].text()); Settings.apply(); toast('Données importées.'); } catch(x) { toast('Fichier invalide.'); } e.target.value=''; };
$('pReset').onclick=()=>{ if (confirm('Effacer l’historique, les favoris et les réglages ?')) { Store.reset(); location.reload(); } };

$('gEx').onchange=e=>{ if (!e.target.value) return; $('gExpr').value=[...$('gExpr').value.split('\n').filter(Boolean).slice(-4),e.target.value].join('\n'); e.target.value=''; plot(); };
window.UI={esc,lines,go,toast,open(kind,e){ if (kind==='graph') { $('gExpr').value=e; go('graph'); plot(); } else { $('expr').value=e; go('study'); analyse(); } }};
Settings.init(()=>Graph.draw()); preview(); plot(); newEx(); score(); go('home');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('service-worker.js').catch(()=>{});
})();
