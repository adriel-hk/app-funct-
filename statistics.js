/* MMDJ FUNCT - statistiques et probabilités */
(function (g) {
const M=g.M;
function list(src) { const v=String(src).split(/[;\s]+/).filter(Boolean).map(s=>Number(s.replace(',','.'))); if (!v.length||v.some(x=>!isFinite(x))) throw new Error('Liste invalide : séparez les valeurs par des espaces ou des « ; »'); return v; }
function stats(src) { const v=list(src).sort((a,b)=>a-b), n=v.length, sum=v.reduce((a,b)=>a+b,0), mean=sum/n;
  const q=p=>{ const h=(n-1)*p, i=Math.floor(h); return v[i]+(h-i)*((v[i+1]===undefined?v[i]:v[i+1])-v[i]); };
  const ss=v.reduce((s,x)=>s+(x-mean)**2,0), count=new Map(); v.forEach(x=>count.set(x,(count.get(x)||0)+1));
  const top=Math.max(...count.values()), mode=top>1?[...count].filter(e=>e[1]===top).map(e=>e[0]):[];
  return {n,sum,min:v[0],max:v[n-1],mean,median:q(.5),q1:q(.25),q3:q(.75),mode,varPop:ss/n,sdPop:Math.sqrt(ss/n),sdSample:n>1?Math.sqrt(ss/(n-1)):NaN}; }
function binomial(n,p,k) {
  if (!Number.isInteger(n)||!Number.isInteger(k)||n<0||n>1000||k<0||k>n||!(p>=0&&p<=1)) throw new Error('Il faut 0 ≤ k ≤ n ≤ 1000 entiers et 0 ≤ p ≤ 1');
  const pmf=i=>{ if (p===0) return i===0?1:0; if (p===1) return i===n?1:0; let l=0; for (let j=1;j<=i;j++) l+=Math.log((n-i+j)/j); return Math.exp(l+i*Math.log(p)+(n-i)*Math.log(1-p)); };
  let cum=0; for (let i=0;i<=k;i++) cum+=pmf(i);
  return {exact:pmf(k), atMost:Math.min(1,cum), atLeast:Math.min(1,1-cum+pmf(k)), mean:n*p, sd:Math.sqrt(n*p*(1-p))}; }
M.stats=stats; M.binomial=binomial;
})(typeof window!=='undefined'?window:globalThis);
