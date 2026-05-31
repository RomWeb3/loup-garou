# 🐺 Loup-Garou — Maître du jeu

Application web simple et autonome pour animer une partie de **Loup-Garou de Thiercelieux** (par défaut à **12 joueurs**). Aucune installation, aucun serveur : il suffit d'ouvrir la page sur un téléphone ou un ordinateur.

## Comment jouer

1. Ouvre `index.html` dans un navigateur (sur le téléphone du **meneur** / maître du jeu).
2. **Configure la partie** : choisis le nombre de joueurs et la composition des rôles. Tu peux aussi saisir les prénoms.
3. **Distribue les rôles** : passe le téléphone à chaque joueur à tour de rôle. Chacun touche la carte pour découvrir son rôle en secret, puis touche à nouveau pour le cacher avant de passer au suivant.
4. **Anime la partie** : le guide du meneur déroule pas à pas chaque phase (nuit, réveil des rôles, jour, vote…) en s'adaptant aux rôles que tu as choisis.

## Composition par défaut (12 joueurs)

| Rôle | Nombre |
|------|--------|
| 🐺 Loup-Garou | 3 |
| 🧑‍🌾 Villageois | 4 |
| 🔮 Voyante | 1 |
| 🧪 Sorcière | 1 |
| 🎯 Chasseur | 1 |
| 💘 Cupidon | 1 |
| 👧 Petite Fille | 1 |

Tu peux modifier librement la composition (Voleur, Salvateur, plus de loups, etc.) ; le bouton de distribution s'active dès que le total des rôles correspond au nombre de joueurs.

## Caractéristiques

- 100 % hors-ligne, aucune dépendance, un seul dossier (`index.html` + `style.css` + `script.js`).
- Distribution secrète façon « passe le téléphone ».
- Guide du meneur dynamique avec conditions de victoire.
- Interface en français, pensée pour mobile.
