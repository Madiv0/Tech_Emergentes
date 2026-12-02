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

Ces corrections sont proposées, non appliquées : la présente étape porte sur la vérification. Restent notamment à exécuter un parcours complet avec lecteur d’écran, un audit manuel des critères applicables, les essais de zoom et de préférences d’affichage, un contexte de navigateur vierge et les contrôles sur les environnements externes demandés.
