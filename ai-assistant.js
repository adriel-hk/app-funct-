/* MMDJ FUNCT - MMDJ AI : assistant hors ligne (le moteur calcule), IA externe facultative */
(function (g) {
const M=g.M;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const same=(u,v)=>{ let n=0; for (const x of [0.37,0.91,1.43,2.2,3.1,-0.6,-1.7]) { const p=M.eval(u,{x}), q=M.eval(v,{x}); if (!isFinite(q)) continue; if (!isFinite(p)||Math.abs(p-q)>1e-7*(1+Math.abs(q))) return false; n++; } return n>=3; };
const clean=s=>s.trim().replace(/[?.!]+$/,'').replace(/^(la |le |l'|l’)?(fonction\s+)?/i,'').replace(/^(de\s+|d['’]\s*)/i,'').trim();
/* renvoie {lines, action?} ; lines utilise la syntaxe $formule$ */
function answer(q) {
  const t=norm(q), after=re=>{ const m=re.exec(t); return m?clean(q.normalize('NFC').slice(m.index+m[0].length)):null; };
  let m, e;
  if ((m=/(?:ma |la )?derivee de (.+?) (?:est|=|vaut) (.+)$/.exec(t))) { // correction d'une réponse
    const f=M.parse(clean(m[1])), rep=M.parse(clean(m[2])), steps=[], d=M.diff(f,'x',steps);
    if (same(rep,d)) return {lines:['✅ Votre dérivée est juste (contrôlée en plusieurs points).']};
    const hint=same(rep,f)?'Vous avez recopié f sans la dériver.':same({t:'neg',a:rep},d)?'Erreur de signe : votre réponse est l’opposé de la bonne.':'Comparez avec les règles ci-dessous.';
    return {lines:['❌ Ce n’est pas la dérivée.',hint,'Réponse attendue : $'+M.tex(d)+'$',...steps.map(s=>'• '+s)]}; }
  if ((e=after(/integr\w*\s+/))!==null && (m=/^(.*?)\s+(?:de|entre)\s+(\S+)\s+(?:a|à|et)\s+(\S+)$/i.exec(e))) {
    const f=M.parse(clean(m[1])), a=M.eval(M.parse(m[2],[]),{}), b=M.eval(M.parse(m[3],[]),{}), P=M.calc.primitive(f);
    return {lines:[...(P?['Primitive : $F(x)='+M.tex(P.F)+'$']:[]),'Valeur numérique : $\\int_{'+M.fmt(a)+'}^{'+M.fmt(b)+'}\\approx '+M.fmt(M.calc.definite(f,a,b),8)+'$']}; }
  if ((e=after(/(?:primitives?|integrale|integre[rz]?)\s+/))!==null) { const P=M.calc.primitive(M.parse(e));
    return {lines:P?['$\\int f(x)\\,dx='+M.tex(P.F)+'+C$',...P.steps.map(s=>'• '+s)]:['Je ne trouve pas de primitive avec ce moteur. Cela ne prouve pas qu’il n’en existe pas.']}; }
  if ((e=after(/(?:derivee|derive[rz]?)\s+/))!==null) { const steps=[], d=M.diff(M.parse(e),'x',steps); return {lines:['$f\'(x)='+M.tex(d)+'$',...steps.map(s=>'• '+s)]}; }
  if ((e=after(/limite\s+(?:de\s+)?/))!==null && (m=/^(.*?)\s+(?:en|quand x tend vers)\s+(\S+)$/i.exec(e))) {
    const f=M.parse(clean(m[1])), g=x=>M.eval(f,{x}), to=m[2].replace('∞','inf');
    const show=L=>L===null?'non déterminée numériquement':'$\\approx '+(L===Infinity?'+\\infty':L===-Infinity?'-\\infty':M.fmt(L,6))+'$';
    let lines; if (/inf/i.test(to)) lines=['Limite : '+show(M.calc.limInf(g,to.startsWith('-')?-1:1))];
    else { const c=M.eval(M.parse(to,[]),{}); lines=['À gauche : '+show(M.calc.limAt(g,c,-1)),'À droite : '+show(M.calc.limAt(g,c,1))]; }
    return {lines:[...lines,'Estimation numérique, pas une démonstration.']}; }
  if ((e=after(/(?:resou(?:s|dre|dez))\s+/))!==null) { const p=e.split('='); if (p.length>2) throw new Error('Une seule équation à la fois.');
    const f=M.parse('('+p[0]+')-('+(p[1]||'0')+')'), R=M.alg.toRational(f);
    if (R) { if (!R.num.length) return {lines:['Vrai pour tout x du domaine.']}; const bad=R.excl.flatMap(M.alg.roots), s=M.alg.roots(R.num).filter(z=>!bad.some(b=>Math.abs(b.v-z.v)<1e-9));
      return {lines:s.length?['Solutions réelles : '+s.map(z=>'$x'+(z.exact?'=':'')+z.tex+'$').join(' , ')]:['Aucune solution réelle.']}; }
    const s=M.calc.numRoots(x=>M.eval(f,{x}),-20,20); return {lines:[s.length?'Solutions trouvées sur [−20 ; 20] : '+s.slice(0,12).map(v=>'$x\\approx '+M.fmt(v,8)+'$').join(' , '):'Aucune solution trouvée sur [−20 ; 20].','Recherche numérique : d’autres solutions peuvent exister.']}; }
  if ((e=after(/(?:factorise[rz]?|developpe[rz]?|simplifie[rz]?)\s+/))!==null) { const n=M.parse(e,['x']), R=M.alg.toRational(n);
    if (!R) return {lines:['Forme réduite : $'+M.tex(M.simplify(n))+'$']}; const A=M.alg, fr=(p,q)=>q.length===1?p:'\\dfrac{'+p+'}{'+q+'}';
    return {lines:['Développé : $'+fr(A.ptex(R.num),A.ptex(R.den))+'$','Factorisé : $'+fr(A.factorTex(R.num),A.factorTex(R.den))+'$',...(R.excl.length?['Attention aux valeurs interdites de l’expression de départ.']:[])]}; }
  if ((e=after(/(?:etudie[rz]?|etude de)\s+/))!==null) { M.parse(e); return {lines:['J’ouvre l’étude complète.'],action:['study',e]}; }
  if ((e=after(/(?:trace[rz]?|represente[rz]?|courbe de)\s+/))!==null) { M.parse(e); return {lines:['J’ouvre le grapheur.'],action:['graph',e]}; }
  const key={affine:/affine|lineaire/,trinome:/second degre|trinome|discriminant/,limites:/limite|continu/,derivation:/deriv/,expln:/exponent|logarithme|\bln\b/,integration:/integr|primitive/,suites:/suite/,trigo:/trigo|sinus|cosinus/,proba:/proba|binomial/,matrices:/matrice|determinant|propre/,taylor:/taylor|developpement limite/,edo:/differentielle/};
  const id=Object.keys(key).find(k=>key[k].test(t));
  if (id) { const c=M.courses.find(c=>c.id===id);
    if (/exercice|entraine/.test(t)&&c.ex) { const x=M.exercise(c.ex,2); return {lines:['Exercice : '+x.q,'Indice : '+x.hint,'Répondez dans l’onglet Exercices pour une correction, ou demandez-en un autre.']}; }
    return {lines:['**'+c.title+'**',...c.body.slice(0,3).map(b=>b[0]+' : '+b[1])],action:['course',id]}; }
  return {lines:['Je n’ai pas compris. Exemples :','• dérivée de x^2*sin(x)','• primitive de x*exp(x)','• intègre x^2 de 0 à 3','• résous x^2 - 5x + 6 = 0','• limite de 1/x en +inf','• la dérivée de x^3 est 3x','• explique le second degré','• exercice sur les suites'],unknown:true}; }
/* IA externe facultative (API Groq, compatible OpenAI) */
const BASE='https://api.groq.com/openai/v1';
async function call(path,key,body) { const r=await fetch(BASE+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body)});
  if (!r.ok) throw new Error(r.status===401?'Clé refusée.':r.status===429?'Limite d’utilisation atteinte, réessayez plus tard.':'Erreur du service ('+r.status+').'); return r.json(); }
M.ai={answer, models:async key=>(await call('/models',key)).data.map(m=>m.id).sort(),
  ask:async(key,model,level,q)=>(await call('/chat/completions',key,{model,temperature:.2,messages:[{role:'system',content:'Tu es un professeur de mathématiques. Réponds en français, en texte simple, pour un élève de niveau '+level+'. Détaille les étapes. Dis clairement quand tu n’es pas sûr et ne présente jamais une approximation comme une preuve.'},{role:'user',content:q}]})).choices[0].message.content};
})(typeof window!=='undefined'?window:globalThis);
