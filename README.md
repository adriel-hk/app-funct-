# MMDJ FUNCT 2.0

Comprendre, calculer, représenter et maîtriser les mathématiques.

Application web statique (HTML, CSS, JavaScript), sans compte, sans clé API, sans serveur.

## Mettre en ligne depuis un téléphone
1. Ouvrez https://app.netlify.com/drop et connectez-vous.
2. Envoyez le dossier décompressé `mmdj-funct` (ou le ZIP si Netlify l'accepte).
3. Ouvrez le lien dans Chrome, puis menu ⋮ > « Installer l'application ».

Après une première visite en ligne, elle fonctionne hors connexion.

## Disponible (2.0)
- Étude complète : exacte pour polynômes et fractions rationnelles (hors certaines racines de degré 3 ou plus) ; ailleurs dérivées symboliques et résultats numériques signalés.
- Grapheur : explicite, paramétrique, polaire, implicite, par morceaux ; curseur, dérivées, intersections, PNG, SVG.
- Calculatrice réelle et complexe, polynômes, matrices, systèmes, statistiques.
- Outils : Taylor, composées, réciproque, f(x,y), y' = F(x,y), a y'' + b y' + c y = 0, Laplace, Fourier, suites, vecteurs, géométrie, unités, lois binomiale et normale.
- 12 cours courts avec quiz (Collège, Lycée, Licence), exercices, examen blanc noté, progression.
- MMDJ AI hors ligne (commandes en français) ; IA externe Groq facultative avec votre clé.
- Profil local, favoris, dossiers, import d'expressions, export/import des données, thèmes.

## Non inclus
- Cours de Master et Doctorat ; analyse complexe, algèbre abstraite, topologie, géométrie différentielle, calcul tensoriel, équations aux dérivées partielles, optimisation sous contraintes.
- Interface en anglais, notifications, comptes en ligne et synchronisation.
- Choix de la police et des couleurs, animation automatique des courbes, export PDF direct (on passe par l'impression).
- MMDJ AI hors ligne ne comprend que des formulations simples.
- L'IA externe n'a été testée qu'avec un serveur simulé.

## Limites à connaître
- Un résultat numérique n'est pas une preuve. Des zéros très rapprochés ou hors de [−20 ; 20] peuvent échapper.
- Une primitive affichée est vérifiée en des points de contrôle ; « non trouvée » ne signifie pas « n'existe pas ».
- L'export PDF passe par l'impression du navigateur.

## Tests
`node tests/test.js`

Formules : KaTeX (licence MIT, voir `vendor/KATEX-LICENSE`).
