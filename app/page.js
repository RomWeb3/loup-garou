"use client";

import { useMemo, useState } from "react";
import {
  ROLES,
  ROLE_ORDER,
  defaultComposition,
  buildDeck,
  buildSteps,
} from "./roles";

const teamLabel = (team) =>
  team === "loups" ? "Camp des Loups-Garous"
  : team === "village" ? "Camp du Village"
  : "Solitaire";

export default function Home() {
  const [screen, setScreen] = useState("setup"); // "setup" | "deal" | "game"

  // Configuration
  const [playerCount, setPlayerCount] = useState(12);
  const [comp, setComp] = useState(defaultComposition);
  const [names, setNames] = useState([]);

  // Distribution
  const [deck, setDeck] = useState([]);
  const [dealIndex, setDealIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Guide
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);

  const totalRoles = useMemo(
    () => ROLE_ORDER.reduce((sum, k) => sum + (comp[k] || 0), 0),
    [comp]
  );
  const canStart = totalRoles === playerCount;

  const playerName = (i) => (names[i] && names[i].trim()) || `Joueur ${i + 1}`;

  // --- Configuration : actions ---
  const changePlayerCount = (delta) => {
    setPlayerCount((c) => Math.min(24, Math.max(4, c + delta)));
  };

  const changeRole = (key, delta) => {
    setComp((prev) => {
      const next = (prev[key] || 0) + delta;
      if (next < 0 || next > ROLES[key].max) return prev;
      return { ...prev, [key]: next };
    });
  };

  const resetRoles = () => setComp(defaultComposition());

  const setName = (i, value) => {
    setNames((prev) => {
      const copy = [...prev];
      copy[i] = value;
      return copy;
    });
  };

  // --- Distribution ---
  const startDeal = () => {
    setDeck(buildDeck(comp));
    setDealIndex(0);
    setRevealed(false);
    setScreen("deal");
    window.scrollTo(0, 0);
  };

  const dealNext = () => {
    if (dealIndex < deck.length - 1) {
      setDealIndex((i) => i + 1);
      setRevealed(false);
    } else {
      startGame();
    }
  };

  // --- Guide ---
  const startGame = () => {
    setSteps(buildSteps(comp));
    setStepIndex(0);
    setScreen("game");
    window.scrollTo(0, 0);
  };

  const newGame = () => {
    setScreen("setup");
    window.scrollTo(0, 0);
  };

  return (
    <div id="app">
      {screen === "setup" && (
        <Setup
          playerCount={playerCount}
          comp={comp}
          names={names}
          totalRoles={totalRoles}
          canStart={canStart}
          onPlayerCount={changePlayerCount}
          onRole={changeRole}
          onReset={resetRoles}
          onName={setName}
          onStart={startDeal}
        />
      )}

      {screen === "deal" && (
        <Deal
          deck={deck}
          dealIndex={dealIndex}
          revealed={revealed}
          name={playerName(dealIndex)}
          onToggle={() => setRevealed((r) => !r)}
          onNext={dealNext}
        />
      )}

      {screen === "game" && (
        <Game
          comp={comp}
          steps={steps}
          stepIndex={stepIndex}
          onPrev={() => setStepIndex((i) => Math.max(0, i - 1))}
          onNext={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
          onNewGame={newGame}
        />
      )}
    </div>
  );
}

/* ---------- Écran 1 : Configuration ---------- */
function Setup({ playerCount, comp, names, totalRoles, canStart, onPlayerCount, onRole, onReset, onName, onStart }) {
  return (
    <section className="screen">
      <header className="hero">
        <div className="moon">🌕</div>
        <h1>Loup-Garou</h1>
        <p className="subtitle">Maître du jeu de Thiercelieux</p>
      </header>

      <div className="card">
        <label className="field">
          <span>Nombre de joueurs</span>
          <div className="stepper">
            <button type="button" onClick={() => onPlayerCount(-1)} aria-label="moins">−</button>
            <output>{playerCount}</output>
            <button type="button" onClick={() => onPlayerCount(1)} aria-label="plus">+</button>
          </div>
        </label>
      </div>

      <div className="card">
        <h2>Composition</h2>
        <p className="hint">Ajuste les rôles. Le total doit être égal au nombre de joueurs.</p>
        {ROLE_ORDER.map((key) => {
          const r = ROLES[key];
          return (
            <div className="role-row" key={key}>
              <span className="r-emoji">{r.emoji}</span>
              <span className="r-name">
                <b>{r.name}</b>
                <small>{r.desc.slice(0, 52)}…</small>
              </span>
              <span className="mini-stepper">
                <button type="button" onClick={() => onRole(key, -1)}>−</button>
                <span className="count">{comp[key] || 0}</span>
                <button type="button" onClick={() => onRole(key, 1)}>+</button>
              </span>
            </div>
          );
        })}
        <div className="totals">
          <span className={totalRoles === playerCount ? "ok" : "bad"} id="totals-text">
            {totalRoles} / {playerCount} rôles
          </span>
          <button type="button" className="ghost" onClick={onReset}>Réinitialiser (12 joueurs)</button>
        </div>
      </div>

      <div className="card">
        <h2>Noms des joueurs <span className="optional">(optionnel)</span></h2>
        <p className="hint">Laisse vide pour utiliser « Joueur 1 », « Joueur 2 »…</p>
        {Array.from({ length: playerCount }).map((_, i) => (
          <input
            key={i}
            className="name-input"
            type="text"
            placeholder={`Joueur ${i + 1}`}
            value={names[i] || ""}
            onChange={(e) => onName(i, e.target.value)}
          />
        ))}
      </div>

      <button type="button" className="primary big" disabled={!canStart} onClick={onStart}>
        Distribuer les rôles →
      </button>
    </section>
  );
}

/* ---------- Écran 2 : Distribution ---------- */
function Deal({ deck, dealIndex, revealed, name, onToggle, onNext }) {
  const key = deck[dealIndex];
  const r = ROLES[key];
  const last = dealIndex === deck.length - 1;

  return (
    <section className="screen">
      <div className="deal-wrap">
        <p className="deal-progress">Carte {dealIndex + 1} sur {deck.length}</p>
        <h2 className="deal-name">{name}</h2>

        {!revealed ? (
          <div className="role-card hidden-state" onClick={onToggle}>
            <div className="card-back">
              <div className="card-back-moon">🌙</div>
              <p>Passe le téléphone à <strong>{name}</strong></p>
              <p className="tap-hint">Touche pour révéler ton rôle</p>
            </div>
          </div>
        ) : (
          <div className="role-card revealed-state" onClick={onToggle}>
            <div className="role-emoji">{r.emoji}</div>
            <div className="role-title">{r.name}</div>
            <div className={`role-team ${r.team}`}>{teamLabel(r.team)}</div>
            <p className="role-desc">{r.desc}</p>
            <p className="tap-hint">Mémorise ton rôle, puis touche pour cacher</p>
          </div>
        )}

        {revealed && (
          <button type="button" className="primary big" onClick={onNext}>
            {last ? "Commencer la partie →" : "Joueur suivant →"}
          </button>
        )}
      </div>
    </section>
  );
}

/* ---------- Écran 3 : Guide du meneur ---------- */
function Game({ comp, steps, stepIndex, onPrev, onNext, onNewGame }) {
  const s = steps[stepIndex];
  return (
    <section className="screen">
      <header className="game-header">
        <h2>Guide du meneur</h2>
        <span className="badge">{s.phase}</span>
      </header>

      <div className="card">
        <h3>{s.title}</h3>
        <p style={{ whiteSpace: "pre-line" }}>{s.text}</p>
      </div>

      <div className="nav-row">
        <button type="button" className="ghost" disabled={stepIndex === 0} onClick={onPrev}>← Précédent</button>
        <button type="button" className="primary" disabled={stepIndex === steps.length - 1} onClick={onNext}>Suivant →</button>
      </div>

      <div className="card">
        <details>
          <summary>Voir tous les rôles en jeu</summary>
          <ul className="roles-summary">
            {ROLE_ORDER.filter((k) => (comp[k] || 0) > 0).map((k) => (
              <li key={k}>
                <span className="em">{ROLES[k].emoji}</span> <b>{comp[k]}×</b> {ROLES[k].name}
              </li>
            ))}
          </ul>
        </details>
      </div>

      <button type="button" className="ghost big" onClick={onNewGame}>Nouvelle partie</button>
    </section>
  );
}
