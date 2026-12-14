# Astra Complex · Audit pédagogique et graphique 5.5.0

La première STI2D compte 13 compétences, la terminale STI2D en compte 18, Maths expertes en compte 23 et le BTS CIRA en compte 24. Chaque ligne ci-dessous décrit les trois niveaux d’un entraînement. Il s’agit d’une analyse des prérequis internes au jeu, sans certification de conformité à un programme officiel.

## BTS CIRA · complément de la version 5.5.0

Le [référentiel de spécialité, S3, p. 43](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/BTS_controle_industriel_regulation_automatique.pdf#page=46) exclut le paragraphe « Transformations ». Les 18 compétences du parcours Terminale sont reprises. Les équations générales du second degré sont communes avec Maths expertes. Les cinq lignes suivantes complètent le parcours.

| Compétence | Reconnaissance | Technique | Autonomie |
|---|---|---|---|
| Partie réelle imposée | Identifier une verticale | Tenir compte du décalage réel | Développer un produit pour déterminer quelle coordonnée fixer |
| Partie imaginaire imposée | Identifier une horizontale | Tenir compte du décalage imaginaire | Exploiter le signe et la position des coefficients après multiplication |
| Module imposé | Reconnaître centre et rayon | Construire un cercle décentré | Factoriser pour retrouver centre et rayon |
| Argument imposé | Lire une direction | Construire une demi-droite décalée, origine exclue | Soustraire un quart de tour et retrouver l’origine |
| Choisir la bonne forme | Identifier une règle de calcul | Sélectionner une écriture équivalente | Saisir les deux coefficients du résultat sans choix proposé |

Les quatre premières compétences mobilisent les coordonnées, le module et l’argument déjà étudiés puis le calcul algébrique de Nébula. La réponse porte sur le lieu entier. Les exercices utilisent des rayons strictement positifs et des angles multiples de 45°. La dernière compétence mobilise les formes algébrique et exponentielle. La règle des puissances entières est explicitée dans la fiche d’Orion.

La simulation optionnelle couvre les pulsations positives de 0,01 à 100 rad/s, avec 100 intervalles par décade. Chaque modèle propose une cible de phase à un degré près. Le module et la phase proviennent de la même valeur complexe que les trois tracés.

## Ce qui change pour l’élève

- Dans Aurore, la lecture de la partie imaginaire de $5-i$ exige de reconnaître le coefficient $-1$. Au niveau 3, chaque série de huit questions couvre les huit situations prévues, dans un ordre aléatoire. La saisie est obligatoire pour les deux composantes, y compris en campagne.
- Une question telle que $\operatorname{Im}((1+2i)/(1-i))$ mobilise le quotient. La synthèse de Nébula contient une extraction après multiplication et une après division, une fois les prérequis validés.
- Les erreurs entraînent une correction détaillée. Après une réussite, ouvrir la méthode suspend l’enchaînement automatique. L’élève peut alors lire les étapes et explorer la figure à son rythme.
- Les progressions enregistrées restent acquises. Une mission suspendue ou une erreur déjà enregistrée conserve son énoncé d’origine pour que la reprise reste fidèle.

## Diagnostic et priorités

La carte est cohérente pour acquérir les premières notions dans l’ordre proposé. En revanche, la troisième étoile ne mesure pas partout la même autonomie. Dans la plupart des entraînements, il reste possible de reconnaître une réponse sans la construire.

| Priorité | Observation | Décision pour la version 5.2 |
|---|---|---|
| Critique | Dans Aurore, le niveau 3 de lecture réclamait le développement d’un produit ou la rationalisation d’un quotient. | Retirer ces calculs des deux entraînements et les évaluer dans Nébula. |
| Haute | Les trois niveaux du conjugué changeaient surtout la taille des entiers. Les deux derniers niveaux d’argument utilisaient les mêmes directions. | Introduire le problème inverse pour le conjugué, puis distinguer axes, diagonales et angles remarquables pour l’argument. |
| Haute | La première rencontre avec les affixes demandait déjà une différence ou une moyenne de deux affixes. | Commencer par un point. Établir le lien avec les coordonnées avant d’utiliser deux points. |
| Haute | La fiche sur les triangles enseignait Pythagore alors que la correction utilisait le produit scalaire. | Expliquer comment tester séparément l’égalité des longueurs et l’orthogonalité. |
| Haute | Une réponse juste laissait une seconde pour accéder à sa justification. | L’ouverture de la correction suspend le passage automatique. La durée d’une seconde reste celle du jeu ordinaire. |
| Moyenne | Dans Orion, la recherche de toutes les racines précédait l’étude des puissances. | Présenter Moivre, puis les racines de l’unité, puis l’équation générale. |
| Moyenne | Les tests de navigateur s’arrêtaient avant de contrôler la majorité du parcours. | Distinguer le texte de sa casse visuelle et mesurer les éléments internes, y compris les formules dans les réponses et les corrections. |

### Interpréter le score de l’élève

Une étoile d’entraînement demande au moins six réussites sur huit. Sous l’hypothèse de huit choix indépendants uniformes parmi quatre réponses, la probabilité de réussir au hasard vaut $277/65536$, soit environ 0,42 %. Le problème le plus sérieux est la possibilité d’éliminer des réponses par leur forme. Par exemple, un élève peut écarter un terme contenant $i$ sans savoir donner spontanément le coefficient de $-i$.

| Erreur observée | Ce qu’il faut vérifier | Question de transfert |
|---|---|---|
| Donner $-3i$ comme partie imaginaire de $-3i+2$ | Distinction entre terme et coefficient | Quelle est la partie imaginaire de $-i$ ? |
| Donner $0$ pour la partie imaginaire de $5-i$ | Sens de l’unité implicite et du signe | Écrire un complexe de partie réelle 5 et de partie imaginaire $-1$. |
| Inverser les deux valeurs dans $a+bi=7i$ | Rôle du terme absent | Identifier les deux coefficients dans $a+bi=-4$. |
| Choisir systématiquement un angle positif | Sens de l’orientation et intervalle demandé | Comparer les arguments principaux de $-1+i$ et de $-1-i$. |
| Reconnaître la bonne réponse sans savoir l’expliquer | Passage de la reconnaissance à la production | Refaire un exercice analogue en saisie libre après un délai. |

La révision espacée reprend l’exercice fautif. Cette répétition aide à stabiliser la méthode mais peut aussi mesurer la mémoire de l’énoncé. Pour vérifier le transfert, faire varier les données tout en conservant l’obstacle mathématique.

### Points à observer en classe

1. **Addition, second degré et triangles.** La progression repose encore en partie sur la taille des nombres. Les variantes les plus utiles seraient la recherche d’un terme manquant, la reconstruction d’une équation à partir de ses racines et la justification séparée des deux propriétés d’un triangle.
2. **Racines et familles de solutions.** Le QCM montre déjà la forme générale. La saisie du module et de l’angle initial vérifie deux paramètres, mais ne demande pas à l’élève d’expliciter le domaine de l’indice. Faire écrire l’ensemble complet sur papier pour contrôler ce point.
3. **Réussite durable.** Les étoiles ne distinguent pas les réponses données par choix de celles produites par saisie. Comparer les résultats immédiats avec une nouvelle série sans choix quelques jours plus tard avant de conclure à la maîtrise.
4. **Lecture du plan.** Les figures de correction ne sont accessibles qu’après validation. Les points très proches ou confondus restent à examiner sur appareil physique, particulièrement pour les produits de grand module et les polygones à nombreux sommets.

## Les 69 niveaux

| Monde et compétence | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|
| Aurore · Partie réelle | Lire le terme réel | Reconnaître le terme réel après le terme en $i$, ou son absence | Saisir sans choix, reconnaître les termes implicites, identifier une inconnue et reconstruire |
| Aurore · Partie imaginaire | Lire le coefficient, distinguer $b$ de $bi$ | Ordre inversé, coefficient nul ou fractionnaire | Distinguer $i$, $-i$, $0$, lire $i\sqrt3$, résoudre une identification et reconstruire |
| Aurore · Conjugué | Garder l’abscisse, opposer l’ordonnée | Termes permutés ou absents | Retrouver $z$ connaissant son conjugué |
| Aurore · Module | Axes, origine et triplets de Pythagore | Calcul et simplification de radicaux | Retrouver une ordonnée avec la contrainte $x\geq0$ pour garantir l’unicité |
| Aurore · Argument | Demi-axes et convention en $\pi$ | Diagonales et quadrants | Angles de référence $\pi/6$ et $\pi/3$ par normalisation |
| Aurore · Affixes | Passer de $(a,b)$ à $a+bi$ | Vecteur ou milieu calculé en coordonnées réelles | Lire deux affixes puis calculer une distance par Pythagore |
| Nébula · Addition | Additionner les composantes | Étendre aux entiers relatifs plus grands | Réordonner les termes avant de regrouper |
| Nébula · Soustraction | Soustraire les composantes | Soustraire un coefficient négatif | Réordonner puis distribuer le signe |
| Nébula · Multiplication | Multiplier par $i$ ou $-i$ | Développer deux binômes | Identifier les termes permutés puis développer |
| Nébula · Puissances de $i$ | Cycle court | Réduction d’un grand exposant | Reste euclidien d’un exposant négatif |
| Nébula · Quotient | Norme carrée du diviseur égale à 2, résultat entier | Rationaliser et réduire les fractions | Diviseurs plus variés, extraction d’une composante en synthèse |
| Kepler · Vers la forme trigonométrique | Axes et diagonales | Angles usuels et modules irrationnels | Modules fractionnaires ou irrationnels inférieurs à 2 |
| Kepler · Vers la forme algébrique | Valeurs aux axes et diagonales | Valeurs remarquables et signes | Produits de fractions et de radicaux |
| Hélios · Produit trigonométrique | Multiplier les modules, ajouter les angles | Diversifier les angles et modules | Privilégier les franchissements de la coupure de l’argument principal |
| Hélios · Quotient trigonométrique | Diviser les modules, soustraire les angles | Rapports exacts de radicaux | Réduire les différences d’angles et les fractions |
| Véga · Exponentielle | Passer de la forme algébrique à l’exponentielle | Convertir dans les deux sens | Changer de représentation de départ et traiter les modules fractionnaires |
| Sirius · Premier degré | Coefficient réel non nul | Coefficient complexe sur une diagonale | Coefficient complexe général et quotient exact |
| Sirius · Carré réel | Carrés parfaits, opposés et zéro | Radicaux simples, réels ou imaginaires | Extraire un carré du radicande |
| Sirius · Second degré | Équation unitaire, discriminant négatif | Coefficient dominant variable, différents signes du discriminant | Discriminant et réduction des racines pour des coefficients plus variés |
| Orion · Moivre | Puissances positives courtes | Multiplier puis réduire les angles | Accepter aussi les exposants négatifs |
| Orion · Racines de l’unité | Indices sur 3, 4 ou 6 racines | Angles de polygones plus variés | Indices élevés et argument principal |
| Orion · Racines n-ièmes | Deux ou trois solutions | Familles de trois à cinq solutions | Quatre à six solutions, modules fractionnaires et intervalle initial imposé |
| Andromède · Triangles | Comparer des longueurs et tester l’orthogonalité en A | Directions obliques | Coordonnées signées et calcul conjoint des deux critères |

Le niveau 3 de lecture alterne cinq écritures directes, une inconnue réelle, l’identification de deux coefficients et la reconstruction d’un complexe. Le QCM reste disponible aux deux premiers niveaux. Les autres entraînements conservent le choix de saisie, sauf la classification de triangles qui propose quatre catégories. Les défis libres brassent les notions du parcours. Ils peuvent donc anticiper la campagne.

## Contrôles graphiques et mathématiques

| Constat | Correction et contrôle |
|---|---|
| Le 5 et la légende Im se recouvraient sur Edge Windows. | Légendes hors du carré jouable et graduations décalées. Comparaison des rectangles des textes et passage du vaisseau en $5i$. |
| Le développement d’un produit débordait de l’écran en portrait. | Deux lignes de calcul distinctes, puis résultat. Les choix larges occupent une rangée avant toute réduction de police. |
| Des expressions restaient en texte brut. | MathML pour les intervalles, variables, quotients, coordonnées et corrections. Même séparateur en notation compacte dans les fiches et les missions. |
| La lecture du laboratoire pouvait afficher un angle approché sur les axes. | Égalité sur les axes et diagonales, approximation ailleurs, argument indéfini à l’origine et traitement du zéro signé. |
| Les figures ne couvraient pas le premier degré. | Représentation de la solution. Adaptation des points aux nouvelles questions inverses et indication du pas de la grille. |
| Le test du premier énoncé dépendait des majuscules CSS. | Lecture du texte source, puis contrôles géométriques dans les navigateurs réels. |

### Pilotage orbital

La longueur minimale dépend exclusivement du nombre de réussites dans la série. Elle vaut successivement **2, 3, 5, 6 et 7**. Un échec conserve le palier. Le budget autorise une commande supplémentaire. Une nouvelle série repart de deux coups.

Le graphe relie les 121 points entiers du carré de côté 10. Chaque arête représente une commande autorisée pour le parcours et le niveau. Une division par deux menant hors du réseau et une sortie du carré sont exclues. Une recherche en largeur classe les arrivées par distance minimale depuis les 81 départs possibles. Le jeu tire dans la classe voulue, sans solution de repli plus courte. Avec neuf commandes, 32 couples ordonnés sur 9 801 sont à distance sept. Un second calcul par ensembles atteignables vérifie qu’aucune suite plus courte ne suffit sur les cas testés.

Le vaisseau pivote du plus petit angle vers sa destination puis se déplace. Une nouvelle commande utilise la position visible. Lorsque la réduction des animations est activée, le changement de position et de cap est immédiat.

## Reproduire les tests

- `node tests/audit.cjs` contrôle 100 tirages par niveau, les quatre propositions, des propriétés mathématiques indépendantes des réponses affichées, les figures, les parcours, la révision, la reprise, les vols et les sauvegardes.
- `node tests/browser.cjs` utilise Chromium et WebKit. `node tests/browser.cjs --edge` utilise Microsoft Edge installé sur Windows. Le fichier `.github/workflows/test.yml` décrit les dépendances.
- Chaque moteur parcourt les formats 1 366 × 768, 375 × 667 et 667 × 375. Pour chaque format, le test inspecte les 23 fiches, 69 questions avec leurs corrections dans les deux notations, puis valide les 16 cas de saisie des parties réelle et imaginaire.

## Alignement vertical depuis la version 5.3.3

Les formules MathML dans une phrase héritent de la ligne de base du texte. Une formule trop large qui doit être réduite est placée à part. La fiche Module sépare la définition, la formule générale et l’exemple.

Dans chaque configuration, un témoin volontairement décalé de 6 pixels doit déclencher une alerte. Le test ajoute ensuite des repères temporaires de hauteur 1 pixel dans le texte et dans la ligne MathML. Un écart supérieur à 1,5 pixel CSS fait échouer le contrôle. Les repères sont retirés après chaque mesure. Le test vérifie séparément le centrage des formules isolées et la hauteur des deux exposants du module.

Le contrôle s’applique aux fiches, consignes, réponses expliquées, étapes de correction, lectures des deux laboratoires et indications de pilotage et d’amarrage. Il couvre un échantillon de questions reproductible et ne mesure pas tous les tracés internes des polices ni les libellés dessinés dans les figures.

## Polices embarquées depuis la version 5.4.0

Le serveur de test fournit les mêmes polices que le jeu. Avant les mesures, le navigateur doit charger les trois familles, sans requête vers un autre domaine. Les fiches doivent sélectionner Astra Math en premier. Sous Chromium, le contrôle se répète après un rechargement hors ligne. Un changement de police déclenche un nouvel ajustement des formules visibles.

## Limites de l’audit

Les tests échantillonnent les exercices. Les mesures de débordement ne garantissent pas la lisibilité de chaque glyphe sur chaque appareil. Les formats mobiles sont émulés. Les niveaux de quelques entraînements, notamment l’addition et les triangles, diffèrent encore surtout par les données numériques. Leur difficulté réelle reste à mesurer en classe.
