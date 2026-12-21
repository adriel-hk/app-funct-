/* MMDJ FUNCT - réglages d’apparence et de calcul */
window.Settings = (() => {
  const mq=matchMedia('(prefers-color-scheme: dark)');
  function apply() { const s=Store.d.set;
    document.documentElement.dataset.theme=s.theme==='auto'?(mq.matches?'dark':'light'):s.theme;
    document.documentElement.style.fontSize=(Number(s.size)||16)+'px'; }
  function init(onChange) {
    const bind=(id,key)=>{ const el=document.getElementById(id); el.value=Store.d.set[key]; el.onchange=()=>{ Store.d.set[key]=el.value; Store.save(); apply(); onChange(); }; };
    bind('pTheme','theme'); bind('pSize','size'); bind('pPrec','prec');
    mq.addEventListener('change',()=>{ apply(); onChange(); }); apply(); }
  return {init,apply};
})();
