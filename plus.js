/* MMDJ FUNCT 2.1 : optimisation sous contrainte, animation, PDF, apparence, cours Master */
(g => {
function optimum(F,G,R=10,N=200) {
  const f=M.parse(F,['x','y']), c=M.parse(G,['x','y']), h=2*R/N;
  const C=(x,y)=>M.eval(c,{x,y}); let min=null, max=null;
  const edge=(a,b)=>{ let u=C(...a), v=C(...b); if (!isFinite(u)||!isFinite(v)||u*v>0) return;
    for (let k=0;k<40;k++) { const m=[(a[0]+b[0])/2,(a[1]+b[1])/2], w=C(...m); if (u*w<=0) b=m; else { a=m; u=w; } }
    if (Math.abs(C(...a))>1e-6) return; // saut, pas un zéro
    const p={x:a[0],y:a[1],v:M.eval(f,{x:a[0],y:a[1]})}; if (!isFinite(p.v)) return;
    if (!min||p.v<min.v) min=p; if (!max||p.v>max.v) max=p; };
  const scan=(cx,cy,r,n)=>{ const d=2*r/n; for (let i=0;i<=n;i++) for (let j=0;j<=n;j++) { const x=cx-r+i*d, y=cy-r+j*d; if (i<n) edge([x,y],[x+d,y]); if (j<n) edge([x,y],[x,y+d]); } };
  scan(0,0,R,N);
  if (!min) throw new Error('Aucun point de la contrainte trouvé dans [-10 ; 10]².');
  for (const k of ['min','max']) { let r=2*h; for (let n=0;n<6;n++) { const p=k==='min'?min:max; scan(p.x,p.y,r,40); r/=8; } }
  return {min,max}; }
g.Plus={optimum};
M.courses&&M.courses.push({id:'lagrange',level:'Master',title:'Optimisation sous contrainte',ex:'',body:[
 ['Problème','Chercher les extremums de $f(x,y)$ quand $g(x,y)=0$.'],
 ['Théorème','Si $f,g$ sont $C^1$, si $a$ est un extremum local sur $g=0$ et $\\nabla g(a)\\neq 0$, alors $\\nabla f(a)=\\lambda\\nabla g(a)$.'],
 ['Démonstration','Le long d’une courbe $\\gamma$ tracée sur $g=0$ avec $\\gamma(0)=a$, $(f\\circ\\gamma)’(0)=0$ : $\\nabla f(a)$ est orthogonal à la tangente, donc colinéaire à $\\nabla g(a)$.'],
 ['Exemple','$f=x+y$, $g=x^2+y^2-1$ : $1=2\\lambda x=2\\lambda y$, donc $x=y=\\pm\\frac{\\sqrt2}{2}$. Maximum $\\sqrt2$, minimum $-\\sqrt2$.']],
 quiz:[['La condition de Lagrange est :',['nécessaire','suffisante','nécessaire et suffisante'],'Un point critique n’est pas forcément un extremum.'],
 ['Au point $a$, il faut :',['$\\nabla g(a)\\neq0$','$g(a)\\neq0$','$\\nabla f(a)=0$'],'C’est la condition de qualification.']]});
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id), add=(id,html)=>$(id).insertAdjacentHTML('beforeend',html);
add('graph','<div class="row"><button id="gAnim">Animer a</button><button id="gPdf">PDF</button></div><div class="card"><h3>Optimisation sous contrainte</h3><label>f(x, y) <input id="oF" value="x+y"></label><label>Contrainte g(x, y) = 0 <input id="oG" value="x^2+y^2-1"></label><button id="oGo" class="primary">Chercher les extremums</button><p id="oOut"></p></div>');
let t=null, dir=1;
const stop=()=>{ clearInterval(t); t=null; $('gAnim').textContent='Animer a'; };
$('gAnim').onclick=()=>{ if (t) return stop(); $('gAnim').textContent='Arrêter';
  t=setInterval(()=>{ if ($('graph').hidden) return stop(); const s=$('aSl'); if (+s.value>=10) dir=-1; if (+s.value<=-10) dir=1; s.value=+s.value+dir*0.2; s.dispatchEvent(new Event('input')); },80); };
$('gPdf').onclick=()=>{ const cv=$('cv'), c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height; const x=c.getContext('2d');
  x.fillStyle=getComputedStyle(document.body).getPropertyValue('--card'); x.fillRect(0,0,c.width,c.height); x.drawImage(cv,0,0);
  const img=atob(c.toDataURL('image/jpeg',.92).split(',')[1]), w=515, h=Math.min(760,w*c.height/c.width), W=h*c.width/c.height, draw=`q ${W} 0 0 ${h} 40 ${802-h} cm /I Do Q`;
  const o=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',
   `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>stream\n${img}\nendstream`,`<</Length ${draw.length}>>stream\n${draw}\nendstream`];
  let p='%PDF-1.4\n'; const off=o.map((b,i)=>{ const n=p.length; p+=`${i+1} 0 obj\n${b}\nendobj\n`; return n; }), xr=p.length;
  p+='xref\n0 6\n0000000000 65535 f \n'+off.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([Uint8Array.from(p,ch=>ch.charCodeAt(0))],{type:'application/pdf'})); a.download='graphique.pdf'; a.click(); };
$('oGo').onclick=()=>{ try { const r=optimum($('oF').value,$('oG').value), d=p=>M.fmt(p.v,5)+' en ('+M.fmt(p.x,4)+' ; '+M.fmt(p.y,4)+')';
  $('oOut').textContent='Valeurs approchées sur [-10 ; 10]². Minimum : '+d(r.min)+'. Maximum : '+d(r.max)+'.'; } catch(e) { $('oOut').textContent=e.message; } };
$('pSize').closest('label').insertAdjacentHTML('afterend','<label>Police <select id="pFont"><option value="">Inter</option><option value="Georgia,serif">Serif</option><option value="monospace">Chasse fixe</option></select></label><label>Couleur principale <input type="color" id="pColor"></label>');
const look=()=>{ const s=Store.d.set; document.body.style.fontFamily=s.font||''; const r=document.documentElement.style; s.color?r.setProperty('--blue',s.color):r.removeProperty('--blue'); $('pFont').value=s.font||''; $('pColor').value=s.color||'#2878FF'; };
for (const [id,k] of [['pFont','font'],['pColor','color']]) $(id).onchange=e=>{ Store.d.set[k]=e.target.value; Store.save(); look(); };
const apply=Settings.apply; Settings.apply=()=>{ apply(); look(); }; look();
$('pReset').addEventListener('click',()=>setTimeout(look));
})(globalThis);
