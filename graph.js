/* MMDJ FUNCT - grapheur canvas */
window.Graph = (() => {
  const COL=['#2878FF','#E5484D','#12A594','#8257E5','#F5A000'];
  let cv,ctx,info, view={cx:0,cy:0,s:40}, list=[], a=1, showD=false, marks=[];
  const W=()=>cv.clientWidth, H=()=>cv.clientHeight;
  const X=x=>W()/2+(x-view.cx)*view.s, Y=y=>H()/2-(y-view.cy)*view.s, ux=p=>view.cx+(p-W()/2)/view.s, uy=p=>view.cy-(p-H()/2)/view.s;
  const step=()=>{ const raw=70/view.s, p=10**Math.floor(Math.log10(raw)); return [1,2,5,10].map(m=>m*p).find(v=>v>=raw); };
  /* segments continus d’une courbe : coupés hors domaine et aux sauts */
  function segments(fun) { const segs=[]; let cur=[], prev=null; const h=H();
    for (let px=0;px<=W();px+=1) { const x=ux(px), y=fun(x);
      if (!isFinite(y)) { if (cur.length) segs.push(cur); cur=[]; prev=null; continue; }
      const py=Y(y);
      if (prev!==null && Math.abs(py-prev)>h/2) { const ym=fun(ux(px-.5)); const lo=Math.min(y,fun(ux(px-1))), hi=Math.max(y,fun(ux(px-1)));
        if (!(ym>=lo&&ym<=hi) || Math.abs(py-prev)>h*3) { segs.push(cur); cur=[]; } }
      cur.push([px, Math.max(-h,Math.min(2*h,py))]); prev=py; }
    if (cur.length) segs.push(cur); return segs; }
  function grid() { const s=step(), lines=[], labels=[];
    for (let x=Math.ceil(ux(0)/s)*s;x<=ux(W());x+=s) { lines.push([X(x),0,X(x),H(),Math.abs(x)<s/2]); if (Math.abs(x)>s/2) labels.push([M.fmt(x,6),X(x)+2,Math.min(H()-4,Math.max(12,Y(0)+13))]); }
    for (let y=Math.ceil(uy(H())/s)*s;y<=uy(0);y+=s) { lines.push([0,Y(y),W(),Y(y),Math.abs(y)<s/2]); if (Math.abs(y)>s/2) labels.push([M.fmt(y,6),Math.min(W()-34,Math.max(3,X(0)+4)),Y(y)-3]); }
    return {lines,labels}; }
  /* une ligne : y=f(x), « param x(t) ; y(t) ; t0 ; t1 », « polaire r(t) », « implicite F = G », « morceaux cond: f | cond: f » */
  function compile(src) {
    let m;
    if ((m=/^param\s+(.+)$/i.exec(src))) { const p=m[1].split(';'); if (p.length!==4) throw new Error('Format : param x(t) ; y(t) ; t0 ; t1');
      const [X1,Y1]=[0,1].map(i=>M.parse(p[i],['t','a'])), [t0,t1]=[2,3].map(i=>M.eval(M.parse(p[i],[]),{}));
      return {kind:'param',t0,t1,pt:t=>[M.eval(X1,{t,a}),M.eval(Y1,{t,a})]}; }
    if ((m=/^polaire\s+(.+)$/i.exec(src))) { const R=M.parse(m[1].replace(/^r\s*=/,''),['t','a']); return {kind:'param',t0:0,t1:2*Math.PI,pt:t=>{ const r=M.eval(R,{t,a}); return [r*Math.cos(t),r*Math.sin(t)]; }}; }
    if ((m=/^implicite\s+(.+)$/i.exec(src))) { const p=m[1].split('='); if (p.length!==2) throw new Error('Format : implicite x^2 + y^2 = 4');
      const L=M.parse(p[0],['x','y','a']), R=M.parse(p[1],['x','y','a']); return {kind:'impl',F:(x,y)=>M.eval(L,{x,y,a})-M.eval(R,{x,y,a})}; }
    if ((m=/^morceaux\s+(.+)$/i.exec(src))) { const parts=m[1].split('|').map(q=>{ const i=q.indexOf(':'); if (i<0) throw new Error('Format : morceaux x<0: -x | x>=0: x^2');
        const c=/^\s*x\s*(<=|>=|<|>|≤|≥)\s*(.+)$/.exec(q.slice(0,i)); if (!c) throw new Error('Condition attendue : x<…, x<=…, x>…, x>=…');
        return {op:c[1],k:M.eval(M.parse(c[2],[]),{}),node:M.parse(q.slice(i+1))}; });
      const test=(p,x)=>p.op==='<'?x<p.k:p.op==='>'?x>p.k:p.op==='<='||p.op==='≤'?x<=p.k:x>=p.k;
      return {kind:'fun',fun:x=>{ const p=parts.find(p=>test(p,x)); return p?M.eval(p.node,{x,a}):NaN; }}; }
    const node=M.parse(src); return {kind:'fun',fun:x=>M.eval(node,{x,a}),d:M.diff(node)}; }
  function paramSegs(c) { const segs=[]; let cur=[], prev=null; const N=3000;
    for (let i=0;i<=N;i++) { const [x,y]=c.pt(c.t0+(c.t1-c.t0)*i/N); const p=[X(x),Y(y)];
      if (!isFinite(x)||!isFinite(y)||Math.abs(p[0])>3*W()||Math.abs(p[1])>3*H()||(prev&&Math.hypot(p[0]-prev[0],p[1]-prev[1])>H()/2)) { if (cur.length) segs.push(cur); cur=[]; prev=null; continue; }
      cur.push(p); prev=p; }
    if (cur.length) segs.push(cur); return segs; }
  function implicitSegs(F) { const c=4, segs=[], nx=Math.ceil(W()/c), ny=Math.ceil(H()/c), v=[];
    for (let j=0;j<=ny;j++) v.push(Array.from({length:nx+1},(_,i)=>F(ux(i*c),uy(j*c))));
    for (let j=0;j<ny;j++) for (let i=0;i<nx;i++) { const q=[[i,j,v[j][i]],[i+1,j,v[j][i+1]],[i+1,j+1,v[j+1][i+1]],[i,j+1,v[j+1][i]]]; if (q.some(p=>!isFinite(p[2]))) continue;
      const cut=[]; for (let k=0;k<4;k++) { const p=q[k], n=q[(k+1)%4]; if ((p[2]<0)!==(n[2]<0)) { const t=p[2]/(p[2]-n[2]); cut.push([(p[0]+t*(n[0]-p[0]))*c,(p[1]+t*(n[1]-p[1]))*c]); } }
      for (let k=0;k+1<cut.length;k+=2) segs.push([cut[k],cut[k+1]]); }
    return segs; }
  const curves=()=>list.flatMap((c,i)=>{ const k={color:COL[i%5],w:2.5,dash:[]};
    const out=[{...k,segs:c.kind==='fun'?segments(c.fun):c.kind==='param'?paramSegs(c):implicitSegs(c.F)}];
    if (showD&&c.d) out.push({...k,w:1.5,dash:[6,4],segs:segments(x=>M.eval(c.d,{x,a}))});
    return out; });
  const ink=()=>getComputedStyle(document.body).getPropertyValue('--ink').trim()||'#101B35';
  function draw() { if (!cv||!cv.clientWidth) return;
    const r=window.devicePixelRatio||1; cv.width=W()*r; cv.height=H()*r; ctx.setTransform(r,0,0,r,0,0); ctx.clearRect(0,0,W(),H());
    const c=ink(), g=grid();
    for (const [x1,y1,x2,y2,axis] of g.lines) { ctx.strokeStyle=c; ctx.globalAlpha=axis?.8:.12; ctx.lineWidth=axis?1.5:1; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
    ctx.globalAlpha=.7; ctx.fillStyle=c; ctx.font='11px Inter,sans-serif'; g.labels.forEach(([t,x,y])=>ctx.fillText(t,x,y)); ctx.globalAlpha=1;
    for (const k of curves()) { ctx.strokeStyle=k.color; ctx.lineWidth=k.w; ctx.setLineDash(k.dash);
      for (const s of k.segs) { ctx.beginPath(); s.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); } }
    ctx.setLineDash([]);
    for (const [x,y] of marks) { ctx.fillStyle=c; ctx.beginPath(); ctx.arc(X(x),Y(y),4,0,7); ctx.fill(); } }
  function points() { // racines et intersections dans la fenêtre
    const a1=ux(0), b=ux(W()), out=[]; marks=[];
    const add=(label,x,y)=>{ if (isFinite(y)&&marks.length<60) { marks.push([x,y]); out.push(label+' ('+M.fmt(x,5)+' ; '+M.fmt(y,5)+')'); } };
    list.forEach((c,i)=>{ if (c.kind!=='fun') return; M.calc.numRoots(c.fun,a1,b,1500).slice(0,15).forEach(x=>add('Racine f'+(i+1),x,0));
      add('f'+(i+1)+'∩(Oy)',0,c.fun(0));
      for (let j=i+1;j<list.length;j++) if (list[j].kind==='fun') M.calc.numRoots(x=>c.fun(x)-list[j].fun(x),a1,b,1500).slice(0,15).forEach(x=>add('f'+(i+1)+'∩f'+(j+1),x,c.fun(x))); });
    draw(); return out; }
  function zoom(k,px,py) { const x=ux(px), y=uy(py); view.s=Math.max(1e-3,Math.min(1e6,view.s*k)); view.cx=x-(px-W()/2)/view.s; view.cy=y+(py-H()/2)/view.s; marks=[]; draw(); }
  function trace(px) { const x=ux(px); info.textContent='x = '+M.fmt(x,4)+list.map((c,i)=>c.kind==='fun'?'   f'+(i+1)+' = '+M.fmt(c.fun(x),4):'').join(''); }
  function init(canvas,out) { cv=canvas; ctx=cv.getContext('2d'); info=out;
    const P=new Map(); let dist=0;
    const pos=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
    cv.onpointerdown=e=>{ cv.setPointerCapture(e.pointerId); P.set(e.pointerId,pos(e)); dist=0; trace(pos(e)[0]); };
    cv.onpointermove=e=>{ const p=pos(e), o=P.get(e.pointerId); if (!o) return void trace(p[0]); P.set(e.pointerId,p);
      if (P.size===1) { view.cx-=(p[0]-o[0])/view.s; view.cy+=(p[1]-o[1])/view.s; trace(p[0]); draw(); }
      else { const [u,v]=[...P.values()], d=Math.hypot(u[0]-v[0],u[1]-v[1]); if (dist) zoom(d/dist,(u[0]+v[0])/2,(u[1]+v[1])/2); dist=d; } };
    cv.onpointerup=cv.onpointercancel=e=>{ P.delete(e.pointerId); dist=0; };
    cv.onwheel=e=>{ e.preventDefault(); zoom(e.deltaY<0?1.15:1/1.15,...pos(e)); };
    window.addEventListener('resize',draw); }
  function svg() { const g=grid(), c='#101B35';
    let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W()}" height="${H()}"><rect width="100%" height="100%" fill="#fff"/>`;
    g.lines.forEach(([a1,b,c1,d,axis])=>s+=`<line x1="${a1}" y1="${b}" x2="${c1}" y2="${d}" stroke="${c}" opacity="${axis?.8:.12}"/>`);
    g.labels.forEach(([t,x,y])=>s+=`<text x="${x}" y="${y}" font-size="11" fill="${c}">${t}</text>`);
    curves().forEach(k=>k.segs.forEach(seg=>s+=`<polyline fill="none" stroke="${k.color}" stroke-width="${k.w}" stroke-dasharray="${k.dash}" points="${seg.map(p=>p[0]+','+p[1].toFixed(2)).join(' ')}"/>`));
    return s+'</svg>'; }
  return { init, draw, zoom:k=>zoom(k,W()/2,H()/2), points, svg, COL,
    reset(){ view={cx:0,cy:0,s:40}; marks=[]; draw(); },
    compile, set(sources){ const next=sources.map(compile); list=next; marks=[]; draw(); },
    param(v){ a=v; marks=[]; draw(); }, derivative(v){ showD=v; draw(); },
    png(cb){ const t=document.createElement('canvas'); t.width=cv.width; t.height=cv.height; const c=t.getContext('2d'); c.fillStyle=getComputedStyle(document.body).getPropertyValue('--card'); c.fillRect(0,0,t.width,t.height); c.drawImage(cv,0,0); t.toBlob(cb); } };
})();
