// Catalogue des rôles du Loup-Garou de Thiercelieux

export const ROLES = {
  loup:       { name: "Loup-Garou",   emoji: "🐺", team: "loups",   max: 6,
    desc: "Chaque nuit, tu te réveilles avec les autres loups pour dévorer un villageois. Le jour, fais-toi passer pour un innocent." },
  villageois: { name: "Villageois",   emoji: "🧑‍🌾", team: "village", max: 12,
    desc: "Tu n'as pas de pouvoir, mais ton vote compte. Démasque les loups-garous par la discussion et la déduction." },
  voyante:    { name: "Voyante",      emoji: "🔮", team: "village", max: 1,
    desc: "Chaque nuit, tu peux découvrir le véritable rôle d'un joueur de ton choix. Aide le village sans te faire repérer." },
  sorciere:   { name: "Sorcière",     emoji: "🧪", team: "village", max: 1,
    desc: "Tu possèdes deux potions : une de vie (sauver la victime des loups) et une de mort (éliminer quelqu'un). Une seule fois chacune." },
  chasseur:   { name: "Chasseur",     emoji: "🎯", team: "village", max: 1,
    desc: "Si tu meurs, tu tires aussitôt sur le joueur de ton choix qui meurt avec toi." },
  cupidon:    { name: "Cupidon",      emoji: "💘", team: "village", max: 1,
    desc: "La première nuit, tu désignes deux amoureux. S'ils meurent l'un sans l'autre, l'autre meurt de chagrin." },
  petitefille:{ name: "Petite Fille", emoji: "👧", team: "village", max: 1,
    desc: "Pendant la nuit des loups, tu peux espionner en entrouvrant les yeux… mais gare à ne pas te faire prendre !" },
  voleur:     { name: "Voleur",       emoji: "🃏", team: "village", max: 1,
    desc: "Au début, tu peux échanger ta carte avec l'une des deux cartes restantes au centre." },
  capitaine:  { name: "Salvateur",    emoji: "🛡️", team: "village", max: 1,
    desc: "Chaque nuit, tu protèges un joueur de l'attaque des loups (jamais le même deux nuits de suite)." },
};

// Ordre d'affichage dans la configuration
export const ROLE_ORDER = [
  "loup", "villageois", "voyante", "sorciere", "chasseur",
  "cupidon", "petitefille", "voleur", "capitaine",
];

// Composition par défaut pour 12 joueurs
export function defaultComposition() {
  return { loup: 3, villageois: 4, voyante: 1, sorciere: 1, chasseur: 1, cupidon: 1, petitefille: 1, voleur: 0, capitaine: 0 };
}

// Mélange de Fisher–Yates (renvoie un nouveau tableau)
export function shuffle(input) {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Construit la pioche mélangée à partir d'une composition
export function buildDeck(comp) {
  const deck = [];
  ROLE_ORDER.forEach((key) => {
    for (let i = 0; i < (comp[key] || 0); i++) deck.push(key);
  });
  return shuffle(deck);
}

// Étapes du guide du meneur, adaptées aux rôles présents
export function buildSteps(comp) {
  const has = (k) => (comp[k] || 0) > 0;
  const steps = [];

  steps.push({ phase: "Première nuit", title: "🌙 La nuit tombe",
    text: "Demande à tous les joueurs de fermer les yeux. Annonce : « Le village s'endort… ». Parle lentement et clairement." });

  if (has("voleur"))
    steps.push({ phase: "Première nuit", title: "🃏 Le Voleur",
      text: "« Le Voleur se réveille. » Montre-lui les deux cartes du centre : il peut échanger sa carte ou garder la sienne. Puis : « Le Voleur se rendort. »" });

  if (has("cupidon"))
    steps.push({ phase: "Première nuit", title: "💘 Cupidon",
      text: "« Cupidon se réveille et désigne les deux amoureux. » Touche discrètement les deux joueurs choisis : pendant la nuit, ils ouvriront les yeux pour se reconnaître. Puis Cupidon se rendort." });

  if (has("voyante"))
    steps.push({ phase: "Nuit", title: "🔮 La Voyante",
      text: "« La Voyante se réveille et désigne un joueur dont elle veut connaître le rôle. » Montre-lui silencieusement la carte du joueur désigné. Puis : « La Voyante se rendort. »" });

  steps.push({ phase: "Nuit", title: "🐺 Les Loups-Garous",
    text: "« Les Loups-Garous se réveillent, se reconnaissent et désignent ensemble une victime. »"
      + (has("petitefille") ? " ⚠️ La Petite Fille peut espionner : surveille-la." : "")
      + " Mémorise la victime, puis : « Les Loups-Garous se rendorment. »" });

  if (has("sorciere"))
    steps.push({ phase: "Nuit", title: "🧪 La Sorcière",
      text: "« La Sorcière se réveille. » Montre-lui la victime des loups. Elle peut la sauver (potion de vie) ou éliminer un autre joueur (potion de mort) — une seule fois chacune. Puis : « La Sorcière se rendort. »" });

  if (has("capitaine"))
    steps.push({ phase: "Nuit", title: "🛡️ Le Salvateur",
      text: "« Le Salvateur se réveille et désigne le joueur qu'il protège cette nuit » (jamais le même deux nuits de suite). Puis il se rendort." });

  steps.push({ phase: "Le jour", title: "☀️ Le jour se lève",
    text: "« Le village se réveille. » Annonce qui est mort cette nuit (et révèle son rôle). Si le Chasseur meurt, il tire immédiatement sur quelqu'un. Si un amoureux meurt, l'autre aussi." });

  steps.push({ phase: "Le jour", title: "⚖️ Débat & vote",
    text: "Les joueurs débattent puis votent pour éliminer un suspect. Le joueur désigné révèle sa carte et est éliminé. (S'il est Chasseur, il tire.)" });

  steps.push({ phase: "Le jour", title: "🔁 La nuit revient",
    text: "Reprends le cycle nuit → jour. Tu peux revenir en arrière avec « Précédent ». La partie s'arrête quand un camp gagne." });

  steps.push({ phase: "Fin", title: "🏆 Conditions de victoire",
    text: "• Le Village gagne quand tous les Loups-Garous sont éliminés.\n• Les Loups gagnent quand ils sont aussi nombreux que les villageois restants.\n• Les Amoureux (s'ils sont de camps opposés) gagnent seuls s'il ne reste qu'eux." });

  return steps;
}
