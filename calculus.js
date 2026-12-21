/* MMDJ FUNCT - intégration, recherche numérique, limites */
(function (g) {
'use strict';
const M=g.M, {op,fn,num,V}=M;
const has=n=>M.has(n,'x'), S=n=>M.simplify(n);
const mul=(a,b)=>op('*',a,b), div=(a,b)=>op('/',a,b), add=(a,b)=>op('+',a,b), sub=(a,b)=>op('-',a,b), pw=(a,b)=>op('^',a,b);
const isConst=n=>!has(n);
function linear(u) { // coefficient a si u = a·x + b
  const d=M.diff(u); return isConst(d) && M.eval(d,{a:1})!==0 ? d : null; }
const TABLE = {
  sin:u=>({t:'neg',a:fn('cos',u)}), cos:u=>fn('sin',u), exp:u=>fn('exp',u),
  sinh:u=>fn('cosh',u), cosh:u=>fn('sinh',u), tanh:u=>fn('ln',fn('cosh',u)),
  tan:u=>({t:'neg',a:fn('ln',fn('abs',fn('cos',u)))}),
  ln:u=>sub(mul(u,fn('ln',u)),u), log:u=>div(sub(mul(u,fn('ln',u)),u),fn('ln',num(10))),
  sqrt:u=>div(mul(num(2),pw(u,div(num(3),num(2)))),num(3)),
  atan:u=>sub(mul(u,fn('atan',u)),div(fn('ln',add(pw(u,num(2)),num(1))),num(2))),
  asin:u=>add(mul(u,fn('asin',u)),fn('sqrt',sub(num(1),pw(u,num(2))))),
  abs:u=>div(mul(u,fn('abs',u)),num(2))
};
function ratio(a,b) { // a/b constant ? (test numérique ; le résultat final est re-vérifié)
  let k=null, n=0;
  for (const x of [0.317,0.743,1.291,1.877,2.531,-0.613,-1.409]) {
    const p=M.eval(a,{x,a:1.3}), q=M.eval(b,{x,a:1.3});
    if (!isFinite(p)||!isFinite(q)||Math.abs(q)<1e-9) continue;
    const r=p/q; if (k===null) k=r; else if (Math.abs(r-k)>1e-9*(1+Math.abs(k))) return null; n++; }
  return n>=3 ? k : null; }
function factors(n, out, inv) {
  if (n.t==='*') { factors(n.a,out,inv); factors(n.b,out,inv); }
  else if (n.t==='/') { factors(n.a,out,inv); factors(n.b,out,!inv); }
  else if (n.t==='neg') { out.push({f:num(-1),inv}); factors(n.a,out,inv); }
  else out.push({f:n,inv});
  return out; }
const prod = l => l.length ? l.map(x=>x.inv?div(num(1),x.f):x.f).reduce(mul) : num(1);
function integ(n, steps, depth) {
  const note=s=>{ if (!steps.includes(s)) steps.push(s); };
  if (depth>6) return null;
  if (!has(n)) return mul(n,V('x'));
  if (n.t==='var') return div(pw(n,num(2)),num(2));
  if (n.t==='+'||n.t==='-') { const a=integ(n.a,steps,depth), b=integ(n.b,steps,depth); note('Linéarité : on intègre terme à terme'); return a&&b?op(n.t,a,b):null; }
  if (n.t==='neg') { const a=integ(n.a,steps,depth); return a&&{t:'neg',a}; }
  const fs=factors(n,[],false), cst=fs.filter(x=>!has(x.f)), vr=fs.filter(x=>has(x.f));
  if (cst.length) { const r=integ(S(prod(vr)),steps,depth+1); if (r) { note('La constante sort de l’intégrale'); return mul(prod(cst),r); } }
  // formes de base avec u = ax+b
  if (n.t==='fn' && TABLE[n.f]) { const k=linear(n.a); if (k) { note('Primitive usuelle de '+n.f+(n.a.t==='var'?'':', puis division par le coefficient de x')); return div(TABLE[n.f](n.a),k); } }
  let u=null, e=null;
  if (n.t==='^'&&!has(n.b)) { u=n.a; e=M.eval(n.b,{a:1}); }
  else if (n.t==='/'&&!has(n.a)&&n.b.t==='^'&&!has(n.b.b)) { u=n.b.a; e=-M.eval(n.b.b,{a:1}); }
  else if (n.t==='/'&&!has(n.a)) { u=n.b; e=-1; }
  if (u) { const k=linear(u), c=n.t==='/'?n.a:num(1);
    if (k) { note('Puissance : ∫uⁿ = uⁿ⁺¹/(n+1), et ∫1/u = ln|u|');
      return e===-1 ? mul(c,div(fn('ln',fn('abs',u)),k)) : mul(c,div(pw(u,num(e+1)),mul(num(e+1),k))); }
    if (e===-1) { const R=M.alg.toRational(u); if (R && R.num.length===3 && M.alg.zero(R.num[1]) && R.den.length===1) {
      const p=M.alg.val(R.num[2]), q=M.alg.val(R.num[0]);
      if (p>0&&q>0) { note('Forme ∫1/(x²+m²) = arctan(x/m)/m'); const m=S(fn('sqrt',num(q/p))); return mul(c,div(fn('atan',div(V('x'),m)),mul(num(p),m))); } } } }
  if (n.t==='^'&&!has(n.a)) { const k=linear(n.b); if (k) { note('∫a^u = a^u / (u′·ln a)'); return div(n,mul(k,fn('ln',n.a))); } }
  // changement de variable : c·u'·g(u)
  for (let i=0;i<vr.length;i++) {
    const F=vr[i], others=prod(vr.filter((_,j)=>j!==i).concat(cst));
    let inner=null, prim=null;
    if (!F.inv && F.f.t==='fn' && F.f.a.t!=='var' && TABLE[F.f.f]) { inner=F.f.a; prim=()=>TABLE[F.f.f](inner); }
    else { let w=F.f, p=1; if (w.t==='^'&&!has(w.b)) { p=M.eval(w.b,{a:1}); w=w.a; } if (F.inv) p=-p;
      if (w.t!=='var') { inner=w; prim=()=> p===-1 ? fn('ln',fn('abs',w)) : div(pw(w,num(p+1)),num(p+1)); } }
    if (!inner || inner.t==='var') continue;
    const k=ratio(others, M.diff(inner));
    if (k!==null) { note('Changement de variable u = expression intérieure (on reconnaît u′)'); return mul(num(k),prim()); }
  }
  // intégration par parties : xⁿ·(exp|sin|cos|ln)
  if (vr.length===2 && !vr[0].inv && !vr[1].inv) {
    const isPow=f=>f.t==='var'||(f.t==='^'&&f.a.t==='var'&&f.b.t==='num'&&Number.isInteger(f.b.v)&&f.b.v>0);
    const P=vr.find(x=>isPow(x.f)), T=vr.find(x=>x!==P);
    if (P&&T&&T.f.t==='fn') {
      if (T.f.f==='ln' && T.f.a.t==='var') { const d=(P.f.t==='var'?1:P.f.b.v)+1; note('Intégration par parties : u = ln x, v′ = xⁿ');
        return mul(prod(cst), sub(div(mul(pw(V('x'),num(d)),T.f),num(d)), div(pw(V('x'),num(d)),num(d*d)))); }
      if (/^(exp|sin|cos|sinh|cosh)$/.test(T.f.f) && linear(T.f.a)) { note('Intégration par parties : ∫u·v′ = u·v − ∫u′·v');
        const v=integ(T.f,steps,depth+1), rest=integ(S(mul(M.diff(P.f),v)),steps,depth+1);
        if (rest) return mul(prod(cst), sub(mul(P.f,v),rest)); }
    }
  }
  return null; }
/* Résultat accepté uniquement si sa dérivée redonne f en des points de contrôle */
function primitive(node) {
  const steps=[], f=S(node);
  let F; try { F=integ(f,steps,0); if (!F) return null; F=S(F); } catch(e) { return null; }
  const d=M.diff(F); let n=0;
  for (const x of [-7.3,-2.9,-1.37,-0.61,-0.23,0.19,0.47,0.83,1.31,2.17,3.9,8.1]) {
    const p=M.eval(node,{x,a:1.3}), q=M.eval(d,{x,a:1.3});
    if (!isFinite(p)||Math.abs(p)>1e8) continue;
    if (!isFinite(q)||Math.abs(p-q)>1e-6*(1+Math.abs(p))) return null; n++; }
  return n>=2 ? {F,steps} : null; }

/* Simpson adaptatif */
function integrate(f,a,b) {
  if (a===b) return 0; if (a>b) return -integrate(f,b,a);
  for (let i=0;i<=2000;i++) { const y=f(a+(b-a)*i/2000); if (!isFinite(y)||Math.abs(y)>1e8) throw new Error('f n’est pas définie (ou n’est pas bornée) sur tout l’intervalle : intégrale impropre, non calculée.'); }
  let calls=0;
  const s=(a,fa,b,fb)=>{ const m=(a+b)/2, fm=f(m); return {m,fm,v:(b-a)/6*(fa+4*fm+fb)}; };
  function rec(a,fa,b,fb,w,eps,d) { const l=s(a,fa,w.m,w.fm), r=s(w.m,w.fm,b,fb), delta=l.v+r.v-w.v;
    if (++calls>2e5 || !isFinite(delta)) throw new Error('L’intégrale numérique ne converge pas.');
    if (d>40 || (d>4&&Math.abs(delta)<=15*Math.max(eps,1e-13*Math.abs(l.v+r.v)+1e-16))) return l.v+r.v+delta/15;
    return rec(a,fa,w.m,w.fm,l,eps/2,d+1)+rec(w.m,w.fm,b,fb,r,eps/2,d+1); }
  let total=0; const N=20, h=(b-a)/N;
  for (let i=0;i<N;i++) { const x=a+i*h, y=i===N-1?b:x+h, fa=f(x), fb=f(y); total+=rec(x,fa,y,fb,s(x,fa,y,fb),1e-11,0); }
  return total; }
/* Intégrale définie avec refus des singularités (dénominateurs, tan, ln) */
function definite(node,a,b) {
  const lo=Math.min(a,b), hi=Math.max(a,b), danger=[];
  (function walk(n) { if (!n) return; walk(n.a); walk(n.b);
    if (n.t==='/'&&has(n.b)) danger.push(n.b);
    if (n.t==='^'&&has(n.a)&&!has(n.b)&&M.eval(n.b,{})<0) danger.push(n.a);
    if (n.t==='fn'&&n.f==='tan') danger.push(fn('cos',n.a));
    if (n.t==='fn'&&(n.f==='ln'||n.f==='log')) danger.push(n.a); })(node);
  for (const d of danger) { const g=x=>M.eval(d,{x});
    if (numRoots(g,lo,hi).length || Math.abs(g(lo))<1e-12 || Math.abs(g(hi))<1e-12) throw new Error('Singularité dans l’intervalle : intégrale impropre, non calculée.'); }
  return integrate(x=>M.eval(node,{x}),a,b); }
/* Racines numériques (changements de signe et contacts) */
function numRoots(f,a,b,N) {
  N=N||4000; const out=[], h=(b-a)/N;
  const push=x=>{ if (!out.some(r=>Math.abs(r-x)<h*1.5)) out.push(Math.abs(x)<1e-10?0:x); };
  let x0=a, y0=f(a), before=f(a-h);
  for (let i=1;i<=N;i++) { const x=a+i*h, y=f(x);
    if (y0===0) { if (y!==0&&before!==0) push(x0); }
    else if (isFinite(y0)&&isFinite(y)&&y0*y<0) { let lo=x0,hi=x,ylo=y0; for (let k=0;k<80;k++) { const m=(lo+hi)/2, ym=f(m); if (ylo*ym<=0) hi=m; else { lo=m; ylo=ym; } }
      const r=(lo+hi)/2; if (Math.abs(f(r))<1e-6*(1+Math.abs(y0)+Math.abs(y))) push(r); }
    else if (i<N && isFinite(y)&&isFinite(y0)) { const yn=f(x+h);
      if (Math.abs(y)<Math.abs(y0)&&Math.abs(y)<=Math.abs(yn)&&y0*yn>0) { let lo=x-h,hi=x+h; for (let k=0;k<100;k++) { const m1=lo+(hi-lo)/3, m2=hi-(hi-lo)/3; if (Math.abs(f(m1))<Math.abs(f(m2))) hi=m2; else lo=m1; } if (Math.abs(f(lo))<1e-9) push(lo); } }
    before=y0; x0=x; y0=y; }
  return out.sort((p,q)=>p-q); }
/* Limite estimée : renvoie null dès que la convergence n’est pas nette */
function estimate(seq) {
  if (seq.some(v=>!isFinite(v))) return null;
  const last=seq.slice(-3);
  if (last.every(v=>Math.abs(v)>1e4) && Math.sign(last[0])===Math.sign(last[2]) && Math.abs(last[2])>Math.abs(last[1])*5 && Math.abs(last[1])>Math.abs(last[0])*5) return last[2]>0?Infinity:-Infinity;
  const [p,q,r]=last, tol=1e-4*(1+Math.abs(r));
  return Math.abs(r-q)<tol && Math.abs(q-p)<tol*10 ? (Math.abs(r)<1e-4?0:r) : null; }
const limInf=(f,s)=>estimate([1e2,1e3,1e4,1e5,1e6,1e7].map(x=>f(s*x)));
const limAt=(f,c,s)=>estimate([1e-3,1e-4,1e-5,1e-6,1e-7,1e-8,1e-9].map(h=>f(c+s*h*Math.max(1,Math.abs(c)))));
M.calc={primitive,integrate,definite,numRoots,limInf,limAt};
})(typeof window!=='undefined'?window:globalThis);
