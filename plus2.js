/* MMDJ FUNCT 2.2 : résidus, cours avancés, interface anglaise */
(g => {
function residues(src,a,b,r) {
  const node=M.parse(src,['z','i']);
  const put=(n,z)=>n.t==='var'&&n.n==='z'?z:{...n,...(n.a&&{a:put(n.a,z)}),...(n.b&&{b:put(n.b,z)})};
  const sum=N=>{ let re=0,im=0; for (let k=0;k<N;k++) { const t=2*Math.PI*(k+.5)/N, u=r*Math.cos(t), v=r*Math.sin(t);
      const w=M.cev(put(node,{t:'+',a:{t:'num',v:a+u},b:{t:'*',a:{t:'num',v:b+v},b:{t:'var',n:'i'}}}));
      re+=w.re*u-w.im*v; im+=w.re*v+w.im*u; } return [re/N,im/N]; };
  const p=sum(512), q=sum(1024);
  if (!(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-7*(1+Math.hypot(...q)))) throw new Error('Calcul instable : un pôle ou une coupure touche le cercle.');
  return q.map(x=>Math.abs(x)<1e-9?0:x); }
g.M.residues=residues;
const add=(id,level,title,body,q)=>M.courses.push({id,level,title,ex:'',body,quiz:[q]});
add('residus','Master','Analyse complexe : résidus',[['Définition','$f$ est holomorphe sur un ouvert si elle y est dérivable au sens complexe.'],['Théorème des résidus','Pour $f$ holomorphe sauf en des pôles isolés, hors d’un cercle $C$ parcouru dans le sens direct : $\\oint_C f(z)dz=2i\\pi\\sum \\mathrm{Res}(f,a_k)$, les $a_k$ étant intérieurs.'],['Exemple','$f(z)=\\frac1{z^2+1}$ : $\\mathrm{Res}(f,i)=\\frac1{2i}$.']],['Résidu de $1/z$ en 0 ?',['$1$','$0$','$2i\\pi$'],'C’est le coefficient de $1/z$.']);
add('groupes','Master','Algèbre abstraite : groupes',[['Définition','Un groupe est un ensemble muni d’une loi associative, avec un neutre, où tout élément a un inverse.'],['Théorème de Lagrange','Dans un groupe fini, l’ordre d’un sous-groupe divise l’ordre du groupe.'],['Démonstration','Les classes $aH$ forment une partition de $G$ et ont toutes $|H|$ éléments.']],['Un groupe d’ordre 7 a combien de sous-groupes ?',['$2$','$7$','$1$'],'7 est premier : $\\{e\\}$ et $G$.']);
add('topo','Master','Topologie',[['Définition','Une topologie est une famille d’ouverts contenant $\\emptyset$ et $X$, stable par réunion quelconque et intersection finie.'],['Compacité','Un espace est compact (au sens de Borel-Lebesgue, et séparé) si de tout recouvrement ouvert on extrait un recouvrement fini.'],['Théorème','Une partie de $\\mathbb R^n$ est compacte si et seulement si elle est fermée et bornée.']],['$]0;1[$ est-il compact ?',['non','oui','seulement dans $\\mathbb R^2$'],'Il n’est pas fermé dans $\\mathbb R$.']);
add('geodiff','Doctorat','Géométrie différentielle : courbure',[['Courbure d’une courbe plane','Pour $\\gamma(t)=(x,y)$ régulière : $\\kappa=\\frac{x’y’’-y’x’’}{(x’^2+y’^2)^{3/2}}$.'],['Surfaces','La courbure de Gauss est $K=k_1k_2$, produit des courbures principales.'],['Theorema egregium','$K$ ne dépend que de la métrique de la surface.']],['Courbure de Gauss d’un cylindre ?',['$0$','$1$','$1/R$'],'Une courbure principale est nulle.']);
if (typeof document==='undefined') return;
const $=id=>document.getElementById(id);
$('tools').insertAdjacentHTML('beforeend','<div class="card"><h2>Résidus (analyse complexe)</h2><label>f(z) <input id="rF" value="1/(z^2+1)"></label><label>Centre : partie réelle <input id="rA" type="number" value="0"></label><label>Centre : partie imaginaire <input id="rB" type="number" value="1"></label><label>Rayon <input id="rR" type="number" value="0.5"></label><button id="rGo" class="primary">Calculer</button><p id="rOut"></p></div>');
$('rGo').onclick=()=>{ try { const [x,y]=residues($('rF').value,+$('rA').value,+$('rB').value,+$('rR').value);
  $('rOut').textContent='Somme des résidus dans le cercle ≈ '+M.fmt(x,8)+(y<0?' − ':' + ')+M.fmt(Math.abs(y),8)+'i (intégrale = 2iπ × cette somme)'; } catch(e) { $('rOut').textContent=e.message; } };
const EN={Accueil:'Home','Étude':'Study',Graphe:'Graph',Calcul:'Calc','Algèbre':'Algebra',Exos:'Practice',Favoris:'Favorites',Dossiers:'Folders','Récents':'Recent','Étude de fonction':'Function analysis',Grapheur:'Grapher','Calculatrice scientifique':'Scientific calculator',Statistiques:'Statistics',Exercices:'Exercises',Outils:'Tools',Cours:'Courses','Examen blanc':'Mock exam','Paramètres':'Settings',Tracer:'Plot',Recentrer:'Reset view','Animer a':'Animate a',Calculer:'Compute',Corriger:'Check',Quiz:'Quiz','PDF':'PDF','Supprimer les cours importés':'Delete imported courses','Prénom':'First name',Niveau:'Level','Thème':'Theme',Automatique:'Automatic',Clair:'Light',Sombre:'Dark','Taille du texte':'Text size',Petite:'Small',Normale:'Normal',Grande:'Large','Chiffres significatifs':'Significant figures','Exporter mes données':'Export my data',Importer:'Import','Réinitialiser':'Reset','Confidentialité':'Privacy','Conditions d’utilisation':'Terms of use',Police:'Font','Couleur principale':'Main color','Dérivées':'Derivatives','Racines et intersections':'Roots and intersections','Optimisation sous contrainte':'Constrained optimization','Résidus (analyse complexe)':'Residues (complex analysis)','Importer des cours':'Import courses'};
const words=[]; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while (w.nextNode()) { const n=w.currentNode, k=n.nodeValue.trim(); if (EN[k]) words.push([n,n.nodeValue,n.nodeValue.replace(k,EN[k])]); }
$('pSize').closest('label').insertAdjacentHTML('afterend','<label>Langue / Language <select id="pLang"><option value="fr">Français</option><option value="en">English (menus)</option></select></label>');
const lang=()=>{ const en=Store.d.set.lang==='en'; words.forEach(([n,fr,e])=>n.nodeValue=en?e:fr); $('pLang').value=en?'en':'fr'; };
$('pLang').onchange=e=>{ Store.d.set.lang=e.target.value; Store.save(); lang(); }; lang();
})(globalThis);
