/* MMDJ FUNCT - moteur : analyse syntaxique, simplification, évaluation, dérivation */
(function (g) {
'use strict';
const M = g.M = g.M || {};
const FN = {sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,
  sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,exp:Math.exp,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs};
const ALIAS = {arcsin:'asin',arccos:'acos',arctan:'atan',sh:'sinh',ch:'cosh',th:'tanh',racine:'sqrt',tg:'tan'};
const num = v => ({t:'num',v}), V = n => ({t:'var',n}), op = (t,a,b) => ({t,a,b}), fn = (f,a) => ({t:'fn',f,a});
M.num = num; M.V = V; M.op = op; M.fn = fn; M.FN = FN;

M.parse = function (src, vars) {
  vars = vars || ['x','a'];
  let s = String(src).replace(/^\s*(?:[a-zA-Z]\s*\(\s*x\s*\)|y)\s*=/, '')
    .replace(/(\d),(\d)/g,'$1.$2').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/')
    .replace(/²/g,'^2').replace(/³/g,'^3').replace(/π/g,' pi ').replace(/√/g,' sqrt ').replace(/\*\*/g,'^');
  const tok = [], words = Object.keys(FN).concat(Object.keys(ALIAS), ['pi','e'], vars).sort((a,b)=>b.length-a.length);
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (m) { tok.push({k:'n',v:parseFloat(m[0])}); i += m[0].length; continue; }
    if (/[a-zA-Z]/.test(c)) {
      const w = words.find(w => s.slice(i, i+w.length).toLowerCase() === w);
      if (!w) throw new Error('Nom inconnu : « ' + s.slice(i).match(/^[a-zA-Z]+/)[0] + ' »');
      const r = ALIAS[w] || w;
      tok.push(FN[r] ? {k:'f',v:r} : (w==='pi'||w==='e') ? {k:'c',v:w} : {k:'v',v:w}); i += w.length; continue;
    }
    if ('+-*/^()|!'.includes(c)) { tok.push({k:c}); i++; continue; }
    throw new Error('Caractère non reconnu : « ' + c + ' »');
  }
  let p = 0, bars = 0;
  const peek = () => tok[p] && tok[p].k;
  const need = k => { if (peek() !== k) throw new Error('Il manque « ' + k + ' »'); p++; };
  function expr() { let n = term(); while (peek()==='+'||peek()==='-') { const k = tok[p++].k; n = op(k,n,term()); } return n; }
  function term() {
    let n = unary();
    for (;;) {
      const k = peek();
      if (k==='*'||k==='/') { p++; n = op(k,n,unary()); }
      else if (k==='n'||k==='c'||k==='v'||k==='f'||k==='('||(k==='|'&&!bars)) n = op('*',n,power());
      else return n;
    }
  }
  function unary() { if (peek()==='-') { p++; return {t:'neg',a:unary()}; } if (peek()==='+') { p++; return unary(); } return power(); }
  function power() { let n = postfix(); if (peek()==='^') { p++; n = op('^',n,unary()); } return n; }
  function postfix() { let n = atom(); while (peek()==='!') { p++; n = fn('fact',n); } return n; }
  function atom() {
    const t = tok[p++];
    if (!t) throw new Error('Expression incomplète');
    if (t.k==='n') return num(t.v);
    if (t.k==='c') return {t:'const',n:t.v};
    if (t.k==='v') return V(t.v);
    if (t.k==='(') { const n = expr(); need(')'); return n; }
    if (t.k==='|') { bars++; const n = expr(); need('|'); bars--; return fn('abs',n); }
    if (t.k==='f') {
      if (peek()==='^') { p++; const k = atom(); const a = arg(); return op('^', fn(t.v,a), k); }
      return fn(t.v, arg());
    }
    throw new Error('Symbole inattendu : « ' + t.k + ' »');
  }
  function arg() {
    if (peek()==='(') { p++; const n = expr(); need(')'); return n; }
    let n = power(); while (peek()==='v') n = op('*',n,power()); return n;
  }
  const out = expr();
  if (p < tok.length) throw new Error('Expression mal formée près de « ' + tok[p].k + ' »');
  return out;
};

const fact = n => { if (n<0 || !Number.isInteger(n) || n>170) return NaN; let r=1; for (let i=2;i<=n;i++) r*=i; return r; };
M.eval = function ev(n, env, deg) {
  switch (n.t) {
    case 'num': return n.v;
    case 'const': return n.n==='pi' ? Math.PI : Math.E;
    case 'var': return env[n.n];
    case 'neg': return -ev(n.a,env,deg);
    case '+': return ev(n.a,env,deg)+ev(n.b,env,deg);
    case '-': return ev(n.a,env,deg)-ev(n.b,env,deg);
    case '*': return ev(n.a,env,deg)*ev(n.b,env,deg);
    case '/': { const d = ev(n.b,env,deg); return d===0 ? NaN : ev(n.a,env,deg)/d; }
    case '^': { const a = ev(n.a,env,deg), b = ev(n.b,env,deg); return (a===0&&b<0) ? NaN : Math.pow(a,b); }
    case 'fn': {
      let v = ev(n.a,env,deg);
      if (n.f==='fact') return fact(v);
      if (deg && /^(sin|cos|tan)$/.test(n.f)) v = v*Math.PI/180;
      if ((n.f==='ln'||n.f==='log') && v<=0) return NaN;
      if (n.f==='tan' && Math.abs(Math.cos(v))<1e-15) return NaN;
      const r = FN[n.f](v);
      return deg && /^(asin|acos|atan)$/.test(n.f) ? r*180/Math.PI : r;
    }
  }
};

M.has = (n,v) => !n ? false : n.t==='var' ? (!v || n.n===v) : M.has(n.a,v) || M.has(n.b,v);
M.key = n => n.t==='num' ? String(n.v) : n.t==='var'||n.t==='const' ? n.n : n.t==='fn' ? n.f+'('+M.key(n.a)+')' : n.t+'('+M.key(n.a)+(n.b?','+M.key(n.b):'')+')';

/* Simplification : somme de termes (coefficient × puissances) */
const isN = (n,v) => n.t==='num' && (v===undefined || n.v===v);
function split(n) { // -> [coef, {key:[base,exp]}]
  let c = 1; const fac = new Map();
  (function walk(x, e) {
    if (x.t==='num' && Number.isInteger(e) && !(x.v===0 && e<0)) {
      if (e>0 || Number.isInteger(x.v)) { c *= Math.pow(x.v,e); return; }
    }
    if (x.t==='neg') { if (Number.isInteger(e)) { if (e%2) c=-c; return walk(x.a,e); } }
    if (x.t==='*' && Number.isInteger(e)) { walk(x.a,e); walk(x.b,e); return; }
    if (x.t==='/' && Number.isInteger(e)) { walk(x.a,e); walk(x.b,-e); return; }
    if (x.t==='^' && x.b.t==='num' && Number.isInteger(x.b.v) && Number.isInteger(e)) return walk(x.a, e*x.b.v);
    const k = M.key(x), cur = fac.get(k);
    if (cur) cur[1] += e; else fac.set(k,[x,e]);
  })(n, 1);
  return [c, fac];
}
function build(c, fac) {
  if (c===0) return num(0);
  let top = [], bot = [];
  const list = [...fac.values()].filter(f=>f[1]!==0).sort((p,q)=>rank(p[0])-rank(q[0]));
  for (const [b,e] of list) (e>0?top:bot).push(Math.abs(e)===1 ? b : op('^',b,num(Math.abs(e))));
  // coefficient fractionnaire simple
  let cn = c, cd = 1;
  for (let d=1; d<=1000; d++) if (Math.abs(c*d-Math.round(c*d))<1e-12) { cn = Math.round(c*d); cd = d; break; }
  const neg = cn<0; cn = Math.abs(cn);
  if (cd!==1) bot.unshift(num(cd));
  if (cn!==1 || !top.length) top.unshift(num(cn));
  const prod = l => l.reduce((a,b)=>op('*',a,b));
  let r = prod(top); if (bot.length) r = op('/', r, prod(bot));
  return neg ? (isN(r) ? num(-r.v) : {t:'neg',a:r}) : r;
}
const rank = n => n.t==='num'?0 : n.t==='const'?1 : n.t==='var'?2 : n.t==='^'?rank(n.a) : n.t==='fn'?3 : 4;
const degree = fac => [...fac.values()].reduce((s,[b,e])=>s+(b.t==='var'&&b.n==='x'?e:0),0);
M.simplify = function simp(n) {
  switch (n.t) {
    case 'num': case 'var': case 'const': return n;
    case 'fn': {
      const a = simp(n.a);
      if (isN(a,0) && /^(sin|tan|asin|atan|sinh|tanh|sqrt|cbrt|abs)$/.test(n.f)) return num(0);
      if (isN(a,0) && /^(cos|cosh|exp)$/.test(n.f)) return num(1);
      if ((n.f==='ln'||n.f==='log') && isN(a,1)) return num(0);
      if (n.f==='ln' && a.t==='const' && a.n==='e') return num(1);
      if (n.f==='sqrt' && isN(a) && a.v>=0 && Number.isInteger(Math.sqrt(a.v))) return num(Math.sqrt(a.v));
      return fn(n.f,a);
    }
    case 'neg': case '*': case '/': {
      const x = n.t==='neg' ? {t:'neg',a:simp(n.a)} : op(n.t, simp(n.a), simp(n.b));
      if (x.t==='/' && isN(x.b,0)) return x;
      return build(...split(x));
    }
    case '^': {
      const a = simp(n.a), b = simp(n.b);
      if (isN(b,1)) return a;
      if (isN(b,0)) return num(1);
      if (isN(a,1)) return num(1);
      if (isN(a) && isN(b) && Number.isInteger(b.v) && Number.isInteger(a.v) && !(a.v===0&&b.v<0) && Math.abs(Math.pow(a.v,b.v))<1e12)
        return b.v>0 ? num(Math.pow(a.v,b.v)) : build(...split(op('^',a,b)));
      if (isN(b) && Number.isInteger(b.v)) return build(...split(op('^',a,b)));
      return op('^',a,b);
    }
    case '+': case '-': {
      const terms = new Map(); let other = 0;
      (function walk(x,s) {
        if (x.t==='+') { walk(x.a,s); walk(x.b,s); return; }
        if (x.t==='-') { walk(x.a,s); walk(x.b,-s); return; }
        if (x.t==='neg') return walk(x.a,-s);
        const y = simp(x);
        if (y.t==='+'||y.t==='-') return walk(y,s);
        if (y.t==='neg') return walk(y.a,-s);
        const [c,fac] = split(y);
        const k = [...fac.entries()].filter(e=>e[1][1]).map(([k,v])=>k+'^'+v[1]).sort().join('*');
        if (!k) { other += s*c; return; }
        const t = terms.get(k); if (t) t.c += s*c; else terms.set(k,{c:s*c,fac});
      })(n,1);
      const list = [...terms.values()].filter(t=>Math.abs(t.c)>1e-12).sort((p,q)=>degree(q.fac)-degree(p.fac));
      const parts = list.map(t=>build(t.c,t.fac));
      if (Math.abs(other)>1e-12) parts.push(build(other,new Map()));
      if (!parts.length) return num(0);
      return parts.reduce((a,b)=> b.t==='neg' ? op('-',a,b.a) : (isN(b)&&b.v<0) ? op('-',a,num(-b.v)) : op('+',a,b));
    }
  }
};

/* Dérivation */
M.diff = function (node, v, steps) {
  v = v || 'x';
  const log = s => { if (steps && !steps.includes(s)) steps.push(s); };
  const N = num, mul=(a,b)=>op('*',a,b), add=(a,b)=>op('+',a,b), sub=(a,b)=>op('-',a,b), div=(a,b)=>op('/',a,b), pw=(a,b)=>op('^',a,b);
  function d(n) {
    if (!M.has(n,v)) return N(0);
    switch (n.t) {
      case 'var': return N(1);
      case 'neg': return {t:'neg',a:d(n.a)};
      case '+': log("Somme : (u + v)' = u' + v'"); return add(d(n.a),d(n.b));
      case '-': log("Différence : (u − v)' = u' − v'"); return sub(d(n.a),d(n.b));
      case '*':
        if (!M.has(n.a,v)) { log("Constante : (k·u)' = k·u'"); return mul(n.a,d(n.b)); }
        if (!M.has(n.b,v)) { log("Constante : (k·u)' = k·u'"); return mul(n.b,d(n.a)); }
        log("Produit : (u·v)' = u'v + uv'"); return add(mul(d(n.a),n.b), mul(n.a,d(n.b)));
      case '/':
        if (!M.has(n.b,v)) return div(d(n.a),n.b);
        log("Quotient : (u/v)' = (u'v − uv') / v²");
        return div(sub(mul(d(n.a),n.b), mul(n.a,d(n.b))), pw(n.b,N(2)));
      case '^':
        if (!M.has(n.b,v)) { log("Puissance : (uⁿ)' = n·uⁿ⁻¹·u'"); return mul(mul(n.b, pw(n.a, M.simplify(sub(n.b,N(1))))), d(n.a)); }
        if (!M.has(n.a,v)) { log("Exponentielle : (aᵘ)' = aᵘ·ln(a)·u'"); return mul(mul(n, fn('ln',n.a)), d(n.b)); }
        log("Cas général : (uᵛ)' = uᵛ·(v'·ln u + v·u'/u)");
        return mul(n, add(mul(d(n.b),fn('ln',n.a)), div(mul(n.b,d(n.a)),n.a)));
      case 'fn': {
        const u = n.a, du = d(u), sq = pw(u,N(2));
        if (u.t!=='var') log("Composée (règle de la chaîne) : (g∘u)' = g'(u)·u'");
        log('Dérivée usuelle de ' + n.f);
        const R = {
          sin:()=>mul(fn('cos',u),du), cos:()=>{return {t:'neg',a:mul(fn('sin',u),du)};},
          tan:()=>div(du,pw(fn('cos',u),N(2))), exp:()=>mul(n,du), ln:()=>div(du,u),
          log:()=>div(du,mul(u,fn('ln',N(10)))), sqrt:()=>div(du,mul(N(2),n)),
          cbrt:()=>div(du,mul(N(3),pw(n,N(2)))), abs:()=>div(mul(u,du),n),
          asin:()=>div(du,fn('sqrt',sub(N(1),sq))), acos:()=>{return {t:'neg',a:div(du,fn('sqrt',sub(N(1),sq)))};},
          atan:()=>div(du,add(sq,N(1))), sinh:()=>mul(fn('cosh',u),du), cosh:()=>mul(fn('sinh',u),du),
          tanh:()=>div(du,pw(fn('cosh',u),N(2)))
        };
        if (!R[n.f]) throw new Error('Dérivée non prise en charge : ' + n.f);
        return R[n.f]();
      }
    }
  }
  return M.simplify(d(node));
};

/* Affichage */
const P = n => n.t==='+'||n.t==='-'?1 : n.t==='*'||n.t==='/'?2 : n.t==='neg'?1.5 : n.t==='^'?3 : (n.t==='num'&&n.v<0)?1.5 : 4;
M.fmt = (v, p) => { p=p||6; if (!isFinite(v)) return v>0?'+∞':v<0?'−∞':'indéfini'; if (Math.abs(v)<1e-12) return '0'; return String(Number(v.toPrecision(p))); };
M.tex = function tex(n) {
  const w = (c,min) => P(c)<min ? '\\left('+tex(c)+'\\right)' : tex(c);
  switch (n.t) {
    case 'num': return String(Number(n.v.toPrecision(12)));
    case 'var': return n.n;
    case 'const': return n.n==='pi'?'\\pi':'e';
    case 'neg': return '-'+w(n.a,2);
    case '+': return tex(n.a)+'+'+tex(n.b);
    case '-': return tex(n.a)+'-'+w(n.b,2);
    case '*': { const a=w(n.a,1.6), b=w(n.b,2); return a+(/^[\d-]/.test(b)?'\\cdot ':'\\,')+b; }
    case '/': return '\\dfrac{'+tex(n.a)+'}{'+tex(n.b)+'}';
    case '^': return (n.a.t==='fn'&&n.a.f!=='abs' ? '\\left('+tex(n.a)+'\\right)' : w(n.a,4))+'^{'+tex(n.b)+'}';
    case 'fn':
      if (n.f==='sqrt') return '\\sqrt{'+tex(n.a)+'}';
      if (n.f==='cbrt') return '\\sqrt[3]{'+tex(n.a)+'}';
      if (n.f==='abs') return '\\left|'+tex(n.a)+'\\right|';
      if (n.f==='exp') return 'e^{'+tex(n.a)+'}';
      if (n.f==='fact') return w(n.a,4)+'!';
      return (/^(sin|cos|tan|ln|log|sinh|cosh|tanh)$/.test(n.f)?'\\'+n.f:'\\operatorname{'+n.f+'}')+'\\left('+tex(n.a)+'\\right)';
  }
};
if (typeof module!=='undefined') module.exports = M;
})(typeof window!=='undefined'?window:globalThis);
