# API commune de test 0.2

Source : document fourni « API commune de test — Code secret en couleurs », contrat 0.2, édition Google 1.5, mise à jour du 28 octobre 2026. Version des règles : `code-couleurs-1.0`.

## Accès

Ouvrir la page du jeu avec `?test=1` (ou ajouter `&test=1` si elle possède déjà des paramètres). `window.codeSecretTest` est exposé après l’initialisation et le premier rendu. Il est absent sans ce paramètre, même si la bascule de test manuel est activée.

Avec `?test=1`, le titre et la bascule indiquent le mode test, la partie est initialement `not-started` et aucun tirage n’est effectué avant le démarrage. Hors de ce paramètre, le fonctionnement habituel reste disponible : partie aléatoire au chargement et test manuel par la bascule.

```js
const api = window.codeSecretTest;
api.version; // "0.2"
api.getConfig();
await api.startGame({ secret: ["rouge", "rouge", "bleu", "vert"] });
await api.submitGuess(["rouge", "bleu", "rouge", "rouge"]);
// lastResult : { wellPlaced: 1, misplaced: 2 }
api.getState();
```

## Opérations

| Opération | Résultat | Comportement |
| --- | --- | --- |
| `getConfig()` | Objet synchrone | `apiVersion: "0.2"`, `rulesVersion: "code-couleurs-1.0"`, `secretLength: 4`, `maxAttempts: 10`, `allowDuplicates: true`, `colors` dans l’ordre rouge, bleu, vert, jaune, orange, violet. |
| `startGame(options?)` | `Promise<State>` | Sans argument, avec `undefined` ou `{}` : tirage aléatoire. Avec `{secret: [...]}` : code imposé. Réinitialise aussi l’interface. |
| `submitGuess(guess)` | `Promise<State>` | Proposition valide comptée une fois ; refus résolu dans `lastError`, sans consommation d’essai. |
| `getState()` | Objet synchrone | Copie de l’état réel de la partie, sans effet sur l’interface ou les erreurs. |

État retourné :

```js
{
  status: "playing", // not-started, playing, won ou lost
  attempts: 1,
  history: [
    { guess: ["rouge", "bleu", "rouge", "rouge"],
      result: { wellPlaced: 1, misplaced: 2 } }
  ],
  lastGuess: ["rouge", "bleu", "rouge", "rouge"],
  lastResult: { wellPlaced: 1, misplaced: 2 },
  lastError: null
}
```

À l’état initial et après un redémarrage réussi, l’historique est vide, `attempts` vaut zéro et les trois champs `last…` valent `null`. Le statut initial est `not-started` ; après démarrage, il vaut `playing`. Aucun champ `secret` ou `solution` n’est renvoyé, même après la fin. En mode API, le code ne fait pas l’objet d’une révélation séparée dans l’interface ; une proposition gagnante reste dans l’historique.

## Validation et erreurs

Pour `submitGuess`, le premier refus s’applique dans cet ordre :

1. `game-not-started` ;
2. `game-finished` ;
3. `invalid-type` : tableau dense de chaînes exigé, y compris pour chaque élément ;
4. `invalid-length` : exactement quatre éléments ;
5. `invalid-color` : noms exacts en minuscules, sans espace.

Un refus ne change que `lastError: {code, message}`. Une proposition valide ou un démarrage réussi efface cette erreur. Les répétitions sont autorisées.

`startGame` accepte seulement un objet ordinaire dont l’unique clé facultative est `secret`, sinon il rejette sa promesse avec une `Error` de code `invalid-options`. Un `secret` présent est toujours validé : `null` et `undefined` donnent `invalid-type`, sans déclencher de tirage. Le type, la longueur et les couleurs sont contrôlés dans cet ordre. Tout démarrage invalide préserve intégralement l’état et l’interface, y compris `lastError` ; le refus se lit dans l’`Error` rejetée, qui possède `code` et `message`.

Attendre chaque mutation avant la suivante. Les données renvoyées sont sérialisables en JSON et indépendantes de la partie ; les entrées ne sont pas conservées par référence. Une erreur inattendue reste un rejet de fonctionnement à examiner.

## Organisation et partie partagée

- `test-api.js` : adaptateur du moteur et format du contrat. Il reçoit la partie créée dans `app.js` et ne crée aucun second jeu.
- `test-api.test.js` : tests automatisés du contrat, avec l’interface simulée.
- `test-helpers.js` : chargement des scripts réels dans un DOM minimal pour ces tests.
- `browser-tests.html` et `browser-tests.js` : tests dans un navigateur réel, avec le jeu chargé dans une iframe de même origine et le résultat visible sur la page.
- `serve.js` : serveur statique facultatif pour les vérifications locales. Il écoute uniquement sur `127.0.0.1` et ne traite aucune action de jeu.

`game.js` reste le moteur unique et conserve la partie, les indices et la dernière erreur. L’adaptateur ne fait que traduire les instantanés au format du contrat et demander le même rendu que les actions de l’interface. Les actions utilisateur sont donc immédiatement visibles dans `getState()`. Aucun serveur applicatif, service d’IA, bibliothèque externe, donnée personnelle ou clé d’accès n’est nécessaire à cette API.

## Vérifier

Depuis la racine du projet :

```sh
node --test game.test.js api/test-api.test.js
node api/serve.js
```

Le serveur affiche le lien des vérifications : `http://127.0.0.1:8000/code-couleurs-1.0/api/browser-tests.html`. Cliquer sur « Exécuter les vérifications ». Un autre port peut être fourni, par exemple `node api/serve.js 8766`. Arrêter le serveur avec Ctrl+C.

Accès direct au jeu de test : `http://127.0.0.1:8000/code-couleurs-1.0/index.html?test=1`. Le préfixe de dossier permet de vérifier les chemins relatifs utilisés sur un site de projet GitHub Pages.

Les tests navigateur réinitialisent uniquement la partie dans leur iframe. Ils couvrent notamment T01–T09, les erreurs, les copies, le dixième essai, la perte, le redémarrage, l’absence de révélation et les échanges dans les deux sens entre interface et API.

## Résultats et limites au 2 décembre 2026

- 31 tests Node réussis, dont la vérification exhaustive des 1 679 616 paires de codes par le moteur.
- 19 vérifications réussies dans le navigateur intégré, sans échec, via le serveur statique local et le préfixe `/code-couleurs-1.0/`.
- Contrôle ponctuel à 360 px : pas de débordement horizontal ; démarrage, choix de quatre rouges, validation et nouvelle partie activés avec Entrée. Secret rouge–rouge–bleu–orange : résultat visible 2 bien placées, 0 mal placée, 1 essai consommé.

Après accord de l’utilisateur, l’API a été publiée dans le commit `223383a2c4a108130ee070feef9cf186f4433ec7`, puis le déploiement Pages a réussi. Les **19 vérifications passent aussi sur GitHub Pages** et les cinq fichiers exécutés ont été comparés octet pour octet avec la version locale publiée. Le tag `jalon-1` est resté inchangé.

Les contrôles de cache restent partiels : les requêtes HTTP sans cache et le rechargement ont été vérifiés, mais pas un contexte de navigateur entièrement vierge. L’outil enseignant et les deux architectures ne sont pas fournis. L’audit publié a relevé trois défauts : contrastes insuffisants, dialogue sans nom accessible explicite et débordement interne à 320 px. Ils ont ensuite été **corrigés et vérifiés localement** : 31 tests Node et 19 vérifications navigateur réussis, contrastes supérieurs à 4,5:1, dialogue nommé et indices contenus dans leur carte à 320 px et 360 px. Leur publication sur `main` a été demandée ensuite, le 2 décembre 2026, sans déplacement de `jalon-1`. Les preuves avant/après figurent dans [VERIFICATIONS.md](VERIFICATIONS.md). L’accessibilité complète reste à valider, notamment avec un lecteur d’écran.
