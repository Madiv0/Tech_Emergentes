# code-couleurs-1.0

Version actuelle : **1.0**, créée le 20 novembre 2026.

Version finale du projet : [tag final](https://github.com/Madiv0/Tech_Emergentes/tree/final/code-couleurs-1.0) · [Jouer sur GitHub Pages](https://madiv0.github.io/Tech_Emergentes/code-couleurs-1.0/).

Jeu de déduction en français inspiré de Mastermind. L’ordinateur est le **CODEUR** : il crée une combinaison secrète. Le joueur est le **DÉCODEUR** : il cherche à la trouver en un minimum de propositions.

## Jouer

Ouvrir **index.html** dans un navigateur moderne, sans installation, compilation, serveur ni accès Internet. Sélectionner un emplacement puis une couleur ; cliquer sur un emplacement rempli pour le modifier. Valider et consulter les indices. Le bouton « Les règles » rappelle les règles et les exemples ci-dessous.

## Règles de cette version

1. La palette commune est exactement, dans cet ordre : rouge, bleu, vert, jaune, orange, violet. Ces noms en minuscules sont aussi les identifiants de l’API. En mode jeu, quatre couleurs sont tirées au hasard avec répétitions possibles ; ce code ordonné reste fixe et caché pendant la partie.
2. Le joueur dispose de dix essais. Chaque proposition contient quatre couleurs de gauche à droite et reste modifiable avant validation.
3. Une proposition incomplète ou contenant une couleur non autorisée est refusée avec une explication, sans consommer d’essai ni modifier l’historique.
4. Chaque proposition valide consomme un essai. Les propositions et indices restent consultables jusqu’à la nouvelle partie.
5. On compte d’abord les couleurs bien placées, puis les couleurs présentes mais mal placées parmi les occurrences restantes. Chaque occurrence compte au maximum une fois. Les indices donnent deux nombres, sans désigner les positions.
6. Quatre couleurs bien placées donnent la victoire, y compris au dixième essai. Dix propositions sans victoire donnent la défaite. Toute proposition après la fin est refusée. « Nouvelle partie » tire un code et remet à zéro essais, historique et indices. Un nouveau tirage peut produire le même code.

**Exemple 1** : secret rouge – bleu – vert – jaune ; proposition rouge – vert – bleu – orange : **1 bien placée et 2 mal placées**.

**Exemple 2** : secret rouge – rouge – bleu – vert ; proposition rouge – rouge – rouge – rouge : **2 bien placées et 0 mal placée**. Les deux rouges supplémentaires ne comptent pas.

## Mode test manuel

À l’ouverture ou au rechargement normal, la bascule en haut de l’interface est **Test OFF**, grise. Un clic la passe sur **ON**, verte, et ajoute **(test)** au nom du jeu et au titre de l’onglet. L’ouverture spéciale avec `?test=1` est décrite dans la section API.

1. Passer sur ON remet la partie à zéro. Choisir le secret dans les quatre listes « Position 1 » à « Position 4 », puis cliquer sur **Démarrer le test**.
2. Un code incomplet ou invalide est refusé avec une explication, sans consommer d’essai. Après validation, le panneau se ferme et ses champs sont effacés ; le secret reste caché pendant le jeu.
3. La partie suit les règles ci-dessus : seule l’origine du code change. **Nouvelle partie** revient au choix du secret ; repasser sur OFF lance une partie aléatoire. Le mode n’est pas mémorisé au rechargement.

## Sources et organisation

- **Règles** : cahier des charges fourni par l’utilisateur le 20 novembre 2026, avec les deux exemples. Mastermind sert d’inspiration ; aucune règle additionnelle du jeu commercial n’est appliquée. Code et interface réalisés avec Codex, sans ressources graphiques ni bibliothèques tierces.
- **API** : PDF fourni « API commune de test — Code secret en couleurs », contrat 0.2, édition Google 1.5, mis à jour le 28 octobre 2026 et examiné le 2 décembre 2026.

| Fichier ou dossier | Rôle |
| --- | --- |
| `index.html` / `styles.css` | Structure, règles et présentation responsive. |
| `game.js` / `app.js` | Moteur et API locale / interactions et affichage. |
| `game.test.js` | Tests du moteur et interface simulée sous Node.js. |
| `api/` | Adaptateur commun, tests du contrat et serveur statique local facultatif ; voir [sa documentation](api/README.md). |
| `tests/interface/` / `reports/interface/` | Tests Playwright et rapports avec preuves. |
| `AGENTS.md` | Conventions réutilisables du projet. |

## API JavaScript du moteur et API commune 0.2

Aucun serveur applicatif ni API HTTP métier n’est nécessaire. `window.CodeCouleurs` expose `COLORS`, `SECRET_LENGTH`, `MAX_ATTEMPTS`, `validateCode`, `score` et `createGame` ; sous CommonJS : `require('./game.js')`.

Le moteur renvoie `submit(guess)`, `snapshot()`, `reset(codeOptionnel)` et `prepareTest()`. `reset()` tire un code ; `reset(code)` le valide et le copie avant toute mutation, ou lève `TypeError`. `prepareTest()` passe à `setup`, sans code ni proposition possible ; `createGame({autoStart: false})` permet également une préparation sans tirage. `score` refuse les codes invalides avec `TypeError`.

Les instantanés sont des copies : `status` (`setup`, `playing`, `won`, `lost`), `attempts`, `remaining`, `history` (entrées `guess`, `wellPlaced`, `misplaced`), `secret` et `lastError`. Le secret est conservé dans une fermeture JavaScript et vaut `null` dans l’état avant la fin. `submit` ajoute `ok` et, en cas de refus, `error` ; seul `lastError` peut alors changer.

L’API commune est exposée **uniquement avec `?test=1`**, après le premier rendu : **`window.codeSecretTest`**, version **0.2**, utilise **la même instance de partie que l’interface**. Elle démarre à `not-started`, bascule ON et titre marqué (test), sans secret conservé d’un chargement précédent.

- `getConfig()` et `getState()` sont synchrones ; `startGame(options?)` et `submitGuess(guess)` renvoient des promesses.
- `startGame({secret: [...]})` impose un code ; sans options, avec `undefined` ou `{}`, il est aléatoire.
- L’état contient `status`, `attempts`, `history: [{guess, result}]`, `lastGuess`, `lastResult` et `lastError`, sans `secret` ni `solution`. Toute révélation finale indépendante est masquée dans ce mode.
- Priorité de validation : cycle de vie → type (tableau dense de chaînes) → longueur → couleur. Un démarrage invalide ne change rien.

Voir [api/README.md](api/README.md) pour l’utilisation et les erreurs du contrat.

## Historique des choix et modifications avec Codex

- **20 novembre 2026 — Création et mode test manuel.** Séparation du moteur et de l’interface pour vérifier les règles indépendamment ; tirage Web Crypto avec rejet du biais de modulo ; plateau de dix lignes, lettres et libellés accessibles, annonces de statut et présentation mobile avec saisie avant l’historique. Le mode test a ensuite été ajouté à la demande de l’utilisateur, sans changement de version.
- **2 décembre — API commune.** L’objet contractuel, l’activation par URL, les promesses et les erreurs normalisées ont été ajoutés au moteur existant. **Décision prise avec Codex** : réserver le comportement contractuel à `?test=1` pour conserver le démarrage aléatoire et la révélation finale du mode normal. L’adaptateur est chargé avant l’interface et partage sa partie ; les tests de refus distinguent désormais `lastError` de l’état de jeu.
- **2 décembre — Publication.** API publiée au commit `223383a2c4a108130ee070feef9cf186f4433ec7`, déploiement Pages réussi. Les contrôles ont ensuite révélé trois défauts d’accessibilité, corrigés comme indiqué ci-dessous. Leur publication sur `main` a été demandée le même jour, sans déplacement du tag.
- **9 décembre — Tests d’interface.** Campagne Playwright locale sur des parties complètes, sans modification ni publication du jeu ; résultats dans la section Vérifications.
- **16 décembre — Synthèse locale du README.** Regroupement des explications, résultats et limites pour réduire les répétitions ; aucun autre fichier modifié ni publication effectuée.

### Corrections expliquées et preuves avant/après

| Difficulté ou défaut initial | Correction et preuve après intervention |
| --- | --- |
| Création initiale sous Windows : commande trop longue, erreur « The filename or extension is too long. (os error 206) ». | Création fractionnée en commandes courtes : les sept fichiers initiaux ont été créés et les premiers tests ont réussi (voir les résultats du 20 novembre). Consigne ajoutée dans AGENTS.md. Cette correction concerne la procédure, pas les règles du jeu. |
| Contraste des lettres sur rouge, bleu et violet : **3,936:1 / 4,467:1 / 4,012:1**. | Pastilles assombries : **5,157:1 / 5,463:1 / 5,362:1**, au-dessus du seuil de 4,5:1 pour ces lettres. |
| Dialogue des règles sans nom accessible explicite. | `aria-labelledby="rules-title"` : nom « Les règles du jeu » reconnu ; Échap ferme le dialogue et le focus revient au bouton. |
| Indices dépassant leur carte à 320 px. | Colonne flexible, espacements et pastilles réduits : à 320 et 360 px, les indices restent 21 px à l’intérieur de la carte, sans débordement horizontal global. |

Après les trois corrections visuelles : **31 tests Node et 19 vérifications navigateur réussis** ; scénario de couleurs répétées à 2/0 et nouvelle partie au clavier confirmés. Moteur et API inchangés. [Preuves détaillées](api/VERIFICATIONS.md#corrections-locales-vérifiées--2-décembre-2026).

## Vérifications

Le jeu d’un autre étudiant a été testé pour comparer les interfaces et les fonctionnalités.

### Reproduire les contrôles

- **Moteur et contrat** : `node --test game.test.js api/test-api.test.js` (Node.js 18 ou plus récent). Couverture : exemples, 1 679 616 paires de codes avec formule indépendante, entrées invalides dont tableaux creux, mutations, fins de partie, réinitialisation et tirage.
- **Navigateur** : `node api/serve.js`, puis ouvrir le lien affiché vers `api/browser-tests.html` et lancer les vérifications. Ce serveur est uniquement statique et local.
- **Interface headless** : `node tests/interface/headless.cjs --date 2026-12-09`. Playwright doit être accessible à Node ; Microsoft Edge installé est utilisé par défaut (`UI_BROWSER_CHANNEL` permet de changer de canal). Cette dépendance concerne uniquement les tests.
- **Contrôle manuel** : vérifier les comportements de la section Mode test, y compris au clavier (Tab, Entrée, Espace). Refuser un secret ou une proposition incomplets sans essai consommé ; modifier et effacer une proposition ; reproduire les deux exemples ; contrôler historique, règles, fermeture par Échap et retour du focus. Avec le secret de l’exemple 1, proposer neuf fois quatre oranges puis le code exact (victoire au dixième), puis recommencer avec dix propositions orange (défaite). Vérifier verrouillage, nouvelle partie et bascule OFF, sur ordinateur et à 320/360 px. La révélation finale s’applique hors mode API.

### Résultats enregistrés

Ces résultats sont datés ; la synthèse du README n’a pas entraîné de nouvelle exécution des tests.

| Date et étape | Résultat et portée |
| --- | --- |
| 20 novembre — jeu initial | **6 tests réussis, 0 échec**, dont toutes les paires de codes ; syntaxe et `git diff --check` sans erreur. DOM simulé : initialisation, saisie, refus, historique, fins de partie et règles vérifiés. |
| 20 novembre — ajout du mode test | **8 tests réussis, 0 échec** : parcours OFF → préparation → démarrage → victoire/défaite → nouvelle partie → OFF, sans tirage pendant la préparation ; syntaxe vérifiée. À cette date, le navigateur intégré refusait `file://` : aucun rendu ni clavier natif validé par ces simulations. |
| 2 décembre — intégration API locale | **31 tests Node et 19 vérifications navigateur réussis, 0 échec** ; à 360 px, scénario de couleurs répétées à 2/0, commandes activées avec Entrée et absence de débordement horizontal global. |
| 2 décembre — GitHub Pages | **19 vérifications réussies, 0 échec** ; cinq fichiers exécutés identiques aux fichiers locaux publiés, HTTP 200. Lectures HTTP sans cache et rechargement contrôlés. [Détail des preuves](api/VERIFICATIONS.md). |
| 9 décembre — parties complètes headless | **12 scénarios réussis, 0 échec ; 120 propositions valides, 2 264 assertions ; 31 tests Node complémentaires réussis**. Paramètres et méthode ci-dessous. |

### Parties complètes avec Playwright — 9 décembre 2026

Microsoft Edge **158.0.4370.61**, Playwright **1.62.1**, `headless: true`, contexte neuf par scénario. Les cinq fichiers exécutés correspondaient au commit `5bfe00b6a21c5bf7c76f24fce2d73d0fbb6ade3f` et sont restés inchangés pendant les tests.

- **Paramètres** : ordinateur 1366 × 900 et téléphone émulé 360 × 800, à la souris et au clavier ; tactile supplémentaire à 360 × 800 et 320 × 800. Pour chaque configuration : victoire et défaite au dixième essai.
- **Méthode** : préparation par l’interface, refus des saisies vides/incomplètes, modification et effacement, contrôle des indices et de l’historique après chaque essai, verrouillage final et nouvelle partie. Événements souris, clavier ou tactiles, sans appel à l’API ; menus du secret préparés avec `selectOption` en souris/tactile, avec Tab et flèches au clavier. Aucune erreur JavaScript ni ressource nécessaire en échec.
- **Preuves** : [rapport HTML autonome](reports/interface/2026-12-09/rapport.html), [journal JSON](reports/interface/2026-12-09/resultats.json) et traces dans `reports/interface/2026-12-09/preuves/`.
- **Amélioration à évaluer** : raccourcis ou navigation par flèches. Le pilote enregistre 374 à 391 touches Tab par partie, selon sa stratégie et ses contrôles annexes ; ce chiffre ne représente pas un minimum imposé au joueur.

### Preuve de test — couleurs répétées

- **Version testée** : code-couleurs-1.0, commit `e0db0df1dd8c5d2cd2912a3ffa59bb7941efedf1`, associé au jalon lors de ce test (fichiers du jeu vérifiés identiques).
- **Départ** : nouvelle partie, secret Rouge – Rouge – Bleu – Orange ; proposition Rouge – Rouge – Rouge – Rouge.
- **Attendu** : 2 bien placées, 0 mal placée ; les rouges supplémentaires ne comptent pas.
- **Obtenu** : conforme ; 1 essai utilisé, 9 restants, partie en cours.
- **Limite** : cette preuve initiale porte sur une interface simulée sous Node.js, sans validation du rendu natif.

## Limites et questions ouvertes

État en mémoire, sans compte ni sauvegarde. Le programme local reste inspectable avec les outils de développement : aucune protection antitriche. Le hasard ne garantit pas une difficulté optimale. Compatibilité visée : navigateurs modernes avec Web Crypto, `dialog` et scripts classiques.

Les tests automatisés ne valident pas à eux seuls toute l’accessibilité. La campagne headless utilise un seul moteur de navigateur et un téléphone/tactile émulé, sans appareil physique ni clavier virtuel. Ses contextes neufs locaux ne valident pas les caches de GitHub Pages.

- La version publiée reste-t-elle correcte sur ordinateur et à 360 px dans un contexte entièrement neuf, caches Pages compris ? Ce contrôle publié complet reste à faire.
- L’outil enseignant et les deux architectures du contrat donnent-ils les mêmes résultats ? Leurs environnements n’ont pas été fournis.
- Toutes les commandes restent-elles utilisables au clavier sur les autres navigateurs et appareils ? Les parcours testés ne couvrent pas tous les environnements.
- Les lettres et libellés suffisent-ils pour distinguer les couleurs sans leur apparence ? Les contrastes corrigés ne constituent pas une validation complète auprès des utilisateurs.
- Les indices annoncés par un lecteur d’écran sont-ils compréhensibles ? L’accessibilité complète reste à vérifier.

## Jalon Git — jalon-1

Dépôt : [Madiv0/Tech_Emergentes](https://github.com/Madiv0/Tech_Emergentes), dossier `code-couleurs-1.0`. Le premier commit du jeu est celui de la preuve ci-dessus. Après déplacement du tag, le relevé du 2 décembre situe **jalon-1** sur `5a95b30957480ad9d9d365826e07a3c511550597`, avant l’API et les corrections visuelles.

[Consulter le jalon](https://github.com/Madiv0/Tech_Emergentes/tree/jalon-1/code-couleurs-1.0). Dans un clone : `git fetch origin --tags`, puis `git rev-parse jalon-1` ou `git show --no-patch jalon-1`. Ces repères historiques ne valent pas vérification de l’état distant actuel.

## Contexte pour reprendre le projet

Lire AGENTS.md puis les règles, l’historique et les dernières vérifications ci-dessus. Le jeu, le mode test et l’API sont implémentés ; les anciens résultats de six et huit tests décrivent les étapes initiales, pas l’état actuel des vérifications. Contrôler les fichiers et le dépôt réels avant toute intervention.

Respecter la consigne **« ne modifie rien d’autre à moins que je te le demande »** : limiter chaque intervention à la demande, à sa vérification et à sa documentation, maintenir README.md et enrichir AGENTS.md seulement d’enseignements utiles. Ne publier qu’à la demande de l’utilisateur. Le 16 décembre 2026, seule la présente synthèse locale du README est demandée.
