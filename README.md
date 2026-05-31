# 🐺 Loup-Garou — Maître du jeu

Application **Next.js** pour animer une partie de **Loup-Garou de Thiercelieux** (par défaut à **12 joueurs**). Déployable en un clic sur Vercel, ou utilisable en local.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FRomWeb3%2Floup-garou&project-name=loup-garou&repository-name=loup-garou)

## Démarrer en local

```bash
npm install
npm run dev
```

Puis ouvre [http://localhost:3000](http://localhost:3000).

## Déployer sur Vercel

Le plus simple : clique sur le bouton **Deploy with Vercel** ci-dessus, et suis les étapes. Vercel clone le dépôt et le déploie automatiquement (Next.js est détecté sans configuration).

Sinon, manuellement :

1. Sur [vercel.com](https://vercel.com), clique **Add New → Project** et importe le dépôt.
2. Vercel détecte automatiquement Next.js — aucune configuration nécessaire. Clique **Deploy**.

Tu obtiens une URL publique à ouvrir sur le téléphone du meneur.

## Comment jouer

1. **Configure la partie** : choisis le nombre de joueurs et la composition des rôles. Tu peux aussi saisir les prénoms.
2. **Distribue les rôles** : passe le téléphone à chaque joueur. Chacun touche la carte pour découvrir son rôle en secret, puis touche à nouveau pour le cacher avant de passer au suivant.
3. **Anime la partie** : le guide du meneur déroule pas à pas chaque phase (nuit, réveil des rôles, jour, vote…) en s'adaptant aux rôles choisis.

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

## Structure du projet

```
app/
  layout.js     # layout racine + métadonnées
  page.js       # composant principal (configuration, distribution, guide)
  roles.js      # catalogue des rôles + logique (pioche, étapes du meneur)
  globals.css   # styles
next.config.mjs
package.json
```

## Stack

- [Next.js 14](https://nextjs.org/) (App Router), React 18
- Aucune base de données ni API : tout se passe côté client, la page est rendue en statique.
