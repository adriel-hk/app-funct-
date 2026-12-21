/* MMDJ FUNCT - géométrie, vecteurs, unités */
(function (g) {
const M=g.M;
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), norm=a=>Math.sqrt(dot(a,a));
function vectors(u,v) { if (u.length!==v.length||u.length<2||u.length>3) throw new Error('Deux vecteurs de même dimension (2 ou 3).');
  const n=norm(u)*norm(v), cross=u.length===2?u[0]*v[1]-u[1]*v[0]:[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  return {sum:u.map((x,i)=>x+v[i]), dot:dot(u,v), nu:norm(u), nv:norm(v), cross, angle:n?Math.acos(Math.max(-1,Math.min(1,dot(u,v)/n)))*180/Math.PI:NaN}; }
function line(a,b) { const dx=b[0]-a[0], dy=b[1]-a[1]; if (!dx&&!dy) throw new Error('Les deux points sont confondus.');
  return {d:dist(a,b), mid:[(a[0]+b[0])/2,(a[1]+b[1])/2], vertical:!dx, x:a[0], m:dx?dy/dx:null, p:dx?a[1]-dy/dx*a[0]:null}; }
function triangle(A,B,C) { const a=dist(B,C), b=dist(A,C), c=dist(A,B), area=Math.abs((B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]))/2;
  if (area<1e-12*(a+b+c)**2) throw new Error('Les trois points sont alignés.');
  const ang=(x,y,z)=>Math.acos((y*y+z*z-x*x)/(2*y*z))*180/Math.PI;
  return {a,b,c,area,per:a+b+c,A:ang(a,b,c),B:ang(b,a,c),C:ang(c,a,b),G:[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3]}; }
const UNITS={Longueur:{mm:.001,cm:.01,m:1,km:1000,pouce:.0254,pied:.3048,mile:1609.344}, Masse:{mg:1e-6,g:.001,kg:1,tonne:1000,livre:.45359237},
  Temps:{s:1,min:60,h:3600,jour:86400}, Aire:{cm2:1e-4,m2:1,hectare:1e4,km2:1e6}, Volume:{ml:1e-6,litre:.001,m3:1}, Vitesse:{'m/s':1,'km/h':1/3.6,'mile/h':.44704},
  Angle:{rad:1,degré:Math.PI/180,grade:Math.PI/200,tour:2*Math.PI}, Données:{octet:1,Ko:1e3,Mo:1e6,Go:1e9,Kio:1024,Mio:1048576,Gio:1073741824}, Température:{C:1,F:1,K:1}};
function convert(v,from,to) { const cat=Object.keys(UNITS).find(k=>from in UNITS[k]); if (!cat||!(to in UNITS[cat])) throw new Error('Unités inconnues ou incompatibles.');
  if (cat==='Température') { const c=from==='C'?v:from==='F'?(v-32)*5/9:v-273.15; if (c< -273.15-1e-9) throw new Error('Sous le zéro absolu.'); return to==='C'?c:to==='F'?c*9/5+32:c+273.15; }
  return v*UNITS[cat][from]/UNITS[cat][to]; }
M.geo={vectors,line,triangle,convert,UNITS,dist};
})(typeof window!=='undefined'?window:globalThis);
