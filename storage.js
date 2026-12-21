/* MMDJ FUNCT - stockage local (historique, favoris, réglages) */
window.Store = (() => {
  const K='mmdj-funct', def={hist:[],fav:[],set:{theme:'auto',prec:8,deg:false,size:16},score:{ok:0,total:0},name:'',level:'Lycée',folders:{},quiz:{},exams:[]};
  const clone=o=>JSON.parse(JSON.stringify(o));
  let d=clone(def);
  const merge=o=>({hist:Array.isArray(o.hist)?o.hist.filter(h=>h&&typeof h.e==='string').slice(0,100):[], fav:Array.isArray(o.fav)?o.fav.filter(x=>typeof x==='string'):[],
    set:{...def.set,...(o.set||{})}, score:{ok:Number(o.score&&o.score.ok)||0,total:Number(o.score&&o.score.total)||0},
    name:String(o.name||'').slice(0,40), level:String(o.level||'Lycée'),
    folders:Object.fromEntries(Object.entries(o.folders||{}).filter(([k,v])=>k!=='__proto__'&&Array.isArray(v)).map(([k,v])=>[k,v.filter(x=>typeof x==='string')])),
    quiz:Object.fromEntries(Object.entries(o.quiz||{}).map(([k,v])=>[k,Number(v)||0])),
    exams:Array.isArray(o.exams)?o.exams.filter(e=>e&&isFinite(e.note)&&isFinite(e.at)).slice(0,30):[]});
  try { const s=localStorage.getItem(K); if (s) d=merge(JSON.parse(s)); } catch(e) {}
  const save=()=>{ try { localStorage.setItem(K,JSON.stringify(d)); } catch(e) {} };
  return { get d(){return d;}, save,
    add(e,kind){ d.hist=[{e,kind,at:Date.now()},...d.hist.filter(h=>h.e!==e||h.kind!==kind)].slice(0,100); save(); },
    toggleFav(e){ d.fav=d.fav.includes(e)?d.fav.filter(x=>x!==e):[e,...d.fav]; save(); },
    export(){ return JSON.stringify(d,null,2); },
    import(t){ d=merge(JSON.parse(t)); save(); },
    reset(){ d=clone(def); save(); } };
})();
