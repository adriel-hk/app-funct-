/* MMDJ FUNCT - algèbre exacte : fractions BigInt, polynômes, racines, matrices */
(function (g) {
'use strict';
const M = g.M;
const abs = a => a<0n?-a:a, gcd = (a,b) => { a=abs(a); b=abs(b); while (b) [a,b]=[b,a%b]; return a; };
function Q(n,d) { d = d===undefined?1n:d; if (d===0n) throw new Error('Division par zéro'); if (d<0n) { n=-n; d=-d; } const k = gcd(n,d)||1n; return {n:n/k,d:d/k}; }
const add=(a,b)=>Q(a.n*b.d+b.n*a.d,a.d*b.d), neg=a=>({n:-a.n,d:a.d}), sub=(a,b)=>add(a,neg(b)), mul=(a,b)=>Q(a.n*b.n,a.d*b.d),
  div=(a,b)=>Q(a.n*b.d,a.d*b.n), zero=a=>a.n===0n, sign=a=>a.n>0n?1:a.n<0n?-1:0, val=a=>Number(a.n)/Number(a.d), cmp=(a,b)=>sign(sub(a,b));
function fromNum(v) { // décimal -> fraction exacte
  const m = /^(-?\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(v));
  if (!m) throw new Error('Nombre non représentable');
  const dec = m[2]||'', e = Number(m[3]||0) - dec.length;
  const n = BigInt(m[1]+dec);
  return e>=0 ? Q(n*10n**BigInt(e)) : Q(n,10n**BigInt(-e));
}
Q.parse = s => { s=String(s).trim().replace(',','.'); const p=s.split('/'); if (!/^-?\d+(\.\d+)?(\/-?\d+(\.\d+)?)?$/.test(s)) throw new Error('Nombre invalide : '+s); const a=fromNum(Number(p[0])); return p[1]?div(a,fromNum(Number(p[1]))):a; };
Q.tex = a => a.d===1n ? String(a.n) : (a.n<0n?'-':'')+'\\frac{'+abs(a.n)+'}{'+a.d+'}';

/* polynômes : tableau de coefficients, indice = degré */
const trim = p => { while (p.length && zero(p[p.length-1])) p.pop(); return p; };
const padd=(p,q)=>{ const r=[]; for (let i=0;i<Math.max(p.length,q.length);i++) r.push(add(p[i]||Q(0n),q[i]||Q(0n))); return trim(r); };
const pscale=(p,k)=>trim(p.map(c=>mul(c,k)));
const pmul=(p,q)=>{ if (!p.length||!q.length) return []; if (p.length+q.length>60) throw new Error('Degré trop élevé'); const r=Array(p.length+q.length-1).fill(Q(0n)); p.forEach((a,i)=>q.forEach((b,j)=>r[i+j]=add(r[i+j],mul(a,b)))); return trim(r); };
function pdivmod(p,q) { let r=p.slice(); const out=Array(Math.max(p.length-q.length+1,0)).fill(Q(0n));
  while (r.length>=q.length && r.length) { const k=r.length-q.length, c=div(r[r.length-1],q[q.length-1]); out[k]=c; r=padd(r, pscale(Array(k).fill(Q(0n)).concat(q), neg(c))); }
  return [trim(out), r]; }
const pgcd=(p,q)=>{ while (q.length) [p,q]=[q,pdivmod(p,q)[1]]; return p.length?pscale(p,div(Q(1n),p[p.length-1])):p; };
const pder=p=>trim(p.slice(1).map((c,i)=>mul(c,Q(BigInt(i+1)))));
const pevalQ=(p,x)=>p.reduceRight((s,c)=>add(mul(s,x),c),Q(0n));
const peval=(p,x)=>p.reduceRight((s,c)=>s*x+val(c),0);

/* AST -> fraction rationnelle {num, den, excl:[polynômes interdits]} ; null sinon */
function toRational(node) {
  const excl=[], one=[Q(1n)];
  function go(n) {
    switch (n.t) {
      case 'num': return [trim([fromNum(n.v)]), one];
      case 'var': return n.n==='x' ? [[Q(0n),Q(1n)], one] : null;
      case 'neg': { const a=go(n.a); return a && [pscale(a[0],Q(-1n)),a[1]]; }
      case '+': case '-': case '*': case '/': {
        const a=go(n.a), b=go(n.b); if (!a||!b) return null;
        if (n.t==='*') return [pmul(a[0],b[0]), pmul(a[1],b[1])];
        if (n.t==='/') { if (!b[0].length) throw new Error('Division par zéro'); excl.push(b[0]); return [pmul(a[0],b[1]), pmul(a[1],b[0])]; }
        const s=pmul(b[0],a[1]);
        const den = a[1].length===1&&b[1].length===1 ? pmul(a[1],b[1]) : pmul(a[1],b[1]);
        return [padd(pmul(a[0],b[1]), n.t==='+'?s:pscale(s,Q(-1n))), den];
      }
      case '^': {
        const a=go(n.a), e=M.simplify(n.b);
        const k = e.t==='num'?e.v : e.t==='neg'&&e.a.t==='num'?-e.a.v : null;
        if (!a || k===null || !Number.isInteger(k) || Math.abs(k)>30) return null;
        let [p,q]=a; if (k<0) { if (!p.length) return null; excl.push(p); [p,q]=[q,p]; }
        let rp=one, rq=one; for (let i=0;i<Math.abs(k);i++) { rp=pmul(rp,p); rq=pmul(rq,q); }
        return [rp,rq];
      }
      default: return null;
    }
  }
  const r=go(node); if (!r) return null;
  const G = pgcd(r[0].slice(), r[1].slice());
  let num = pdivmod(r[0],G)[0], den = pdivmod(r[1],G)[0];
  const lead = den[den.length-1];
  num = pscale(num, div(Q(1n),lead)); den = pscale(den, div(Q(1n),lead));
  return {num, den, excl};
}

/* Racines réelles : exactes (rationnelles, degré 2) sinon Sturm + dichotomie */
function isqrt(n) { if (n<2n) return n; let x=n, y=(x+1n)/2n; while (y<x) { x=y; y=(x+n/x)/2n; } return x; }
function divisors(n) { n=Math.abs(n); const d=[]; for (let i=1;i*i<=n;i++) if (n%i===0) { d.push(i); if (i*i!==n) d.push(n/i); } return d; }
const intCoefs = p => { const L=p.reduce((l,c)=>l/gcd(l,c.d)*c.d,1n); const v=p.map(c=>c.n*(L/c.d)); const G=v.reduce((a,b)=>gcd(a,b),0n)||1n; return v.map(c=>c/G); };
function roots(p) {
  p = trim(p.slice()); if (p.length<2) return [];
  const sf = pdivmod(p, pgcd(p.slice(), pder(p)))[0];
  let rest = sf.slice(); const out=[];
  const take = q => { out.push({v:val(q), q, tex:Q.tex(q), exact:true}); rest=pdivmod(rest,[neg(q),Q(1n)])[0]; };
  if (zero(rest[0])) take(Q(0n));
  const ic = intCoefs(rest);
  if (rest.length>1 && abs(ic[0])<10n**9n && abs(ic[ic.length-1])<10n**6n) {
    const cands=[];
    for (const a of divisors(Number(ic[0]))) for (const b of divisors(Number(ic[ic.length-1]))) { const q=Q(BigInt(a),BigInt(b)); cands.push(q,neg(q)); }
    for (const q of cands) if (rest.length>1 && zero(pevalQ(rest,q))) take(q);
  }
  if (rest.length===2) take(neg(div(rest[0],rest[1])));
  else if (rest.length===3) {
    let [c,b,a] = intCoefs(rest); if (a<0n) { a=-a; b=-b; c=-c; }
    const D=b*b-4n*a*c;
    if (D>0n) {
      let k=1n, r=D; for (let i=2n;i*i<=r && i<100000n;i++) while (r%(i*i)===0n) { r/=i*i; k*=i; }
      let B=-b, K=k, den=2n*a; const G=gcd(gcd(B,K),den); B/=G; K/=G; den/=G;
      for (const s of [-1,1]) {
        const top=(B===0n?(s<0?'-':''):B+(s<0?'-':'+'))+(K===1n?'':K)+'\\sqrt{'+r+'}';
        out.push({v:(Number(B)+s*Number(K)*Math.sqrt(Number(r)))/Number(den), tex: den===1n?top:'\\frac{'+top+'}{'+den+'}', exact:true});
      }
    }
  } else if (rest.length>3) sturm(rest).forEach(v=>out.push({v, tex:'\\approx '+M.fmt(v,8), exact:false}));
  return out.sort((a,b)=>a.v-b.v);
}
function sturm(p) {
  const seq=[p, pder(p)];
  while (seq[seq.length-1].length>1) { const r=pscale(pdivmod(seq[seq.length-2],seq[seq.length-1])[1],Q(-1n)); if (!r.length) break; seq.push(r); }
  const changes = x => { let c=0, last=0; for (const s of seq) { const v=sign(pevalQ(s,x)); if (v) { if (last && v!==last) c++; last=v; } } return c; };
  const bound = 2n + BigInt(Math.ceil(Math.max(...p.map(c=>Math.abs(val(c)/val(p[p.length-1]))))));
  const res=[], stack=[[Q(-bound),Q(bound)]];
  while (stack.length) {
    const [a,b]=stack.pop(), n=changes(a)-changes(b); // racines dans ]a,b]
    if (!n) continue;
    if (n===1) { let lo=a, hi=b;
      for (let i=0;i<50;i++) { const m=mul(add(lo,hi),Q(1n,2n)); if (zero(pevalQ(p,m))) { lo=hi=m; break; } if (changes(lo)-changes(m)) hi=m; else lo=m; }
      res.push(val(hi)); continue; }
    const m=mul(add(a,b),Q(1n,2n)); stack.push([a,m],[m,b]);
  }
  return res;
}
function ptex(p, v) {
  v=v||'x'; if (!p.length) return '0';
  let s='';
  for (let i=p.length-1;i>=0;i--) { const c=p[i]; if (zero(c)) continue;
    const a={n:abs(c.n),d:c.d}, one=a.n===1n&&a.d===1n;
    s += (sign(c)<0?'-':s?'+':'') + (one&&i?'':Q.tex(a)) + (i===0?'':i===1?v:v+'^{'+i+'}'); }
  return s;
}
function factorTex(p) {
  if (p.length<2) return ptex(p);
  let rest=p.slice(), s='';
  const rs=roots(p).filter(r=>r.q);
  for (const r of rs) { let m=0; const f=[neg(r.q),Q(1n)]; for (;;) { const [q,rem]=pdivmod(rest,f); if (rem.length) break; rest=q; m++; }
    const inner = zero(r.q)?'x':'\\left('+ptex(f)+'\\right)'; s+=inner+(m>1?'^{'+m+'}':''); }
  if (!s) return ptex(p);
  if (rest.length>1) s+='\\left('+ptex(rest)+'\\right)';
  else if (!(rest[0].n===1n&&rest[0].d===1n)) s=(rest[0].n===-1n&&rest[0].d===1n?'-':Q.tex(rest[0]))+s;
  return s;
}

/* Matrices exactes */
function rref(A) { A=A.map(r=>r.slice()); const piv=[]; let det=Q(1n), row=0;
  for (let c=0;c<A[0].length && row<A.length;c++) {
    const k=A.findIndex((r,i)=>i>=row && !zero(r[c])); if (k<0) continue;
    if (k!==row) { [A[k],A[row]]=[A[row],A[k]]; det=neg(det); }
    const pv=A[row][c]; det=mul(det,pv); A[row]=A[row].map(x=>div(x,pv));
    A.forEach((r,i)=>{ if (i!==row && !zero(r[c])) { const f=r[c]; A[i]=r.map((x,j)=>sub(x,mul(f,A[row][j]))); } });
    piv.push(c); row++; }
  return {A, piv, det}; }
const det = A => { if (A.length!==A[0].length) throw new Error('Matrice non carrée'); const r=rref(A); return r.piv.length<A.length?Q(0n):r.det; };
function inverse(A) { if (zero(det(A))) throw new Error('Matrice non inversible (déterminant nul)'); const n=A.length; return rref(A.map((r,i)=>r.concat(Array.from({length:n},(_,j)=>Q(i===j?1n:0n))))).A.map(r=>r.slice(n)); }
const mmul=(A,B)=>{ if (A[0].length!==B.length) throw new Error('Dimensions incompatibles'); return A.map(r=>B[0].map((_,j)=>r.reduce((s,x,k)=>add(s,mul(x,B[k][j])),Q(0n)))); };
function charpoly(A) { // Faddeev-LeVerrier
  const n=A.length; if (n!==A[0].length) throw new Error('Matrice non carrée');
  const c=Array(n+1); c[n]=Q(1n); let B=A.map((r,i)=>r.map((_,j)=>Q(i===j?1n:0n)));
  for (let k=1;k<=n;k++) { const AB=mmul(A,B); c[n-k]=div(neg(AB.reduce((s,r,i)=>add(s,r[i]),Q(0n))),Q(BigInt(k))); B=AB.map((r,i)=>r.map((x,j)=>i===j?add(x,c[n-k]):x)); }
  return trim(c); }
function solve(Ab) { // matrice augmentée
  const n=Ab[0].length-1, r=rref(Ab);
  if (r.piv.includes(n)) return {type:'aucune'};
  if (r.piv.length<n) return {type:'infinité', rank:r.piv.length, n};
  return {type:'unique', x:r.A.slice(0,n).map(row=>row[n])}; }
M.Q=Q; M.alg={add,sub,mul,div,neg,val,sign,cmp,zero,toRational,roots,ptex,factorTex,peval,pevalQ,pder,pmul,padd,pdivmod,rref,det,inverse,mmul,charpoly,solve};
})(typeof window!=='undefined'?window:globalThis);
