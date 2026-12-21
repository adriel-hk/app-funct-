/* MMDJ FUNCT - calculatrice réelle et complexe */
(function (g) {
'use strict';
const M=g.M;
const C=(re,im)=>({re,im:im||0});
const add=(a,b)=>C(a.re+b.re,a.im+b.im), neg=a=>C(-a.re,-a.im), mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
const div=(a,b)=>{ const d=b.re*b.re+b.im*b.im; if (!d) throw new Error('Division par zéro'); return C((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d); };
const exp=a=>C(Math.exp(a.re)*Math.cos(a.im),Math.exp(a.re)*Math.sin(a.im));
const ln=a=>{ if (!a.re&&!a.im) throw new Error('ln(0) n’existe pas'); return C(Math.log(Math.hypot(a.re,a.im)),Math.atan2(a.im,a.re)); };
function pow(a,b) { if (!b.im&&Number.isInteger(b.re)&&Math.abs(b.re)<=200) { let r=C(1); for (let i=0;i<Math.abs(b.re);i++) r=mul(r,a); return b.re<0?div(C(1),r):r; }
  if (!a.re&&!a.im) { if (b.re>0) return C(0); throw new Error('0 à cette puissance n’existe pas'); } return exp(mul(b,ln(a))); }
function cev(n) {
  switch (n.t) {
    case 'num': return C(n.v); case 'const': return C(n.n==='pi'?Math.PI:Math.E); case 'var': if (n.n==='i') return C(0,1); throw new Error('Variable non permise');
    case 'neg': return neg(cev(n.a)); case '+': return add(cev(n.a),cev(n.b)); case '-': return add(cev(n.a),neg(cev(n.b)));
    case '*': return mul(cev(n.a),cev(n.b)); case '/': return div(cev(n.a),cev(n.b)); case '^': return pow(cev(n.a),cev(n.b));
    case 'fn': { const a=cev(n.a);
      if (n.f==='sqrt') { const r=Math.hypot(a.re,a.im); return C(Math.sqrt((r+a.re)/2), (a.im<0?-1:1)*Math.sqrt((r-a.re)/2)); }
      if (n.f==='exp') return exp(a); if (n.f==='ln') return ln(a); if (n.f==='abs') return C(Math.hypot(a.re,a.im));
      if (!a.im) { const v=M.FN[n.f]?M.FN[n.f](a.re):NaN; if (isFinite(v)) return C(v); }
      throw new Error(n.f+' : non pris en charge en mode complexe pour cette valeur'); }
  }
}
function calc(src, opt) {
  const p=opt.prec||8, s=String(src).trim().replace(/(\d+(?:[.,]\d+)?)\s*%/g,'($1/100)');
  if (!s) throw new Error('Saisissez un calcul');
  if (opt.complex) {
    const r=cev(M.parse(s,['i'])); const tiny=v=>Math.abs(v)<1e-12?0:v, re=tiny(r.re), im=tiny(r.im);
    if (!isFinite(re)||!isFinite(im)) throw new Error('Résultat non défini');
    const z=!im?M.fmt(re,p):(re?M.fmt(re,p)+(im<0?' − ':' + '):(im<0?'−':''))+(Math.abs(im)===1?'':M.fmt(Math.abs(im),p))+'i';
    return z+'\n|z| = '+M.fmt(Math.hypot(re,im),p)+'   arg = '+M.fmt(Math.atan2(im,re)*(opt.deg?180/Math.PI:1),p)+(opt.deg?'°':' rad'); }
  const v=M.eval(M.parse(s,[]),{},opt.deg);
  if (!isFinite(v)) throw new Error('Résultat non défini dans les réels (ou trop grand)');
  return Math.abs(v)<1e-12?'0':String(Number(v.toPrecision(p)));
}
M.calculate=calc; M.cev=cev;
if (typeof module!=='undefined') module.exports=calc;
})(typeof window!=='undefined'?window:globalThis);
