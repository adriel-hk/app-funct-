/* MMDJ FUNCT - interface : outils, cours, examens, assistant, dossiers, profil */
(() => {
const $=id=>document.getElementById(id), {esc,lines,go,toast}=window.UI;
const err=(el,e)=>{ el.innerHTML='<p class="err">'+esc(e.message)+'</p>'; };

/* outils */
const groups=[...new Set(M.tools.map(t=>t[1]))];
$('tSel').innerHTML=groups.map(g=>'<optgroup label="'+esc(g)+'">'+M.tools.filter(t=>t[1]===g).map(t=>'<option value="'+t[0]+'">'+esc(t[2].split(' (')[0])+'</option>').join('')+'</optgroup>').join('');
function tool() { const t=M.tools.find(t=>t[0]===$('tSel').value);
  $('tForm').innerHTML=(t[2].includes(' (')&&t[0]==='unit'?'<p class="hint">'+esc(t[2])+'</p>':'')+t[3].map(([n,l,d])=>'<label class="field">'+esc(l)+'<input name="'+n+'" value="'+esc(d)+'" autocapitalize="off" spellcheck="false"></label>').join('')+'<button class="primary">Calculer</button>';
  $('tOut').innerHTML=''; }
$('tSel').onchange=tool; tool();
$('tForm').onsubmit=e=>{ e.preventDefault(); const t=M.tools.find(t=>t[0]===$('tSel').value);
  try { $('tOut').innerHTML=lines(t[4](Object.fromEntries(new FormData($('tForm'))))); } catch(x) { err($('tOut'),x); } };

/* cours */
const LEVELS=['Collège','Lycée','Licence','Master','Doctorat'];
function courseList() { const done=M.courses.filter(c=>Store.d.quiz[c.id]===c.quiz.length).length;
  $('cProg').value=done; $('cProg').max=M.courses.length; $('cProgT').textContent=done+' / '+M.courses.length+' chapitres validés';
  $('cList').innerHTML=LEVELS.map(l=>'<h3>'+l+'</h3>'+M.courses.filter(c=>c.level===l).map(c=>'<button class="wide" data-c="'+c.id+'">'+esc(c.title)+(c.id in Store.d.quiz?' — '+Store.d.quiz[c.id]+'/'+c.quiz.length:'')+'</button>').join('')).join('');
  $('cList').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>openCourse(b.dataset.c)); }
function openCourse(id) { const c=M.courses.find(c=>c.id===id); go('courses');
  const qs=c.quiz.map((q,i)=>{ const order=q[1].map((_,k)=>k).sort(()=>Math.random()-.5);
    return '<fieldset><legend>'+lines([q[0]])+'</legend>'+order.map(k=>'<label class="choice"><input type="radio" name="q'+i+'" value="'+k+'"> '+lines([q[1][k]])+'</label>').join('')+'<div class="why" hidden>'+lines([q[2]])+'</div></fieldset>'; }).join('');
  $('cView').innerHTML='<div class="card"><h2>'+esc(c.title)+'</h2>'+c.body.map(([h,t])=>'<h3>'+esc(h)+'</h3>'+lines([t])).join('')+'</div><div class="card"><h2>Quiz</h2><form id="qz">'+qs+'<button class="primary">Corriger</button></form><p id="qzOut"></p>'+(c.ex?'<button id="qzEx">S’entraîner sur ce chapitre</button>':'')+'</div>';
  $('qz').onsubmit=e=>{ e.preventDefault(); const d=new FormData($('qz')); let n=0;
    $('qz').querySelectorAll('fieldset').forEach((f,i)=>{ const good=d.get('q'+i)==='0'; n+=good; f.className=good?'good':'bad'; f.querySelector('.why').hidden=false; });
    Store.d.quiz[c.id]=Math.max(n,Store.d.quiz[c.id]||0); Store.save(); $('qzOut').textContent='Résultat : '+n+' / '+c.quiz.length; courseList(); };
  if (c.ex) $('qzEx').onclick=()=>{ $('xType').value=c.ex; $('xNew').click(); go('train'); };
  $('cView').scrollIntoView(); }
/* cours importés */
const IK='mmdj-funct-cours';
function readCourses(name,text) {
  let list;
  if (/\.json$/i.test(name)) { const o=JSON.parse(text); list=o.cours||o; }
  else { const c={titre:'',niveau:'Licence',sections:[]};
    for (const l of text.split(/\r?\n/)) { let m;
      if ((m=l.match(/^## +(.+)/))) c.sections.push([m[1],'']); else if ((m=l.match(/^# +(.+)/))) c.titre=m[1];
      else if ((m=l.match(/^niveau *: *(.+)/i))) c.niveau=m[1].trim(); else if (l.trim()) { if (!c.sections.length) c.sections.push(['Cours','']); const s=c.sections[c.sections.length-1]; s[1]+=(s[1]?' ':'')+l.trim(); } }
    list=[c]; }
  if (!Array.isArray(list)||!list.length) throw new Error('Aucun cours trouvé.');
  return list.map(c=>{ if (!c||!c.titre||!LEVELS.includes(c.niveau)||!Array.isArray(c.sections)||!c.sections.length) throw new Error('Chaque cours doit avoir un titre, un niveau ('+LEVELS.join(', ')+') et du contenu.');
    const quiz=(Array.isArray(c.quiz)?c.quiz:[]).filter(q=>Array.isArray(q)&&Array.isArray(q[1])&&q[1].length>1).map(q=>[String(q[0]),q[1].map(String),String(q[2]||'')]);
    return {id:'imp-'+c.niveau+'-'+c.titre,level:c.niveau,title:String(c.titre),ex:'',body:c.sections.map(s=>[String(s[0]),String(s[1])]),quiz,imported:true}; }); }
function addCourses(a) { for (const c of a) { const i=M.courses.findIndex(x=>x.id===c.id); i<0?M.courses.push(c):M.courses[i]=c; } }
const saveCourses=()=>localStorage.setItem(IK,JSON.stringify(M.courses.filter(c=>c.imported)));
try { addCourses(JSON.parse(localStorage.getItem(IK)||'[]')); } catch(e) {}
$('courses').querySelector('.card').insertAdjacentHTML('beforeend','<div class="row"><label class="btn">Importer des cours<input type="file" id="cImp" accept=".json,.txt,.md" multiple hidden></label><button id="cDel">Supprimer les cours importés</button></div><p class="hint">Fichier .txt ou .md : « # Titre », « Niveau: Master », puis « ## Section ». Le format .json permet aussi les quiz.</p><p id="cMsg"></p>');
$('cImp').onchange=async e=>{ let n=0; try { for (const f of e.target.files) { if (f.size>500000) throw new Error('Fichier trop gros (500 ko au plus).'); const a=readCourses(f.name,await f.text()); addCourses(a); n+=a.length; } saveCourses(); $('cMsg').textContent=n+' cours importé(s).'; } catch(x) { $('cMsg').textContent='Importation impossible : '+x.message; } e.target.value=''; courseList(); };
$('cDel').onclick=()=>{ if (!$('cDel').dataset.sure) { $('cDel').dataset.sure=1; $('cDel').textContent='Toucher encore pour confirmer'; return; } M.courses=M.courses.filter(c=>!c.imported); saveCourses(); delete $('cDel').dataset.sure; $('cDel').textContent='Supprimer les cours importés'; $('cView').innerHTML=''; courseList(); };
courseList();

/* examen blanc */
let exam=null, timer=null;
const history=()=>{ $('eHist').innerHTML=Store.d.exams.slice(0,8).map(e=>'<li class="hint">'+new Date(e.at).toLocaleDateString('fr-FR')+' : '+e.note+' / 20</li>').join(''); };
$('eStart').onclick=()=>{ const types=['derivative','roots','integral','affine','sequence'];
  exam=Array.from({length:10},(_,i)=>M.exercise(types[i%5],1+(i>=5))); const end=Date.now()+Number($('eTime').value)*60000;
  $('eForm').innerHTML=exam.map((x,i)=>'<fieldset><legend>Question '+(i+1)+'</legend>'+lines([x.q])+'<input name="r'+i+'" autocapitalize="off" spellcheck="false"><div class="why" hidden></div></fieldset>').join('')+'<button class="primary">Rendre la copie</button>';
  clearInterval(timer); const tick=()=>{ const s=Math.max(0,Math.round((end-Date.now())/1000)); $('eClock').textContent=Number($('eTime').value)?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'Sans limite'; if (!s&&Number($('eTime').value)) finish(); };
  if (Number($('eTime').value)) timer=setInterval(tick,500); tick(); $('eNote').textContent=''; };
function finish() { if (!exam) return; clearInterval(timer); const d=new FormData($('eForm')); let n=0;
  $('eForm').querySelectorAll('fieldset').forEach((f,i)=>{ let good=false; try { good=!!String(d.get('r'+i)).trim()&&exam[i].check(d.get('r'+i)); } catch(e) {} n+=good; f.className=good?'good':'bad'; const w=f.querySelector('.why'); w.hidden=false; w.innerHTML=lines([exam[i].sol]); f.querySelector('input').readOnly=true; });
  exam=null; $('eForm').querySelector('button').remove(); $('eNote').textContent='Note : '+(n*2)+' / 20'; Store.d.exams.unshift({note:n*2,at:Date.now()}); Store.d.exams=Store.d.exams.slice(0,30); Store.save(); history(); }
$('eForm').onsubmit=e=>{ e.preventDefault(); finish(); };
$('ePrint').onclick=()=>print(); history();

/* assistant */
const KEY='mmdj-funct-ai';
const conf=()=>{ try { return JSON.parse(localStorage.getItem(KEY))||{}; } catch(e) { return {}; } };
const setConf=c=>{ try { localStorage.setItem(KEY,JSON.stringify(c)); } catch(e) {} };
function bubble(html,me) { const d=document.createElement('div'); d.className='bubble'+(me?' me':''); d.innerHTML=html; $('chat').append(d); d.scrollIntoView({block:'nearest'}); return d; }
function external(q) { const c=conf(); if (!c.key||!c.model) return;
  const b=document.createElement('button'); b.textContent='Demander à l’IA externe';
  b.onclick=async()=>{ b.remove(); const d=bubble('…'); try { const t=await M.ai.ask(c.key,c.model,Store.d.level,q); d.innerHTML='<p class="note">Réponse d’une IA externe, non vérifiée par le moteur.</p><div class="pre">'+esc(t)+'</div>'; } catch(x) { err(d,x); } };
  $('chat').append(b); }
$('fAsk').onsubmit=e=>{ e.preventDefault(); const q=$('ask').value.trim(); if (!q) return; bubble(esc(q),true); $('ask').value='';
  try { const r=M.ai.answer(q), d=bubble(lines(r.lines));
    if (r.action) { const b=document.createElement('button'); b.textContent='Ouvrir'; const [k,v]=r.action; b.onclick=()=>k==='course'?openCourse(v):window.UI.open(k,v); d.append(b); }
    external(q); } catch(x) { bubble('<span class="err">'+esc(x.message)+'</span>'); external(q); } };
const fillModels=(ids,cur)=>{ $('aiModel').innerHTML=ids.map(i=>'<option'+(i===cur?' selected':'')+'>'+esc(i)+'</option>').join(''); };
{ const c=conf(); $('aiKey').value=c.key||''; if (c.model) fillModels([c.model],c.model); }
$('aiLoad').onclick=async()=>{ const key=$('aiKey').value.trim(); if (!key) return toast('Collez d’abord votre clé.');
  try { const ids=await M.ai.models(key); fillModels(ids,conf().model); setConf({key,model:$('aiModel').value}); toast('Clé enregistrée. Choisissez un modèle de texte.'); } catch(x) { toast(x.message); } };
$('aiModel').onchange=()=>setConf({key:$('aiKey').value.trim(),model:$('aiModel').value});
$('aiDel').onclick=()=>{ try { localStorage.removeItem(KEY); } catch(e) {} $('aiKey').value=''; $('aiModel').innerHTML=''; toast('Clé effacée.'); };

/* dossiers, import d'expressions, profil */
function folders() { const F=Store.d.folders;
  $('dList').innerHTML=Object.keys(F).map(n=>'<details><summary>'+esc(n)+' ('+F[n].length+')</summary>'+F[n].map(e=>'<button class="wide" data-open="'+esc(e)+'">'+esc(e)+'</button>').join('')+'<button data-del="'+esc(n)+'">Supprimer le dossier</button></details>').join('')||'<p class="hint">Aucun dossier.</p>';
  $('dList').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>window.UI.open('study',b.dataset.open));
  $('dList').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ if (confirm('Supprimer ce dossier ?')) { delete Store.d.folders[b.dataset.del]; Store.save(); folders(); } }); }
function addTo(name,exprs) { if (!name||name==='__proto__') return toast('Nom de dossier invalide.'); const F=Store.d.folders, cur=Object.prototype.hasOwnProperty.call(F,name)?F[name]:[];
  F[name]=[...new Set([...cur,...exprs])]; Store.save(); folders(); }
$('dAdd').onclick=()=>{ const n=$('dName').value.trim(); if (!n) return toast('Nommez le dossier.'); addTo(n,[$('expr').value]); toast('Fonction ajoutée au dossier.'); };
$('dImp').onchange=async e=>{ const file=e.target.files[0]; if (!file) return; const all=(await file.text()).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,200);
  const good=all.filter(s=>{ try { M.parse(s); return true; } catch(x) { return false; } }); if (good.length) addTo($('dName').value.trim()||'Importées',good); toast(good.length+' importée(s), '+(all.length-good.length)+' rejetée(s).'); e.target.value=''; };
folders();
const hello=()=>{ $('hello').textContent=Store.d.name?'Bonjour, '+Store.d.name:''; };
$('pName').value=Store.d.name; $('pLevel').value=Store.d.level;
$('pName').oninput=()=>{ Store.d.name=$('pName').value.slice(0,40); Store.save(); hello(); };
$('pLevel').onchange=()=>{ Store.d.level=$('pLevel').value; Store.save(); }; hello();
})();
