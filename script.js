"use strict";

/* ============================================================
   Loup-Garou — Maître du jeu
   App autonome : configuration → distribution secrète → guide
   ============================================================ */

// --- Catalogue des rôles ---
const ROLES = {
  loup:      { name: "Loup-Garou",   emoji: "🐺", team: "loups",   max: 6,
    desc: "Chaque nuit, tu te réveilles avec les autres loups pour dévorer un villageois. Le jour, fais-toi passer pour un innocent." },
  villageois:{ name: "Villageois",   emoji: "🧑‍🌾", team: "village", max: 12,
    desc: "Tu n'as pas de pouvoir, mais ton vote compte. Démasque les loups-garous par la discussion et la déduction." },
  voyante:   { name: "Voyante",      emoji: "🔮", team: "village", max: 1,
    desc: "Chaque nuit, tu peux découvrir le véritable rôle d'un joueur de ton choix. Aide le village sans te faire repérer." },
  sorciere:  { name: "Sorcière",     emoji: "🧪", team: "village", max: 1,
    desc: "Tu possèdes deux potions : une de vie (sauver la victime des loups) et une de mort (éliminer quelqu'un). Une seule fois chacune." },
  chasseur:  { name: "Chasseur",     emoji: "🎯", team: "village", max: 1,
    desc: "Si tu meurs, tu tires aussitôt sur le joueur de ton choix qui meurt avec toi." },
  cupidon:   { name: "Cupidon",      emoji: "💘", team: "village", max: 1,
    desc: "La première nuit, tu désignes deux amoureux. S'ils meurent l'un sans l'autre, l'autre meurt de chagrin." },
  petitefille:{name: "Petite Fille", emoji: "👧", team: "village", max: 1,
    desc: "Pendant la nuit des loups, tu peux espionner en entrouvrant les yeux… mais gare à ne pas te faire prendre !" },
  voleur:    { name: "Voleur",       emoji: "🃏", team: "village", max: 1,
    desc: "Au début, tu peux échanger ta carte avec l'une des deux cartes restantes au centre." },
  capitaine: { name: "Salvateur",    emoji: "🛡️", team: "village", max: 1,
    desc: "Chaque nuit, tu protèges un joueur de l'attaque des loups (jamais le même deux nuits de suite)." },
};

// Ordre d'affichage dans la configuration
const ROLE_ORDER = ["loup", "villageois", "voyante", "sorciere", "chasseur", "cupidon", "petitefille", "voleur", "capitaine"];

// Composition par défaut pour 12 joueurs
function defaultComposition() {
  return { loup: 3, villageois: 4, voyante: 1, sorciere: 1, chasseur: 1, cupidon: 1, petitefille: 1, voleur: 0, capitaine: 0 };
}

// --- État global ---
const state = {
  playerCount: 12,
  comp: defaultComposition(),
  names: [],
  deck: [],       // rôles mélangés, un par joueur
  dealIndex: 0,
  revealed: false,
  stepIndex: 0,
};

// Raccourci sélecteur
const $ = (id) => document.getElementById(id);

/* ============================================================
   ÉCRAN 1 — Configuration
   ============================================================ */

function renderRolesList() {
  const wrap = $("roles-list");
  wrap.innerHTML = "";
  ROLE_ORDER.forEach((key) => {
    const r = ROLES[key];
    const count = state.comp[key] || 0;
    const row = document.createElement("div");
    row.className = "role-row";
    row.innerHTML = `
      <span class="r-emoji">${r.emoji}</span>
      <span class="r-name"><b>${r.name}</b><small>${r.desc.slice(0, 52)}…</small></span>
      <span class="mini-stepper">
        <button type="button" data-act="dec" data-role="${key}">−</button>
        <span class="count" id="count-${key}">${count}</span>
        <button type="button" data-act="inc" data-role="${key}">+</button>
      </span>`;
    wrap.appendChild(row);
  });
}

function renderNames() {
  const wrap = $("names-list");
  wrap.innerHTML = "";
  for (let i = 0; i < state.playerCount; i++) {
    const input = document.createElement("input");
    input.className = "name-input";
    input.type = "text";
    input.placeholder = `Joueur ${i + 1}`;
    input.value = state.names[i] || "";
    input.dataset.index = i;
    input.addEventListener("input", (e) => { state.names[e.target.dataset.index] = e.target.value; });
    wrap.appendChild(input);
  }
}

function totalRoles() {
  return ROLE_ORDER.reduce((sum, k) => sum + (state.comp[k] || 0), 0);
}

function updateTotals() {
  const total = totalRoles();
  const el = $("totals-text");
  el.textContent = `${total} / ${state.playerCount} rôles`;
  const ok = total === state.playerCount;
  el.className = ok ? "ok" : "bad";
  $("start-btn").disabled = !ok;
}

function changeRole(key, delta) {
  const next = (state.comp[key] || 0) + delta;
  if (next < 0 || next > ROLES[key].max) return;
  state.comp[key] = next;
  $(`count-${key}`).textContent = next;
  updateTotals();
}

function changePlayerCount(delta) {
  const next = state.playerCount + delta;
  if (next < 4 || next > 24) return;
  state.playerCount = next;
  $("players-count").textContent = next;
  renderNames();
  updateTotals();
}

/* ============================================================
   ÉCRAN 2 — Distribution des rôles
   ============================================================ */

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDeck() {
  const deck = [];
  ROLE_ORDER.forEach((key) => {
    for (let i = 0; i < (state.comp[key] || 0); i++) deck.push(key);
  });
  return shuffle(deck);
}

function playerName(i) {
  return (state.names[i] && state.names[i].trim()) || `Joueur ${i + 1}`;
}

function startDeal() {
  state.deck = buildDeck();
  state.dealIndex = 0;
  state.revealed = false;
  showScreen("screen-deal");
  renderDeal();
}

function renderDeal() {
  const i = state.dealIndex;
  $("deal-progress").textContent = `Carte ${i + 1} sur ${state.deck.length}`;
  $("deal-name").textContent = playerName(i);
  $("deal-name-inline").textContent = playerName(i);
  showHiddenCard();
}

function showHiddenCard() {
  state.revealed = false;
  $("card-hidden").hidden = false;
  $("card-revealed").hidden = true;
  $("deal-next").hidden = true;
}

function showRevealedCard() {
  state.revealed = true;
  const key = state.deck[state.dealIndex];
  const r = ROLES[key];
  $("role-emoji").textContent = r.emoji;
  $("role-title").textContent = r.name;
  const teamEl = $("role-team");
  teamEl.className = `role-team ${r.team}`;
  teamEl.textContent = r.team === "loups" ? "Camp des Loups-Garous"
    : r.team === "village" ? "Camp du Village" : "Solitaire";
  $("role-desc").textContent = r.desc;
  $("card-hidden").hidden = true;
  $("card-revealed").hidden = false;
  $("deal-next").hidden = false;
  const last = state.dealIndex === state.deck.length - 1;
  $("deal-next").textContent = last ? "Commencer la partie →" : "Joueur suivant →";
}

function dealTap() {
  if (state.revealed) showHiddenCard();
  else showRevealedCard();
}

function dealNext() {
  if (state.dealIndex < state.deck.length - 1) {
    state.dealIndex++;
    renderDeal();
  } else {
    startGameGuide();
  }
}

/* ============================================================
   ÉCRAN 3 — Guide du meneur
   ============================================================ */

function buildSteps() {
  const has = (k) => (state.comp[k] || 0) > 0;
  const steps = [];

  // --- Première nuit ---
  steps.push({ phase: "Première nuit", title: "🌙 La nuit tombe",
    text: "Demande à tous les joueurs de fermer les yeux. Annonce : « Le village s'endort… ». Parle lentement et clairement." });

  if (has("voleur"))
    steps.push({ phase: "Première nuit", title: "🃏 Le Voleur", emoji: "🃏",
      text: "« Le Voleur se réveille. » Montre-lui les deux cartes du centre : il peut échanger sa carte ou garder la sienne. Puis : « Le Voleur se rendort. »" });

  if (has("cupidon"))
    steps.push({ phase: "Première nuit", title: "💘 Cupidon", emoji: "💘",
      text: "« Cupidon se réveille et désigne les deux amoureux. » Touche discrètement les deux joueurs choisis : pendant la nuit, ils ouvriront les yeux pour se reconnaître. Puis Cupidon se rendort." });

  if (has("voyante"))
    steps.push({ phase: "Nuit", title: "🔮 La Voyante", emoji: "🔮",
      text: "« La Voyante se réveille et désigne un joueur dont elle veut connaître le rôle. » Montre-lui silencieusement la carte du joueur désigné. Puis : « La Voyante se rendort. »" });

  // Loups
  steps.push({ phase: "Nuit", title: "🐺 Les Loups-Garous", emoji: "🐺",
    text: "« Les Loups-Garous se réveillent, se reconnaissent et désignent ensemble une victime. »" + (has("petitefille") ? " ⚠️ La Petite Fille peut espionner : surveille-la." : "") + " Mémorise la victime, puis : « Les Loups-Garous se rendorment. »" });

  if (has("sorciere"))
    steps.push({ phase: "Nuit", title: "🧪 La Sorcière", emoji: "🧪",
      text: "« La Sorcière se réveille. » Montre-lui la victime des loups. Elle peut la sauver (potion de vie) ou éliminer un autre joueur (potion de mort) — une seule fois chacune. Puis : « La Sorcière se rendort. »" });

  if (has("capitaine"))
    steps.push({ phase: "Nuit", title: "🛡️ Le Salvateur", emoji: "🛡️",
      text: "« Le Salvateur se réveille et désigne le joueur qu'il protège cette nuit » (jamais le même deux nuits de suite). Puis il se rendort." });

  // --- Jour ---
  steps.push({ phase: "Le jour", title: "☀️ Le jour se lève",
    text: "« Le village se réveille. » Annonce qui est mort cette nuit (et révèle son rôle). Si le Chasseur meurt, il tire immédiatement sur quelqu'un. Si un amoureux meurt, l'autre aussi." });

  steps.push({ phase: "Le jour", title: "💬 Débat & vote", emoji: "⚖️",
    text: "Les joueurs débattent puis votent pour éliminer un suspect. Le joueur désigné révèle sa carte et est éliminé. (S'il est Chasseur, il tire.)" });

  steps.push({ phase: "Le jour", title: "🔁 La nuit revient",
    text: "Reprends le cycle nuit → jour. Tu peux revenir en arrière avec « Précédent ». La partie s'arrête quand un camp gagne." });

  // --- Conditions de victoire ---
  steps.push({ phase: "Fin", title: "🏆 Conditions de victoire",
    text: "• Le Village gagne quand tous les Loups-Garous sont éliminés.\n• Les Loups gagnent quand ils sont aussi nombreux que les villageois restants.\n• Les Amoureux (s'ils sont de camps opposés) gagnent seuls s'il ne reste qu'eux." });

  return steps;
}

function startGameGuide() {
  state.steps = buildSteps();
  state.stepIndex = 0;
  showScreen("screen-game");
  renderGameRolesSummary();
  renderStep();
}

function renderStep() {
  const s = state.steps[state.stepIndex];
  $("phase-badge").textContent = s.phase;
  $("step-title").textContent = s.title;
  $("step-text").textContent = s.text;
  $("step-prev").disabled = state.stepIndex === 0;
  $("step-next").disabled = state.stepIndex === state.steps.length - 1;
}

function renderGameRolesSummary() {
  const ul = $("game-roles-summary");
  ul.innerHTML = "";
  ROLE_ORDER.forEach((key) => {
    const n = state.comp[key] || 0;
    if (n === 0) return;
    const r = ROLES[key];
    const li = document.createElement("li");
    li.innerHTML = `<span class="em">${r.emoji}</span> <b>${n}×</b> ${r.name}`;
    ul.appendChild(li);
  });
}

/* ============================================================
   Navigation entre écrans
   ============================================================ */

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo(0, 0);
}

/* ============================================================
   Initialisation & écouteurs
   ============================================================ */

function init() {
  renderRolesList();
  renderNames();
  updateTotals();

  // Nombre de joueurs
  $("players-minus").addEventListener("click", () => changePlayerCount(-1));
  $("players-plus").addEventListener("click", () => changePlayerCount(1));

  // Rôles (délégation d'événements)
  $("roles-list").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-role]");
    if (!btn) return;
    changeRole(btn.dataset.role, btn.dataset.act === "inc" ? 1 : -1);
  });

  $("reset-roles").addEventListener("click", () => {
    state.comp = defaultComposition();
    renderRolesList();
    updateTotals();
  });

  $("start-btn").addEventListener("click", startDeal);

  // Distribution
  $("card-hidden").addEventListener("click", dealTap);
  $("card-revealed").addEventListener("click", dealTap);
  $("deal-next").addEventListener("click", dealNext);

  // Guide
  $("step-prev").addEventListener("click", () => { if (state.stepIndex > 0) { state.stepIndex--; renderStep(); } });
  $("step-next").addEventListener("click", () => { if (state.stepIndex < state.steps.length - 1) { state.stepIndex++; renderStep(); } });
  $("new-game").addEventListener("click", () => showScreen("screen-setup"));
}

document.addEventListener("DOMContentLoaded", init);
