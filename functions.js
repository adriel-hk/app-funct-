/* MMDJ FUNCT - étude complète d’une fonction */
(function (g) {
'use strict';
const M=g.M, A=M.alg, C=M.calc;
const tx=v=>v===Infinity?'+\\infty':v===-Infinity?'-\\infty':M.fmt(v);
const $=s=>'$'+s+'$';
const APPROX='Résultat numérique approché, sans valeur de démonstration.';

function study(node) {
  if (M.has(node,'a')) throw new Error('L’étude porte sur la variable x seule. Remplacez « a » par une valeur (les curseurs sont dans le grapheur).');
  const out={sections:[]}, sec=(title,lines,note)=>out.sections.push({title,lines:[].concat(lines),note});
  const simp=M.simplify(node), f=x=>M.eval(node,{x});
  const steps=[], d1=M.diff(node,'x',steps), d2=M.diff(d1), d3=M.diff(d2);
  const R=A.toRational(node);
  out.node=node; out.d1=d1; out.exact=!!R;
  sec('Expression', [$('f(x)='+M.tex(node)), 'Forme réduite : '+$(M.tex(simp))]);
  if (R) rational(R,sec,f,out); else general(node,sec,f,d1,d2,out);
  sec('Dérivées', [$("f'(x)="+M.tex(d1)), $("f''(x)="+M.tex(d2)), $("f^{(3)}(x)="+M.tex(d3)), ...steps.map(s=>'• '+s)],
    'Les formules sont valables là où f est dérivable.');
  const P=C.primitive(node);
  sec('Primitive', P ? [$('\\int f(x)\\,dx = '+M.tex(P.F)+' + C'), ...P.steps.map(s=>'• '+s), 'Vérifié : la dérivée de ce résultat redonne f aux points de contrôle. La formule vaut sur chaque intervalle du domaine.']
    : ['Primitive non trouvée par ce moteur. Cela ne prouve pas qu’elle n’existe pas. Les intégrales définies restent calculables numériquement.']);
  return out; }

const rtex=r=>r.tex.startsWith('\\approx')?M.fmt(r.v,8):r.tex;
const rsay=r=>(r.exact?'x='+r.tex:'x'+r.tex);

function rational(R,sec,f,out) {
  const {num,den,excl}=R;
  // points interdits : tous les zéros des dénominateurs d’origine
  const bad=[]; for (const p of excl) for (const r of A.roots(p)) if (!bad.some(b=>Math.abs(b.v-r.v)<1e-9)) bad.push(r);
  bad.sort((a,b)=>a.v-b.v);
  const poles=A.roots(den), isPole=x=>poles.some(p=>Math.abs(p.v-x)<1e-9), isBad=x=>bad.some(p=>Math.abs(p.v-x)<1e-9);
  const g=x=>A.peval(num,x)/A.peval(den,x);
  const dom = bad.length ? '\\mathbb{R}\\setminus\\{'+bad.map(rtex).join(';\\,')+'\\}' : '\\mathbb{R}';
  sec('Domaine de définition', [$('D_f='+dom), bad.length?'On exclut les valeurs qui annulent un dénominateur.':'Aucune contrainte : pas de dénominateur qui s’annule.']);
  if (den.length===1) { if (num.length>2) sec('Factorisation', $('f(x)='+A.factorTex(num))); }
  else sec('Forme irréductible', $('f(x)=\\dfrac{'+A.factorTex(num)+'}{'+A.factorTex(den)+'}')+(bad.length>poles.length?' (sur '+$('D_f')+')':''));
  // parité
  const flip=p=>p.map((c,i)=>i%2?A.neg(c):c), eq=(p,q)=>A.padd(p.slice(),q.map(A.neg)).length===0;
  const sym=bad.every(b=>isBad(-b.v));
  const l=A.pmul(flip(num),den), r=A.pmul(num,flip(den));
  sec('Parité', !sym?'Ni paire ni impaire : le domaine n’est pas symétrique par rapport à 0.':
    !num.length?'Fonction nulle : à la fois paire et impaire.':eq(l,r)?'f est **paire** : f(−x) = f(x). Courbe symétrique par rapport à (Oy).':
    eq(l,r.map(A.neg))?'f est **impaire** : f(−x) = −f(x). Courbe symétrique par rapport à O.':'Ni paire ni impaire.');
  sec('Périodicité', num.length<=1&&den.length===1?'Fonction constante : périodique de toute période.':'Non périodique (fonction rationnelle non constante).');
  const zeros=A.roots(num).filter(z=>!isBad(z.v));
  const inter=[]; inter.push(!num.length?'f(x) = 0 partout sur le domaine.':zeros.length?'f(x)=0 pour '+zeros.map(z=>$(rsay(z))).join(' , '):'Aucun zéro : la courbe ne coupe pas (Ox).');
  inter.push(isBad(0)?'0 ∉ D : pas d’intersection avec (Oy).':'Avec (Oy) : '+$('f(0)='+A.ptex([A.div(num[0]||M.Q(0n),den[0])])));
  if (num.length===3&&den.length===1) { const c=num[0].n===0n?M.Q(0n):num[0], a=num[2], b=num[1];
    const D=A.sub(A.mul(b,b),A.mul(M.Q(4n),A.mul(a,c))); inter.push('Discriminant : '+$('\\Delta=b^2-4ac='+M.Q.tex(D))+(A.sign(D)<0?' < 0, aucune racine réelle.':A.sign(D)===0?', racine double.':' > 0, deux racines.'));
    const s=A.div(A.neg(b),A.mul(M.Q(2n),a)); inter.push('Sommet : '+$('\\left('+M.Q.tex(s)+';\\,'+M.Q.tex(A.pevalQ(num,s))+'\\right)')); }
  sec('Zéros et intersections', inter);
  // limites
  const n=num.length-1, m=den.length-1, lead=num.length?A.val(num[n]):0;
  const inf=s=>!num.length?0:n>m?Math.sign(lead)*Math.pow(s,n-m)*Infinity:n===m?lead:0;
  const lims=[$('\\lim_{x\\to-\\infty}f(x)='+tx(inf(-1))), $('\\lim_{x\\to+\\infty}f(x)='+tx(inf(1)))];
  const asym=[];
  for (const b of bad) {
    if (isPole(b.v)) { const gap=Math.min(1,...bad.concat(zeros).map(o=>Math.abs(o.v-b.v)).filter(v=>v>1e-9))/1000;
      const L=Math.sign(g(b.v-gap))*Infinity, Rr=Math.sign(g(b.v+gap))*Infinity;
      lims.push($('\\lim_{x\\to '+rtex(b)+'^-}f(x)='+tx(L))+' et '+$('\\lim_{x\\to '+rtex(b)+'^+}f(x)='+tx(Rr)));
      asym.push('Verticale : '+$('x='+rtex(b)));
    } else { lims.push($('\\lim_{x\\to '+rtex(b)+'}f(x)\\approx '+tx(g(b.v)))+' : discontinuité **effaçable** (trou dans la courbe).'); }
  }
  sec('Limites', lims);
  sec('Continuité', bad.length?'f est continue sur chaque intervalle de son domaine. Points hors domaine : '+bad.map(b=>$(rtex(b))).join(', ')+'.':'f est continue (et dérivable) sur ℝ.');
  if (den.length>1) {
    if (n<m) asym.push('Horizontale : '+$('y=0')+' en ±∞');
    else if (n===m) asym.push('Horizontale : '+$('y='+M.Q.tex(num[n]))+' en ±∞');
    else if (n===m+1) asym.push('Oblique : '+$('y='+A.ptex(A.pdivmod(num,den)[0]))+' en ±∞');
    else asym.push('Pas d’asymptote oblique : branches paraboliques (degré du numérateur trop grand).');
  } else if (n>=2) asym.push('Aucune asymptote : branches paraboliques.');
  else asym.push('La courbe est une droite.');
  sec('Asymptotes et branches infinies', asym.length?asym:'Aucune.');
  // tableaux
  const dn=A.padd(A.pmul(A.pder(num),den), A.pmul(num,A.pder(den)).map(A.neg)), dd=A.pmul(den,den);
  const crit=A.roots(dn).filter(z=>!isBad(z.v));
  const gp=x=>A.peval(dn,x)/A.peval(dd,x);
  const ddn=A.padd(A.pmul(A.pder(dn),dd), A.pmul(dn,A.pder(dd)).map(A.neg)), gpp=x=>A.peval(ddn,x)/A.peval(A.pmul(dd,dd),x);
  sec('Tableau de signes de f', table(bad.concat(zeros), g, x=>isBad(x)?null:g(x), v=>v>0?'+':v<0?'−':'0'));
  sec('Variations', table(bad.concat(crit), gp, x=>isBad(x)?null:g(x), v=>v>0?'↗ croissante':v<0?'↘ décroissante':'constante', true));
  const ext=[];
  for (const c of crit) { const gap=Math.min(1,...bad.concat(crit).map(o=>Math.abs(o.v-c.v)).filter(v=>v>1e-9))/100;
    const a=gp(c.v-gap), b=gp(c.v+gap);
    if (a*b<0) ext.push((a>0?'Maximum':'Minimum')+' local en '+$('x='+rtex(c))+', valeur '+$('\\approx '+M.fmt(g(c.v)))); }
  sec('Extremums', ext.length?ext:'Aucun extremum local.');
  const infl=A.roots(ddn).filter(z=>!isBad(z.v));
  sec('Convexité et inflexions', [...table(bad.concat(infl), gpp, x=>isBad(x)?null:g(x), v=>v>0?'∪ convexe':v<0?'∩ concave':'affine'),
    ...infl.filter(c=>{ const h=1e-4; return gpp(c.v-h)*gpp(c.v+h)<0; }).map(c=>'Point d’inflexion : '+$('\\left('+rtex(c)+';\\,'+M.fmt(g(c.v))+'\\right)'))]);
  // ensemble image
  if (!num.length||n===0&&m===0) sec('Ensemble image', $('f(D_f)=\\{'+M.fmt(g(0))+'\\}'));
  else if (den.length===1) { const vals=crit.map(c=>g(c.v));
    sec('Ensemble image', n%2 ? $('f(D_f)=\\mathbb{R}') : lead>0 ? $('f(D_f)=['+M.fmt(Math.min(...vals))+';+\\infty[') : $('f(D_f)=]-\\infty;'+M.fmt(Math.max(...vals))+']'), 'Bornes arrondies à 6 chiffres.'); }
  else sec('Ensemble image', 'À lire dans le tableau de variations (calcul automatique non proposé pour les quotients).');
}
/* tableau par intervalles : points = bornes ; test = signe au milieu */
function table(points, s, at, label, withValues) {
  const P=[]; points.slice().sort((a,b)=>a.v-b.v).forEach(p=>{ if (!P.length||p.v-P[P.length-1].v>1e-9) P.push(p); });
  const lines=[];
  for (let i=0;i<=P.length;i++) {
    const a=P[i-1], b=P[i], m=a&&b?(a.v+b.v)/2:a?a.v+1:b?b.v-1:0;
    lines.push($(']'+(a?rtex(a):'-\\infty')+';\\,'+(b?rtex(b):'+\\infty')+'[')+' : '+label(Math.sign(s(m))));
    if (b) { const y=at(b.v); lines.push('↳ en '+$('x='+rtex(b))+' : '+(y===null?'non définie ‖':withValues?'f ≈ '+M.fmt(y):label(Math.sign(Math.abs(s(b.v))<1e-9?0:s(b.v))))); }
  }
  return lines; }

function conditions(node) {
  const c=[];
  (function walk(n) { if (!n) return; walk(n.a); walk(n.b);
    if (n.t==='/'&&M.has(n.b)) c.push(M.tex(n.b)+'\\neq 0');
    if (n.t==='^'&&M.has(n.a)) { const e=M.has(n.b)?null:M.eval(n.b,{}); if (e===null||!Number.isInteger(e)) c.push(M.tex(n.a)+(e!==null&&e>0?'\\geq 0':'>0')); else if (e<0) c.push(M.tex(n.a)+'\\neq 0'); }
    if (n.t==='fn'&&M.has(n.a)) { const u=M.tex(n.a);
      if (n.f==='sqrt') c.push(u+'\\geq 0'); if (n.f==='ln'||n.f==='log') c.push(u+'>0');
      if (n.f==='asin'||n.f==='acos') c.push('-1\\leq '+u+'\\leq 1'); if (n.f==='tan') c.push('\\cos\\left('+u+'\\right)\\neq 0');
      if (n.f==='fact') c.push(u+'\\in\\mathbb{N}'); } })(node);
  return [...new Set(c)]; }

function general(node,sec,f,d1,d2,out) {
  const W=20, cond=conditions(node);
  // domaine observé
  const N=4000, ints=[]; let start=null, prev=-W;
  const edge=(x0,x1)=>{ const d0=isFinite(f(x0)); let lo=x0,hi=x1; for (let k=0;k<60;k++) { const m=(lo+hi)/2; if (isFinite(f(m))===d0) lo=m; else hi=m; } return (lo+hi)/2; };
  for (let i=0;i<=N;i++) { const x=-W+2*W*i/N, ok=isFinite(f(x));
    if (ok&&start===null) start=i?edge(prev,x):-Infinity;
    if (!ok&&start!==null) { ints.push([start,edge(prev,x)]); start=null; }
    prev=x; }
  if (start!==null) ints.push([start,Infinity]);
  // trous isolés (zéros d’un dénominateur) que l’échantillonnage peut manquer
  const dens=[];
  (function walk(n) { if (!n) return; walk(n.a); walk(n.b); if (n.t==='/'&&M.has(n.b)) dens.push(n.b); if (n.t==='fn'&&n.f==='tan') dens.push(M.fn('cos',n.a)); })(node);
  for (const d of dens) { const h=C.numRoots(x=>M.eval(d,{x}),-W,W); if (h.length>30) continue;
    for (const p of h) { const i=ints.findIndex(([a,b])=>p>a+1e-6&&p<b-1e-6); if (i>=0) ints.splice(i,1,[ints[i][0],p],[p,ints[i][1]]); } }
  const iv=ints.map(([a,b])=>(isFinite(a)?'\\langle '+M.fmt(a,5):']-\\infty')+';\\,'+(isFinite(b)?M.fmt(b,5)+'\\rangle':'+\\infty[')).join('\\cup ');
  sec('Domaine de définition', [cond.length?'Conditions exactes : '+cond.map($).join(' et '):'Aucune contrainte : '+$('D_f=\\mathbb{R}'),
    ...(cond.length?['Observé sur [−20 ; 20] : '+(ints.length>12?'domaine formé de nombreux intervalles.':ints.length?$(iv):'aucun point défini détecté.')]:[])],
    cond.length?'Les bornes ⟨ ⟩ sont approchées : vérifiez leur inclusion avec les conditions exactes.':null);
  if (!ints.length) return;
  // parité, périodicité
  const close=(a,b)=>(isNaN(a)&&isNaN(b))||Math.abs(a-b)<=1e-9*(1+Math.abs(a));
  const xs=Array.from({length:60},(_,i)=>0.137+i*0.211);
  const even=xs.every(x=>close(f(x),f(-x))), odd=xs.every(x=>close(f(x),-f(-x)));
  sec('Parité', even?'f semble **paire** (f(−x)=f(x) sur les points testés).':odd?'f semble **impaire** (f(−x)=−f(x) sur les points testés).':'Ni paire ni impaire (contre-exemple trouvé numériquement).', even||odd?'Test numérique : à démontrer en calculant f(−x).':null);
  const T=[Math.PI/2,Math.PI,2*Math.PI,3*Math.PI,4*Math.PI,6*Math.PI,1,2,4].find(T=>xs.every(x=>close(f(x),f(x+T))&&close(f(-x),f(-x-T))));
  sec('Périodicité', T&&M.has(node)?'f semble périodique, de période T ≈ '+M.fmt(T)+'.':'Aucune période détectée parmi les périodes usuelles testées.', 'Test numérique.');
  const inDom=x=>isFinite(f(x));
  const ends=[]; ints.forEach(([a,b])=>{ if (isFinite(a)) ends.push([a,1]); if (isFinite(b)) ends.push([b,-1]); });
  const zeros=C.numRoots(f,-W,W).filter(z=>!ends.some(e=>Math.abs(e[0]-z)<1e-6));
  sec('Zéros et intersections', [zeros.length?(zeros.length>12?zeros.length+' zéros, dont : ':'Zéros : ')+zeros.slice(0,12).map(z=>$('x\\approx '+M.fmt(z))).join(', '):'Aucun zéro détecté sur [−20 ; 20].',
    inDom(0)?'Avec (Oy) : '+$('f(0)\\approx '+M.fmt(f(0))):'f n’est pas définie en 0.'], APPROX);
  const lims=[], asym=[];
  const say=(to,L)=>$('\\lim_{x\\to '+to+'}f(x)'+(L===null?'':'\\approx '+tx(L)))+(L===null?' : non déterminée':'');
  const inf={}; if (ints[0][0]===-Infinity) lims.push(say('-\\infty',inf[-1]=C.limInf(f,-1)));
  if (ints[ints.length-1][1]===Infinity) lims.push(say('+\\infty',inf[1]=C.limInf(f,1)));
  for (const [c,s] of ends.slice(0,8)) { const L=C.limAt(f,c,s); lims.push(say(M.fmt(c,5)+(s>0?'^+':'^-'),L));
    const Ld=C.limAt(x=>Math.abs(f(x)),c,s);
    if ((L!==null&&!isFinite(L))||(L===null&&Ld===null&&Math.abs(f(c+s*1e-9))>Math.abs(f(c+s*1e-3))+5)) { const v='Verticale probable : '+$('x\\approx '+M.fmt(c,5)); if (!asym.includes(v)) asym.push(v); } }
  sec('Limites', lims.length?lims:'Domaine borné : pas de limite à l’infini.', 'Estimations numériques, sans valeur de preuve. Une limite à convergence lente reste « non déterminée ».');
  for (const s of [-1,1]) { if (!(s in inf)) continue; const L=inf[s], side=s<0?'−∞':'+∞';
    if (L!==null&&isFinite(L)) asym.push('Horizontale en '+side+' : '+$('y\\approx '+M.fmt(L,5)));
    else { const a=C.limInf(x=>f(x)/x,s); if (a!==null&&isFinite(a)&&Math.abs(a)>1e-3) { const b=C.limInf(x=>f(x)-a*x,s); if (b!==null&&isFinite(b)) asym.push('Oblique en '+side+' : '+$('y\\approx '+M.fmt(a,4)+'x+('+M.fmt(b,4)+')')); } } }
  sec('Asymptotes', asym.length?asym:'Aucune asymptote détectée.', APPROX);
  sec('Continuité', cond.length?'Les fonctions usuelles sont continues sur leur domaine. Les bords du domaine sont à examiner avec les limites ci-dessus.':'Composée de fonctions usuelles continues : f est continue sur ℝ.');
  // tableaux numériques
  const study=(g,label,title,values)=>{
    let pts=C.numRoots(x=>M.eval(g,{x}),-W,W).filter(inDom).concat(ends.map(e=>e[0]));
    pts=pts.sort((a,b)=>a-b).filter((p,i,a)=>!i||p-a[i-1]>1e-6);
    if (pts.length>14) { sec(title,'Trop de changements sur [−20 ; 20] pour un tableau lisible : utilisez le grapheur.'); return []; }
    const bounds=[-W,...pts,W], lines=[];
    for (let i=0;i<bounds.length-1;i++) { const a=bounds[i], b=bounds[i+1], m=(a+b)/2; if (!inDom(m)) continue;
      lines.push($('['+M.fmt(a,4)+';\\,'+M.fmt(b,4)+']')+' : '+label(Math.sign(M.eval(g,{x:m}))));
      if (values&&i<bounds.length-2&&inDom(b)&&!(Math.abs(f(b))>1e10)) lines.push('↳ f('+M.fmt(b,4)+') ≈ '+M.fmt(f(b))); }
    sec(title,lines,'Intervalles limités à [−20 ; 20], bornes approchées.'); return pts; };
  study(M.simplify(node), v=>v>0?'+':v<0?'−':'0','Tableau de signes de f');
  const crit=study(d1, v=>v>0?'↗ croissante':v<0?'↘ décroissante':'constante','Variations',true);
  const ext=crit.filter(inDom).map(c=>{ const a=M.eval(d1,{x:c-1e-4}), b=M.eval(d1,{x:c+1e-4}); return a*b<0?(a>0?'Maximum':'Minimum')+' local : '+$('x\\approx '+M.fmt(c))+', f ≈ '+M.fmt(f(c)):null; }).filter(Boolean);
  sec('Extremums', ext.length?ext:'Aucun extremum détecté.', APPROX);
  study(d2, v=>v>0?'∪ convexe':v<0?'∩ concave':'affine','Convexité');
  sec('Ensemble image','Non calculé automatiquement pour ce type de fonction : utilisez le tableau de variations et les limites.');
}
function tangent(node,x0) {
  const y=M.eval(node,{x:x0}), m=M.eval(M.diff(node),{x:x0});
  const h=1e-6, l=(y-M.eval(node,{x:x0-h}))/h, r=(M.eval(node,{x:x0+h})-y)/h;
  if (!isFinite(y)||!isFinite(m)||Math.abs(l-r)>1e-2*(1+Math.abs(m))) throw new Error('f n’est pas dérivable en ce point (ou n’y est pas définie).');
  return {x0,y,m}; }
M.study=study; M.tangent=tangent;
})(typeof window!=='undefined'?window:globalThis);
