/* MMDJ FUNCT - exercices générés, corrigés par le moteur */
(function (g) {
const M=g.M;
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), nz=(a,b)=>r(a,b)||1;
const poly=s=>M.tex(M.simplify(M.parse(s)));
const same=(u,v)=>{ let n=0; for (const x of [0.37,0.91,1.43,2.2,3.1,-0.6,-1.7]) { const p=M.eval(u,{x}), q=M.eval(v,{x}); if (!isFinite(q)) continue; if (!isFinite(p)||Math.abs(p-q)>1e-7*(1+Math.abs(q))) return false; n++; } return n>=3; };
function derivative(level) {
  const s = level===1 ? `${nz(-6,6)}*x^${r(2,4)} + ${nz(-9,9)}*x + ${r(-9,9)}`
    : level===2 ? `(${nz(-5,5)}*x + ${r(-6,6)})*(x^2 + ${r(1,7)})` : [`sin(${r(2,5)}*x)*x`,`exp(${nz(-3,3)}*x^2)`,`ln(x^2+${r(1,9)})`,`(x+${r(1,5)})/(x^2+${r(1,5)})`][r(0,3)];
  const node=M.parse(s), d=M.diff(node);
  return {q:'Calculez la dérivée de $f(x)='+poly(s)+'$', hint:level===1?'(xⁿ)′ = n·xⁿ⁻¹':level===2?'Produit : u′v + uv′':'Règle de la chaîne ou quotient',
    check:t=>same(M.parse(t),d), sol:"$f'(x)="+M.tex(d)+'$'}; }
function roots() { let a=r(-6,6), b=r(-6,6); if (a===b) b++; const s=`x^2 - (${a+b})*x + (${a*b})`;
  return {q:'Résolvez $'+poly(s)+'=0$ (séparez les deux solutions par « ; »)', hint:'Somme des racines = '+(a+b)+', produit = '+a*b,
    check:t=>{ const v=t.split(';').map(x=>M.eval(M.parse(x,[]),{})).sort((p,q)=>p-q), w=[a,b].sort((p,q)=>p-q); return v.length===2&&v.every((x,i)=>Math.abs(x-w[i])<1e-9); }, sol:'$x='+Math.min(a,b)+'$ ou $x='+Math.max(a,b)+'$'}; }
function integral(level) { const n=r(1,3), c=nz(-5,5)*(n+1), k=nz(-6,6), b=r(1,3);
  const s=`${c}*x^${n} + ${k}`, F=M.calc.primitive(M.parse(s)).F;
  const val=M.eval(F,{x:b})-M.eval(F,{x:0});
  return {q:'Calculez $\\int_0^{'+b+'} \\left('+poly(s)+'\\right)dx$', hint:'Une primitive de xⁿ est xⁿ⁺¹/(n+1)', check:t=>Math.abs(M.eval(M.parse(t,[]),{})-val)<1e-9, sol:'$F(x)='+M.tex(F)+'$, résultat : $'+M.fmt(val,10)+'$'}; }
function affine() { const a=nz(-7,7), b=r(-9,9), x1=r(-4,4), x2=x1+r(1,4);
  return {q:'Trouvez $f(x)$ affine avec $f('+x1+')='+(a*x1+b)+'$ et $f('+x2+')='+(a*x2+b)+'$', hint:'a = différence des images / différence des antécédents', check:t=>same(M.parse(t),M.parse(a+'*x+'+b)), sol:'$f(x)='+poly(a+'*x+'+b)+'$'}; }
function sequence() { const u=r(-5,9), q=r(2,3), d=nz(-6,6), n=r(4,8), geo=Math.random()<.5, v=geo?u*q**n:u+n*d;
  return {q:'Suite '+(geo?'géométrique':'arithmétique')+' : $u_0='+u+'$, '+(geo?'$q='+q:'$r='+d)+'$. Calculez $u_{'+n+'}$', hint:geo?'uₙ = u₀·qⁿ':'uₙ = u₀ + n·r', check:t=>Math.abs(M.eval(M.parse(t,[]),{})-v)<1e-9, sol:'$u_{'+n+'}='+v+'$'}; }
M.exercise=(type,level)=> type==='affine'?affine():type==='sequence'?sequence():type==='roots'?roots():type==='integral'?integral(level):derivative(level);
})(typeof window!=='undefined'?window:globalThis);
