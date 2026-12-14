## Version 5.5.0 · BTS CIRA

Dans **Mon joueur → Niveau**, choisir **BTS CIRA**. Le parcours comporte 24 compétences, 72 niveaux d’entraînement et 24 missions sur huit planètes. Les étoiles des compétences communes restent acquises si le joueur change de parcours. Chaque parcours possède sa propre carte.

Dans **Entraînement → Unité imaginaire**, le choix entre *i* (par défaut) et *j* est mémorisé par joueur, quel que soit le parcours. La notation trigonométrique reste indépendante. Changer de lettre conserve les questions à réviser et les missions en cours. Les deux préférences sont incluses dans les sauvegardes exportées.

- **Sirius** inclut les équations du second degré à coefficients réels.
- **Andromède** propose quatre constructions sur le plan complexe. Touchez le repère ou utilisez les listes pour déplacer le tracé. Réglez ensuite le rayon ou l’angle si nécessaire. Un point creux marque une origine exclue.
- **Orion** demande de choisir une méthode, puis une expression intermédiaire, avant de calculer en réponse libre.
- **Épreuves spéciales → Applications industrielles** permet de faire varier la pulsation pour trois fonctions de transfert et de suivre simultanément les diagrammes de Bode et le lieu de Nyquist. Ce laboratoire est indépendant des étoiles et de la campagne.

## Version 5.4.2

Les titres qui mêlent texte et formule conservent leur espacement et une ligne de base commune. Le test de « Conjugué de 2 − 3i » mesure la distance entre la fin du mot « de » et le début du nombre.

## Version 5.4.1

Le bouton « Reprendre la mission » affiche désormais « Aurore · niveau 1 » avec une espace insécable renforcée entre le mot et le numéro. Cette séparation s’applique aussi aux autres libellés de niveau.

## Version 5.4.0

Astra Complex embarque ses polices et les conserve dans le cache hors ligne. À la première visite, le jeu télécharge environ 966 Kio de polices depuis son propre domaine. Les profils et les résultats sont conservés.

| Usage | Police | Source et licence |
|---|---|---|
| Interface, titre, graduations et clavier | Manrope variable 200–800 | [Google Fonts](https://github.com/google/fonts/tree/main/ofl/manrope) · [OFL](assets/fonts/Manrope-OFL.txt) |
| Formules MathML | STIX Two Math 2.12 | [STIX](https://github.com/stipub/stixfonts) · [OFL](assets/fonts/STIX-OFL.txt) |
| Lettres et libellés en italique | STIX Two Text Italic | [STIX](https://github.com/stipub/stixfonts) · [OFL](assets/fonts/STIX-OFL.txt) |

Les noms CSS Astra Sans, Astra Math et Astra Italic désignent les fichiers de ce dépôt. Les deux fichiers STIX proviennent du paquet stix2-otf de TeX Live 2025, convertis en WOFF sans sous-ensemble ni modification des tables. Le moteur MathML et la rastérisation restent propres à chaque navigateur. Un symbole absent des fichiers embarqués peut utiliser une police de secours.

## Version 5.3.3

Une règle commune aligne les formules sur le texte. Les tests de navigateur mesurent les écarts de ligne de base et vérifient le centrage des formules isolées. La méthode et ses limites figurent dans [l’audit](AUDIT.md).

## Version 5.3.2

La fiche Module sépare la définition géométrique de la formule. La formule et son exemple sont centrés et les carrés des variables partagent la même hauteur minimale de base.

## Version 5.3.1

Les réponses libres se saisissent exclusivement avec le pavé du jeu. Les champs restent sélectionnables et les boutons restent accessibles par Tabulation et Entrée. Les pseudonymes ne sont pas concernés.

## Version 5.3.0

Un clavier intégré aux réponses libres permet de saisir les nombres, les fractions et les radicaux ou d’écrire un complexe. Les flèches déplacent le curseur, ⇥ change de champ et C efface le champ actif. Le clavier physique reste utilisable.

## Version 5.2.8

Dans les puissances de Moivre, le point d’interrogation est traité comme une ponctuation. Les exposants fractionnaires regroupent le coefficient, i et π au numérateur. Un contrôle en thème clair vérifie les quatre réponses et l’énoncé sur 360 pixels de large.

## Version 5.2.7

Les opérations groupent les sommes et les différences, ainsi que les termes négatifs après un opérateur. Les réels et les imaginaires purs positifs s’écrivent sans parenthèses. Les formules des fiches s’alignent sur le texte et les énoncés ajustés à la largeur du téléphone ne créent plus de zone de défilement interne.

## Version 5.2.6

La règle et l’exemple de la fiche Conjugué utilisent le même symbole vectoriel que le pilotage orbital. Les énoncés et les corrections en bénéficient également.

## Version 5.2.5

Le corrigé du second degré recalcule le discriminant à partir des trois coefficients enregistrés lors de la reprise.

## Version 5.2.4

Les équations du premier degré s’écrivent désormais $2z$, $-z$ ou $(1+i)z$ selon le coefficient. Les corrections distinguent les cas $z$ et $-z$ et conservent les parenthèses nécessaires dans le discriminant. La présentation est aussi actualisée lors de la reprise d’une question enregistrée.

## Version 5.2.3

Dans Égalité intruse, une barre horizontale couvre désormais toute l’expression conjuguée. Le libellé explicite reste disponible pour les lecteurs d’écran.

## Version 5.2.2

Dans Amarrage, le vaisseau s’oriente et vole jusqu’au point choisi sur le repère ou avec les sélecteurs de coordonnées. Le point de départ reste indiqué et la solution n’apparaît qu’après validation.

## Version 5.2.1

Le pilotage orbital, le trajet proposé en correction et l’amarrage utilisent désormais un même symbole vectoriel pour le conjugué de z. La barre reste centrée sur la lettre, y compris dans Safari.

## Version 5.2.0

[Audit des 23 compétences et des 69 niveaux](AUDIT.md) · [Jouer à Astra Complex](https://girianshiido.github.io/astra-complex/)

Aurore introduit les coefficients implicites et les questions inverses en réponse libre. Les extractions nécessitant un produit ou un quotient rejoignent la synthèse de Nébula. Les corrections détaillées peuvent être consultées sans passage automatique.

Le pilotage orbital adapte les trajets aux réussites, jusqu’à sept coups minimum. Le vaisseau s’oriente dans le sens du déplacement. Le repère et les formules sont contrôlés sur Edge Windows, Chromium et WebKit.

## Version 5.1.7

Pictogrammes vectoriels du conjugué, du module et des puissances (dont exponentielle), indépendants des particularités de rendu MathML de Safari. Ajustement des accents et des exposants littéraux du moteur MathML.

## Version 5.1.6

Suppression du record général de série dans l’en-tête et de son actualisation. Les records de Survie et des épreuves spéciales, les séries de chaque mission, les étoiles, XP, grades et sauvegardes sont conservés. Le palmarès affiche explicitement le nombre de missions de campagne parfaites.

## Version 5.1.5

Corrections Edge/Chromium : séparation des styles du bilan, record de série de bonnes réponses sauvegardé par joueur, opérateurs Re/Im lisibles, barres de module appariées, suppression des scrollbars internes à MathML, lecture du laboratoire et bouton de révision harmonisés. Les anciens records de série non enregistrés ne sont pas reconstruits.

## Version 5.1.4

Passage automatique après une seconde pour les réponses correctes, correction et passage manuel en cas d’erreur. Protection contre les transitions obsolètes après changement de question ou de session.

## Version 5.1.3

Nouvelle présentation de l’académie : cartes par planète, pictogrammes mathématiques, étoiles vectorielles, niveaux visuellement distincts et bilan circulaire avec indicateurs XP et série. Adaptation aux petits écrans.

## Version 5.1.2

Fiches de découverte : formules MathML, exemples distincts, rédaction mathématique précise et définition explicite du module.

## Version 5.1.1

Retour contextuel, étoiles réelles au bilan, accès direct à la prochaine préparation et tests adaptés aux prérequis.

## Version 5.1.0

Progression pédagogique par compétence, niveaux successifs, fiches de découverte, préparation des missions selon les étoiles, menu guidé et retour direct aux entraînements. Les étoiles et campagnes existantes restent conservées.

## Version 5.0.2

Huit illustrations planétaires vectorielles enrichies, huit décors orbitaux assortis, cartes légèrement décalées et habillage discret des missions. Aucun changement de contenu mathématique ni de sauvegarde.

## Version 5.0.1

Logo vectoriel original, sept insignes distincts, trajectoires incurvées et vaisseau de progression sur la carte, panneaux planétaires colorés. Ressources locales et hors connexion.

## Version 5.0.0

Première refonte graphique : titre, emblème commun, campagne mise en avant, palette claire contrastée, jauges, sprite vectoriel du vaisseau, récompenses et boutons homogénéisés. Aucun changement de sauvegarde ou de moteur mathématique.

## Version 4.4.4

Atelier temporairement désactivé : entrée du menu, écran, chargement JavaScript/CSS et précache retirés. `workshop.js` et `workshop.css` sont conservés sans modification, ainsi que les fragments HTML dans `archive/workshop.html`. Pour une future réactivation, réintégrer les fragments, les ressources et le précache. Les statistiques existantes restent intactes.

## Version 4.4.3

Suppression de la sélection accidentelle, du zoom par double toucher et des gestes de pincement dans l’interface de jeu. Défilement, manipulation du laboratoire et édition des champs de saisie préservés.

## Version 4.4.2

Seize nouveaux portraits circulaires homogènes, galerie défilante, et distracteur représentant le terme imaginaire bi dans les QCM sur Im(z). Les profils existants sont conservés.

## Version 4.4.1

Huit illustrations planétaires vectorielles originales et distinctes, récompenses animées de conquête et de promotion, projections des composantes, produit/quotient et puissance dans le plan complexe, améliorations du focus clavier et des petits écrans. Les animations respectent la préférence de mouvement réduit.

## Version 4.4.0

Parties réelle et imaginaire dès la première mission ; coefficients entiers, fractionnaires et calculés. Réinitialisation unique des anciens joueurs et sauvegardes locales à la première ouverture (autres applications et préférences visuelles préservées).

## Version 4.3.2

Clavier mathématique réservé aux exercices en réponse libre. Suite de non-régression validée sur moteur et DOM simulé.

## Version 4.3.1

Export individuel des sauvegardes JSON et import non destructif comme nouveau joueur, animation des déplacements et clavier mathématique. Les sauvegardes ne sont jamais envoyées à un serveur.

## Version 4.3.0

Pilotage orbital à budget de carburant, amarrage par placement dans le plan, détection d’égalité fausse, épreuves spéciales de campagne facultatives et récompensées une fois par monde et parcours, clavier mathématique et entrée unique pour les entraînements.

## Version 4.2.3

Alignement des lettres des vecteurs sur la ligne de base du texte, indépendamment de la hauteur de leur flèche.

## Version 4.2.2

Carte stellaire interactive avec trajectoire de progression, sélection des planètes et panneau de missions compact.

## Version 4.2.1

Notation des vecteurs avec flèche MathML, y compris dans les corrections sauvegardées ; flèches orientées dans les figures des vecteurs et des triangles.

## Version 4.2.0

Sauvegarde des missions de campagne en cours par parcours, poursuite directe de la campagne, mode Survie (30 questions, six vagues, trois vies), sept grades et neuf distinctions, corrections détaillées repliées après une réussite et préférences d’entraînement mémorisées.

# Astra Complex — [Jouer](https://girianshiido.github.io/astra-complex/)

## Version 4.1.5

Suppression du dernier joueur (création d’un joueur vierge après confirmation), actions de gestion visibles, protection des raccourcis clavier et cache PWA isolé par adresse de déploiement.

## Version 4.1.4

Nouvelle icône spatiale originale, emblème z et anneau orbital, en PNG 192 et 512 pixels pour la PWA et 180 pixels pour iOS.

## Version 4.1.3

Fond spatial original illustré, fenêtre de joueur translucide, huit portraits recadrés au format carré pour un affichage circulaire homogène, et sélection accessible sur mobile. Images WebP intégrées au cache hors connexion.

## Version 4.1.0

Écran titre animé, menu principal, nouvelle fiche joueur, cadrage des portraits et formulation des questions de géométrie.

# Astra Complex

Un jeu pédagogique autonome pour s’entraîner au calcul avec les nombres complexes.

## Fonctionnalités

- quatre entraînements ciblés et un défi mixte ;
- difficulté adaptative sur trois niveaux ;
- correction guidée en trois étapes après chaque réponse ;
- réponses incorrectes construites à partir des erreurs classiques ;
- diagnostic personnalisé lorsqu’une erreur est reconnue ;
- statistiques de réussite par opération et conseil de fin de série ;
- bilan de fin de série et record enregistré localement ;
- thèmes clair et sombre ;
- navigation au clavier et mise en page adaptée aux mobiles ;
- aucune inscription, aucun serveur et aucune donnée transmise.

## Version 4.0.3

Huit portraits d’astronautes illustrés par génération d’images, recadrés en carrés de 200 × 200 pixels et optimisés au format WebP. Les identifiants des avatars et les sauvegardes sont conservés.

## Version 4.0.2

Huit avatars astronautes SVG originaux, quatre personnages masculins et quatre féminins. Pseudo, avatar et parcours modifiables depuis l’avatar dans l’en-tête. Les changements de pseudo ou d’avatar ne nécessitent pas de rechargement ; le changement de parcours conserve les sauvegardes et recharge l’application.

## Version 4.0.1

Les opérations algébriques usuelles font partie de la campagne et du système de révision. Corrections graphiques animées à la demande : conjugué, module, argument, somme, différence, conversions, produit et quotient trigonométriques, racines et géométrie des affixes. Compatible avec la préférence de réduction des animations.

## Version 4.0

Campagne par parcours scolaire, profils indépendants, rappels espacés (10 minutes après erreur, puis 1/3/7/14/30 jours), défi quotidien déterministe reprenable et effets sonores. 1re STI2D : formes algébrique et trigonométrique, affixes ; terminale STI2D : exponentielle, opérations trigonométriques, équations linéaires et z²=a réel ; maths expertes : Moivre, racines, second degré général et configurations. Références : BO spécial n° 1 du 22 janvier 2019 et n° 8 du 25 juillet 2019, programmes de spécialité STI2D et maths expertes. Les sauvegardes restent locales.

## Version 3.4

Atelier de résolution pas à pas : arbre d’expression sélectionnable, règles de réécriture exactes (distribution, regroupement, conjugué, quotient, puissances, i²), cinq familles d’exercices et trois difficultés, historique, annulation et indices. Vérification des égalités dans ℚ(i), statistiques locales. La notation exponentielle de l’angle nul est e^(0i).

## Version 3.3

Sept nouveaux entraînements : forme exponentielle, puissances entières et Moivre, racines de l’unité, équations zⁿ = a (ensembles complets), second degré, affixes de vecteurs et de milieux/distances, classification de triangles en un sommet. QCM et saisie exacte, sauf classification (QCM). Mission avancée mixte, seize compétences et 48 étoiles. Aucune distinction de filière.

## Version 3.2

Laboratoire avancé à deux complexes déplaçables : somme, différence, produit et quotient, calcul exact des affixes et modules, arguments principaux en radians ou degrés, construction géométrique, cercle unité, repère de manipulation fixe de −5 à 5, vue d’ensemble à la demande lorsque le résultat sort du cadre, exemples et saisie des coordonnées. Les modes historiques restent accessibles.

## Version 3.1.1

Notation trigonométrique configurable : [ρ, θ] par défaut, ou ρ(cos(θ) + sin(θ)i). Le choix est mémorisé et s’applique aux questions, aux réponses et aux corrections, y compris aux erreurs enregistrées.

## Version 3.1

Quatre missions de trigonométrie complexe : conversions dans les deux sens, produit et quotient. Modules et coefficients exacts (radicaux rationnels), angles remarquables, réduction des arguments dans ]−π ; π], corrections en MathML, saisie libre et QCM. Les niveaux de difficulté ne correspondent à aucune filière scolaire. Progression et erreurs conservées.

## Version 3.0

Nouvelle Académie orbitale : cinq compétences supplémentaires (conjugué, module exact, argument principal, puissances de i et quotients rationnels), trois niveaux, QCM et réponse libre, missions mixtes, étoiles, XP et révision locale des erreurs. Le laboratoire affiche aussi module et argument. L’application est installable en PWA avec fonctionnement hors ligne après chargement et contrôle explicite des mises à jour. Sous iOS, utiliser Safari > Partager > Sur l’écran d’accueil. Les records historiques sont conservés.

## Version 2.0

La version 2 ajoute un laboratoire interactif du plan complexe. On peut y déplacer un point à la souris, au toucher ou au clavier, puis visualiser son conjugué, son opposé et sa multiplication par `i`. Un défi de placement en cinq manches permet aussi de travailler la lecture des coordonnées avec un record conservé sur l’appareil.

## Version 1.1

La version 1.1 enrichit la dimension pédagogique du jeu : les distracteurs ne sont plus de simples valeurs proches, mais représentent des erreurs de méthode identifiables. Les corrections et le bilan s’adaptent alors à la réponse choisie.

## Lancer le jeu

Ouvrir `index.html` dans un navigateur ou servir le dossier avec un serveur web local.

## Publication

Le projet est conçu pour être publié directement avec GitHub Pages depuis la branche principale.

## Tests de non-régression

Depuis la racine du dépôt : `node tests/audit.cjs` (Node.js, aucune dépendance). Générateurs déterministes, options, figures, transitions de campagne, suppression du dernier joueur, reprise, survie, défi quotidien et notation vectorielle. Les tests de parcours simulent le DOM ; ils ne remplacent pas un test de rendu sur Safari/iPhone.

### Tests navigateur

La suite `tests/browser.cjs` couvre les parcours de démarrage, réinitialisation, première mission, reprise, réponse libre, pilotage et fonctionnement hors connexion sur Chromium ; les tests de parcours et de débordement horizontal sont prévus sur Chromium et WebKit en 375 × 667 et 667 × 375. Exécution : `npm install --no-save --no-package-lock playwright@1.56.1`, `npx playwright install chromium webkit`, `node tests/browser.cjs`. Les navigateurs simulés ne remplacent pas un iPhone réel.
