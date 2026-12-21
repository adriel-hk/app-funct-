/* MMDJ FUNCT - Taylor, suites, plusieurs variables, équations différentielles, Laplace, Fourier */
(function (g) {
'use strict';
const M=g.M, A=M.alg;
const frac=v=>{ if (!isFinite(v)) return null; for (let d=1;d<=40320;d++) { const n=Math.round(v*d); if (Math.abs(v-n/d)<1e-12*Math.max(1,Math.abs(v))) return d===1?String(n):(n<0?'-':'')+'\\frac{'+Math.abs(n)+'}{'+d+'}'; } return null; };
const show=v=>frac(v)||M.fmt(v,8);
const size=n=>n?1+size(n.a)+size(n.b):0;

function taylor(node,x0,order) {
  if (!Number.isInteger(order)||order<0||order>8) throw new Error('Ordre entier entre 0 et 8.');
  let d=node, f=1; const coef=[];
  for (let k=0;k<=order;k++) { if (k) { d=M.diff(d); f*=k; if (size(d)>6000) throw new Error('Expression trop lourde à cet ordre : réduisez l’ordre.'); }
    const v=M.eval(d,{x:x0}); if (!isFinite(v)) throw new Error('f ou une dérivée n’est pas définie en ce point : pas de développement de Taylor.'); coef.push(v/f); }
  let tex=''; const h=x0===0?'x':'(x'+(x0>0?'-':'+')+show(Math.abs(x0))+')';
  coef.forEach((c,k)=>{ if (Math.abs(c)<1e-12) return; const s=show(Math.abs(c)), one=s==='1'&&k;
    tex+=(c<0?'-':tex?'+':'')+(one?'':s)+(k===0?'':k===1?h:h+'^{'+k+'}'); });
  return {coef,tex:tex||'0'}; }

function sequence(src,u0,count) { // u(n) explicite, ou récurrence en u
  if (!Number.isInteger(count)||count<2||count>200) throw new Error('Nombre de termes entre 2 et 200.');
  const node=M.parse(src,['n','u']), rec=M.has(node,'u'); if (rec&&M.has(node,'n')===false&&!isFinite(u0)) throw new Error('Donnez u₀.');
  const t=[]; let u=u0;
  for (let n=0;n<count;n++) { if (rec) { if (n) u=M.eval(node,{n:n-1,u}); } else u=M.eval(node,{n}); t.push(u); if (rec&&!isFinite(u)) break; }
  const close=(a,b)=>Math.abs(a-b)<=1e-9*(1+Math.abs(b));
  const fin=t.every(isFinite), d=t[1]-t[0], q=t[0]?t[1]/t[0]:NaN;
  const arith=fin&&t.every((v,i)=>!i||close(v-t[i-1],d)), geo=fin&&!arith&&t.every((v,i)=>!i||(t[i-1]!==0&&close(v/t[i-1],q)));
  return {rec,terms:t,sum:t.reduce((a,b)=>a+b,0),arith:arith?d:null,geo:geo?q:null}; }

function partials(node,x0,y0) {
  const fx=M.diff(node,'x'), fy=M.diff(node,'y'), fxx=M.diff(fx,'x'), fxy=M.diff(fx,'y'), fyy=M.diff(fy,'y');
  const E=(n,x,y)=>M.eval(n,{x,y});
  const crit=[];
  for (let i=-4;i<=4;i++) for (let j=-4;j<=4;j++) { let x=i*1.13+.01, y=j*1.07+.01;
    for (let k=0;k<60;k++) { const a=E(fx,x,y), b=E(fy,x,y), h11=E(fxx,x,y), h12=E(fxy,x,y), h22=E(fyy,x,y), D=h11*h22-h12*h12;
      if (!isFinite(D)||Math.abs(D)<1e-14) break; x-=(a*h22-b*h12)/D; y-=(b*h11-a*h12)/D; }
    if (Math.hypot(E(fx,x,y),E(fy,x,y))<1e-8 && Math.abs(x)<50 && Math.abs(y)<50 && crit.length<12 && !crit.some(c=>Math.hypot(c.x-x,c.y-y)<1e-4)) {
      const h11=E(fxx,x,y), h12=E(fxy,x,y), D=h11*E(fyy,x,y)-h12*h12;
      crit.push({x:Math.abs(x)<1e-7?0:x,y:Math.abs(y)<1e-7?0:y,f:E(node,x,y),type:D>1e-8?(h11>0?'minimum local':'maximum local'):D<-1e-8?'point col':'nature indéterminée (hessien nul)'}); } }
  return {fx,fy,fxx,fxy,fyy,crit,at:{f:E(node,x0,y0),gx:E(fx,x0,y0),gy:E(fy,x0,y0)}}; }

/* y' = F(x,y) par Runge-Kutta 4 */
function rk4(node,x0,y0,x1) {
  const F=(x,y)=>M.eval(node,{x,y});
  const run=N=>{ const h=(x1-x0)/N; let x=x0,y=y0; const pts=[[x,y]];
    for (let i=0;i<N;i++) { const a=F(x,y), b=F(x+h/2,y+h*a/2), c=F(x+h/2,y+h*b/2), d=F(x+h,y+h*c); y+=h*(a+2*b+2*c+d)/6; x=x0+(i+1)*h;
      if (!isFinite(y)||Math.abs(y)>1e12) throw new Error('La solution diverge ou sort du domaine près de x = '+M.fmt(x,4)+'.'); pts.push([x,y]); }
    return pts; };
  const p=run(2000), q=run(4000), y=q[q.length-1][1], err=Math.abs(y-p[p.length-1][1]);
  if (err>1e-3*(1+Math.abs(y))) throw new Error('Résultat numérique instable sur cet intervalle : non affiché.');
  return {y,err,table:Array.from({length:11},(_,i)=>q[i*400])}; }

/* a y'' + b y' + c y = 0 */
function ode2(a,b,c) {
  if (!a) throw new Error('a doit être non nul.');
  const D=b*b-4*a*c, al=-b/(2*a), w=Math.sqrt(Math.abs(D))/(2*Math.abs(a));
  const ex=k=>Math.abs(k)<1e-12?'':'e^{'+(k===1?'':k===-1?'-':show(k))+'x}';
  const trig=(n)=>(Math.abs(w-1)<1e-12?'\\'+n+'(x)':'\\'+n+'\\left('+show(w)+'x\\right)');
  if (Math.abs(D)<1e-12) return {D:0, roots:[al], tex:'y=(C_1+C_2x)'+ex(al)};
  if (D>0) { const r=[al-w,al+w]; const term=(k,i)=>'C_'+i+(ex(k)||''); return {D,roots:r,tex:'y='+term(r[0],1)+'+'+term(r[1],2)}; }
  return {D,re:al,im:w,tex:'y='+ex(al)+'\\left(C_1'+trig('cos')+'+C_2'+trig('sin')+'\\right)'}; }

/* Laplace : somme de c·tⁿ·e^{at}·{1, sin bt, cos bt}, vérifiée numériquement */
function laplace(src) {
  const node=M.parse(src,['t']);
  const terms=[]; (function sum(n,s) { if (n.t==='+') { sum(n.a,s); sum(n.b,s); } else if (n.t==='-') { sum(n.a,s); sum(n.b,-s); } else if (n.t==='neg') sum(n.a,-s); else terms.push([n,s]); })(node,1);
  const lin=u=>{ const d=M.diff(u,'t'); if (M.has(d,'t')||Math.abs(M.eval(u,{t:0}))>1e-12) return null; return M.eval(d,{}); };
  const parts=[]; let growth=0; const nope=()=>{ throw new Error('Forme non prise en charge : utilisez des sommes de c·tⁿ·e^(at), c·e^(at)·sin(bt) ou cos(bt).'); };
  for (const [term,sgn] of terms) { let c=sgn,n=0,a=0,trig=null,b=0;
    (function walk(x,inv) {
      if (x.t==='*') { walk(x.a,inv); walk(x.b,inv); return; }
      if (x.t==='/') { walk(x.a,inv); walk(x.b,!inv); return; }
      if (x.t==='neg') { c=-c; return walk(x.a,inv); }
      if (!M.has(x,'t')) { const v=M.eval(x,{}); c=inv?c/v:c*v; return; }
      if (inv) nope();
      if (x.t==='var') { n++; return; }
      if (x.t==='^'&&x.a.t==='var'&&!M.has(x.b,'t')) { const k=M.eval(x.b,{}); if (!Number.isInteger(k)||k<0||k>10) nope(); n+=k; return; }
      if (x.t==='fn'&&x.f==='exp') { const k=lin(x.a); if (k===null) nope(); a+=k; return; }
      if (x.t==='^'&&x.a.t==='const'&&x.a.n==='e') { const k=lin(x.b); if (k===null) nope(); a+=k; return; }
      if (x.t==='fn'&&(x.f==='sin'||x.f==='cos')&&!trig) { const k=lin(x.a); if (k===null) nope(); trig=x.f; b=k; return; }
      nope(); })(term,false);
    if (trig&&n) nope(); growth=Math.max(growth,a);
    const sh=a===0?'s':'\\left(s'+(a>0?'-':'+')+show(Math.abs(a))+'\\right)';
    let k=c, top, bot, F;
    if (!trig) { let f=1; for (let i=2;i<=n;i++) f*=i; k=c*f; top=null; bot=n?sh+'^{'+(n+1)+'}':(a===0?'s':'s'+(a>0?'-':'+')+show(Math.abs(a))); F=s=>k/Math.pow(s-a,n+1); }
    else { bot=sh+'^2+'+show(b*b); if (trig==='sin') { k=c*b; F=s=>k/((s-a)**2+b*b); } else { top=a===0?'s':sh; F=s=>c*(s-a)/((s-a)**2+b*b); } }
    const num=top===null||top===undefined?show(Math.abs(k)):(Math.abs(Math.abs(k)-1)<1e-12?'':show(Math.abs(k)))+top;
    parts.push({neg:k<0,tex:'\\dfrac{'+num+'}{'+bot+'}',F}); }
  const s=growth+3, T=14;
  const exact=parts.reduce((v,p)=>v+p.F(s),0);
  const N=60000, h=T/N; let I=0; const f=t=>M.eval(node,{t})*Math.exp(-s*t);
  for (let i=0;i<=N;i++) I+=(i===0||i===N?1:i%2?4:2)*f(i*h); I*=h/3;
  if (Math.abs(I-exact)>1e-6*(1+Math.abs(exact))) throw new Error('La vérification numérique a échoué : résultat non affiché.');
  return {tex:parts.map((p,i)=>(p.neg?'-':i?'+':'')+p.tex).join(''), valid:'s>'+show(growth), at:s, value:exact}; }

function fourier(node,N) {
  if (!Number.isInteger(N)||N<1||N>15) throw new Error('N entre 1 et 15.');
  const K=20000, h=2*Math.PI/K, xs=Array.from({length:K},(_,i)=>-Math.PI+(i+.5)*h), ys=xs.map(x=>M.eval(node,{x}));
  if (ys.some(y=>!isFinite(y)||Math.abs(y)>1e8)) throw new Error('f doit être définie et bornée sur ]−π ; π[.');
  const c=(fn,n)=>{ let s=0; for (let i=0;i<K;i++) s+=ys[i]*fn(n*xs[i]); const v=s*h/Math.PI; return Math.abs(v)<1e-6?0:v; };
  return {a0:c(Math.cos,0), a:Array.from({length:N},(_,i)=>c(Math.cos,i+1)), b:Array.from({length:N},(_,i)=>c(Math.sin,i+1))}; }

function inverse(node,a,b) {
  const R=A.toRational(node);
  if (R&&R.num.length<=2&&R.den.length<=2&&(R.num.length===2||R.den.length===2)) {
    const z=M.Q(0n), p=R.num[1]||z, q=R.num[0]||z, r=R.den[1]||z, s=R.den[0]||z;
    if (!A.zero(A.sub(A.mul(p,s),A.mul(q,r)))) { // y=(px+q)/(rx+s) -> x=(q - s y)/(r y - p)
      let top=[q,A.neg(s)], bot=[A.neg(p),r];
      if (A.zero(r)) { top=top.map(c=>A.div(c,A.neg(p))); return {exact:A.ptex(top.filter((c,i)=>true))}; }
      return {exact:'\\dfrac{'+A.ptex([top[0],top[1]])+'}{'+A.ptex(bot)+'}'}; } }
  if (!(a<b)) throw new Error('Intervalle invalide.');
  const t=Array.from({length:401},(_,i)=>{ const x=a+(b-a)*i/400; return [x,M.eval(node,{x})]; });
  if (t.some(p=>!isFinite(p[1]))) throw new Error('f n’est pas définie sur tout l’intervalle.');
  const s=Math.sign(t[400][1]-t[0][1]); if (!s||t.some((p,i)=>i&&Math.sign(p[1]-t[i-1][1])!==s)) throw new Error('f n’est pas strictement monotone sur cet intervalle : pas de réciproque.');
  return {table:Array.from({length:9},(_,i)=>{ const p=t[i*50]; return [p[1],p[0]]; })}; }

function compose(f,g) { const sub=(n,u)=>n.t==='var'?u:{...n,a:n.a&&sub(n.a,u),b:n.b&&sub(n.b,u)}; return M.simplify(sub(f,g)); }
function normal(mu,sd,x) { if (!(sd>0)) throw new Error('Écart type strictement positif.'); const z=(x-mu)/sd;
  const N=4000, h=Math.min(Math.abs(z),40)/N, f=t=>Math.exp(-t*t/2)/Math.sqrt(2*Math.PI); let I=0;
  for (let i=0;i<=N;i++) I+=(i===0||i===N?1:i%2?4:2)*f(i*h); I*=h/3; return {z,p:z>=0?.5+I:.5-I}; }
M.adv={taylor,sequence,partials,rk4,ode2,laplace,fourier,inverse,compose,normal,show};
})(typeof window!=='undefined'?window:globalThis);
