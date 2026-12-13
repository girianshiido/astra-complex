# Astra Complex · Audit pédagogique et graphique 5.2.0

L’audit porte sur les trois parcours du jeu. La première STI2D compte 13 compétences, la terminale STI2D en compte 18 et le parcours Maths expertes les réunit toutes les 23. Chaque ligne ci-dessous décrit les trois niveaux d’un entraînement. Il s’agit d’une analyse des prérequis internes au jeu, sans certification de conformité à un programme officiel.

## Ce qui change pour l’élève

- Dans Aurore, la lecture de la partie imaginaire de $5-i$ exige de reconnaître le coefficient $-1$. Au niveau 3, chaque série de huit questions couvre les huit situations prévues, dans un ordre aléatoire. La saisie est obligatoire pour les deux composantes, y compris en campagne.
- Une question telle que $\operatorname{Im}((1+2i)/(1-i))$ mobilise le quotient. La synthèse de Nébula contient une extraction après multiplication et une après division, une fois les prérequis validés.
- Les erreurs entraînent une correction détaillée. Après une réussite, ouvrir la méthode suspend l’enchaînement automatique. L’élève peut alors lire les étapes et explorer la figure à son rythme.
- Les progressions enregistrées restent acquises. Une mission suspendue ou une erreur déjà enregistrée conserve son énoncé d’origine pour que la reprise reste fidèle.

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

## Limites de l’audit

Les tests échantillonnent les exercices. Les mesures de débordement ne garantissent pas la lisibilité de chaque glyphe sur chaque appareil. Les formats mobiles sont émulés. Les niveaux de quelques entraînements, notamment l’addition et les triangles, diffèrent encore surtout par les données numériques. Leur difficulté réelle reste à mesurer en classe.
