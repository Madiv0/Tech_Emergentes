# Vérifications après publication — 2 décembre 2026

Version du jeu : `code-couleurs-1.0`. API : `0.2`. Commit fonctionnel testé : `223383a2c4a108130ee070feef9cf186f4433ec7`. Le tag `jalon-1` n’a pas été déplacé : il reste sur le jalon précédent `5a95b30957480ad9d9d365826e07a3c511550597`.

## Bilan

| Contrôle demandé | Résultat | Preuve et limite |
| --- | --- | --- |
| GitHub Pages après publication | Réussi | Déploiement Pages numéro 46861859995 terminé avec succès sur le commit testé. Les 19 vérifications de `browser-tests.html` réussissent sur le site public, dont T01–T09, absence de l’objet sans `test=1`, erreurs, fins de partie et synchronisation avec l’écran. |
| Version réellement servie | Réussi | `index.html`, `game.js`, `app.js`, `styles.css` et `api/test-api.js` répondent HTTP 200 et sont identiques octet pour octet aux fichiers locaux publiés. |
| Caches et contexte neuf | Partiellement vérifié | Lecture HTTP sans cache local persistant, avec paramètre unique et en-tête `Cache-Control: no-cache` : cinq fichiers identiques, réponses `Age: 0` et `Cache-Control: max-age=600`. Le rechargement du jeu restaure la préparation, zéro essai et aucun code imposé conservé. Ces contrôles ne constituent pas un essai dans un contexte de navigateur totalement vierge avec caches et service workers contrôlés ; aucun contexte privé autorisé n’a pu être obtenu ici. |
| Outil enseignant | Non exécuté | Le dossier fourni ne contient que le contrat PDF. Son texte indique que l’outil enseignant reste à réaliser. Aucun outil ou lien d’exécution n’a été fourni à cette session. Les 19 tests du projet ne sont pas présentés comme cet outil enseignant. |
| Deux architectures | Non exécuté | Le contrat mentionne deux architectures sans les identifier ni fournir leur environnement. Un seul projet et le navigateur intégré sur Windows sont disponibles pour ces essais. Deux rechargements ou deux modes du même jeu ne constituent pas deux architectures. |
| Accessibilité complète | Non validée | Le contrôle clavier et DOM est partiel et des défauts sont constatés ci-dessous. Aucune certification globale ni essai complet avec lecteur d’écran n’a été réalisé. |

## Accessibilité vérifiée sur le site publié

- Les quatre sélecteurs du secret possèdent des libellés, et la sélection fonctionne avec les flèches et Tab.
- Le démarrage avec Entrée place le focus sur le premier emplacement. Le parcours Tab atteint les autres emplacements, Effacer, les six couleurs, Valider et Nouvelle partie.
- Quatre activations de la couleur rouge, puis validation au clavier, produisent bien le résultat visible 2 bien placées / 0 mal placée pour le secret rouge–rouge–bleu–orange.
- Le bouton des règles ouvre le dialogue au clavier. Échap le ferme et restitue le focus au bouton d’ouverture.
- La page déclare `lang="fr"`, les messages possèdent une région de statut `aria-live="polite"` et le focus visible est présent sur les commandes contrôlées. La qualité effective des annonces vocales reste à tester.
- Le réagencement a été observé à 320 px. Aucune barre de défilement horizontale globale n’a été constatée, mais les indices dépassent leur carte, comme décrit ci-dessous. Le contrôle ponctuel à 360 px réalisé à l’étape précédente reste distinct d’un audit de zoom ou d’accessibilité complet.

## Défauts constatés et corrections proposées

1. **Contraste des lettres sur certaines pastilles** (`styles.css`, règles `.ball.rouge`, `.ball.bleu`, `.ball.violet`). Les lettres blanches de 10 px ont un contraste calculé depuis les couleurs CSS effectivement affichées de **3,936:1** sur rouge, **4,467:1** sur bleu et **4,012:1** sur violet. Ces valeurs sont inférieures au seuil AA de 4,5:1 pour ce texte de petite taille. Adapter la couleur du texte ou le fond, puis recontrôler. Référence : [WCAG 2.2, contraste minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
2. **Dialogue des règles sans nom accessible explicite** (`index.html`, élément `dialog#rules`). Il ne possède ni `aria-label`, ni `aria-labelledby`, ni attribut `title`. Le titre interne n’est pas relié au dialogue. Relier son titre avec `aria-labelledby`, puis contrôler le nom annoncé par un lecteur d’écran.
3. **Débordement interne à 320 px** (`styles.css`, grille de l’historique). Mesures après une proposition : bord droit de la carte à 302 px, bord droit des indices à 319 px, soit 17 px de dépassement de la carte. Réduire ou rendre flexibles les espacements et colonnes de cette grille. Aucun constat de conformité WCAG complet ne découle de cette seule mesure.

Ces corrections n’étaient pas appliquées lors de l’audit de la version publiée ci-dessus. Leur réalisation locale, demandée ensuite par l’utilisateur, est documentée ci-dessous. Restent notamment à exécuter un parcours complet avec lecteur d’écran, un audit manuel des critères applicables, les essais de zoom et de préférences d’affichage, un contexte de navigateur vierge et les contrôles sur les environnements externes demandés.

## Corrections locales vérifiées — 2 décembre 2026

Cette section consigne les preuves locales recueillies avant publication. Après cette validation, l’utilisateur a demandé leur publication sur `main` le 2 décembre 2026 ; le tag `jalon-1` reste inchangé.

| Défaut | Avant | Correction locale et preuve après |
| --- | --- | --- |
| Contraste des lettres blanches | Rouge 3,936:1 ; bleu 4,467:1 ; violet 4,012:1. | Fonds remplacés respectivement par `#c13f48`, `#386ba9` et `#805aa4`. Mesures depuis les styles calculés du navigateur : **5,157:1**, **5,463:1** et **5,362:1**. Les trois dépassent 4,5:1. |
| Nom du dialogue | Aucun nom accessible explicite pour `dialog#rules`. | Ajout de `aria-labelledby="rules-title"` au dialogue et de `id="rules-title"` à son titre. Le sélecteur accessible `dialog`, nom « Les règles du jeu », trouve le dialogue visible. Échap le ferme et restitue le focus à `rules-open`, sans changer le compteur. |
| Indices à 320 px | Indices dépassant la carte de 17 px. | Grille resserrée jusqu’à 360 px : colonnes 20 px / `minmax(0, 1fr)` / 60 px, pastilles historiques de 26 px et espacements réduits. À 320 px : carte à droite à 287 px, indices à 266 px ; à 360 px : carte à 327 px, indices à 306 px. Dans les deux cas, les indices restent 21 px à l’intérieur de la carte. Aucun débordement horizontal global mesuré ; inspection visuelle locale effectuée à 320 px. |

Vérifications exécutées après correction :

- `node --test game.test.js api/test-api.test.js` : **31 tests réussis, 0 échec**.
- Page locale `api/browser-tests.html` : **19 vérifications réussies, 0 échec** dans le navigateur réel.
- Secret rouge–rouge–bleu–orange et proposition de quatre rouges : résultat visible 2 bien placées, 0 mal placée, compteur 1/10. Démarrage, choix de couleur, validation, ouverture des règles, Échap et nouvelle partie contrôlés au clavier ; nouvelle partie à zéro, historique vide.
- Modifications fonctionnelles limitées à `styles.css` et `index.html` ; moteur, logique de l’interface et API inchangés. Les README et le présent bilan sont actualisés pour consigner ces preuves.

Limite : cette validation locale des trois corrections ne certifie pas l’accessibilité complète ; le déploiement GitHub Pages se contrôle séparément après publication du commit. Les limites de l’audit initial qui ne concernent pas ces trois défauts restent applicables.
