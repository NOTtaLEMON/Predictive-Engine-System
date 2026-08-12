/**
 * Mock backend — in-memory store of teams & game state.
 * Swap the exported functions for real network calls (fetch to /api/...) when the
 * real backend is ready. Function signatures are async on purpose so the UI doesn't
 * have to change.
 */

import type {
  Answer,
  PowerupKind,
  RankedTeam,
  Team,
  Weight,
} from '../types';
import { rounds } from '../data/gameData';

const TEAM_COLORS = [
  '#e7a76b', // amber
  '#8fb98c', // sage
  '#8ea9d0', // muted blue
  '#c98080', // dusty red
  '#b993c9', // lilac
  '#d1b45a', // mustard
  '#7fb0a9', // teal
  '#c98a2b', // ochre
  '#a6a17e', // olive
  '#d190a3', // rose
  '#8b9ec7', // periwinkle
  '#b58a67', // clay
];

const TEAM_NAMES = [
  'Neural Nomads',
  'Gradient Ghosts',
  'Bias & Chaos',
  'Overfitters',
  'Silent Softmax',
  'Loss Function',
  'Backprop Bandits',
  'Vanishing Grads',
  'Dropout Kings',
  'Layer Cake',
  'Tensor Tribe',
  'Perceptrons',
  'Cluster Cats',
  'Sigmoid Society',
  'ReLU Rebels',
  'Latent Space',
  'Kernel Kids',
  'Attention Heads',
  'Boosting Bros',
  'Ensemble Elite',
];

function freshPowerups() {
  return { insurance: false, amplify: false, foresight: false, armed: null as PowerupKind | null };
}

function seedTeams(): Team[] {
  return TEAM_NAMES.map((name, i) => ({
    id: `team-${(i + 1).toString().padStart(2, '0')}`,
    name,
    color: TEAM_COLORS[i % TEAM_COLORS.length],
    // Seed with small random weights so the leaderboard starts non-flat and top-3 UI is visible.
    totalWeight: Math.round((2 + Math.random() * 6) * 10) / 10,
    answers: [],
    powerups: freshPowerups(),
    cursor: { roundIdx: 0, qIdx: 0 },
  }));
}

const state = {
  teams: seedTeams(),
  // simple pub/sub so components can subscribe to rank/team changes
  listeners: new Set<() => void>(),
};

function notify() {
  state.listeners.forEach((cb) => cb());
}

function delay<T>(v: T, ms = 80): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(v), ms));
}

function ranked(): RankedTeam[] {
  const sorted = [...state.teams].sort((a, b) => b.totalWeight - a.totalWeight);
  return sorted.map((t, i) => ({ ...t, position: i + 1 }));
}

// ---------- Public API ----------

export function subscribe(cb: () => void): () => void {
  state.listeners.add(cb);
  return () => {
    state.listeners.delete(cb);
  };
}

export async function listTeams(): Promise<RankedTeam[]> {
  return delay(ranked());
}

export async function getTeam(id: string): Promise<RankedTeam | null> {
  const list = ranked();
  return delay(list.find((t) => t.id === id) ?? null);
}

export async function submitAnswer(params: {
  teamId: string;
  questionId: string;
  choice: number | null; // null when timed out
  weight: Weight;
}): Promise<{ team: RankedTeam; correct: boolean; weightGained: number }> {
  const { teamId, questionId, choice, weight } = params;
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) throw new Error('team not found');

  let round = 0;
  let qNum = 0;
  let correctIndex = -1;
  for (const r of rounds) {
    const q = r.questions.find((qq) => qq.id === questionId);
    if (q) {
      round = r.id;
      qNum = q.qNum;
      correctIndex = q.correctIndex;
      break;
    }
  }
  if (correctIndex === -1) throw new Error('question not found');

  const correct = choice !== null && choice === correctIndex;
  const armed = team.powerups.armed;

  // Base delta from weight & correctness. Timeouts (choice === null) neither gain nor lose.
  let delta = 0;
  if (choice !== null) {
    delta = correct ? weight : -weight;
  }

  // Powerup effects
  if (armed === 'insurance' && !correct && choice !== null) {
    delta = 0; // shield the loss
  }
  if (armed === 'amplify' && correct) {
    delta = weight * 2;
  }
  // Foresight is a viewing power — no numeric effect here.

  team.totalWeight = Math.round((team.totalWeight + delta) * 10) / 10;

  const answer: Answer = {
    questionId,
    round,
    qNum,
    choice,
    weight,
    correct,
    weightGained: delta,
    usedPowerup: armed,
    submittedAt: Date.now(),
  };
  team.answers.push(answer);

  // Consume armed powerup
  if (armed) {
    team.powerups[armed] = false;
    team.powerups.armed = null;
  }

  // Advance cursor
  advanceCursor(team);

  // Grant powerups to top-3 after R3 (id=4) if their cursor has moved past R3
  const roundJustFinished = round;
  const wasR3 = rounds.find((r) => r.id === roundJustFinished);
  if (wasR3?.grantsPowerupsAfter) {
    // The team may have just completed the last question of R3 — refresh grants for the current top 3.
    const top3 = ranked().slice(0, 3);
    top3.forEach((rt) => {
      const raw = state.teams.find((t) => t.id === rt.id)!;
      raw.powerups.insurance = true;
      raw.powerups.amplify = true;
      raw.powerups.foresight = true;
    });
  }

  notify();
  const rt = ranked().find((r) => r.id === teamId)!;
  return delay({ team: rt, correct, weightGained: delta });
}

function advanceCursor(team: Team) {
  const cur = team.cursor;
  const round = rounds[cur.roundIdx];
  if (!round) return;
  if (round.isMicMoment) {
    // Mic moment is advanced by acknowledgeMicMoment(), not by submitAnswer()
    return;
  }
  if (cur.qIdx + 1 < round.questions.length) {
    cur.qIdx += 1;
  } else {
    cur.roundIdx += 1;
    cur.qIdx = 0;
  }
}

export async function acknowledgeMicMoment(teamId: string): Promise<RankedTeam | null> {
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) return null;
  const round = rounds[team.cursor.roundIdx];
  if (round?.isMicMoment) {
    team.cursor.roundIdx += 1;
    team.cursor.qIdx = 0;
    notify();
  }
  return getTeam(teamId);
}

export async function armPowerup(teamId: string, kind: PowerupKind): Promise<RankedTeam | null> {
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) return null;
  if (!team.powerups[kind]) return getTeam(teamId);
  team.powerups.armed = team.powerups.armed === kind ? null : kind;
  notify();
  return getTeam(teamId);
}

/** Reset back to seeded state — useful for hosts running multiple sessions in one day. */
export async function resetAll(): Promise<void> {
  state.teams = seedTeams();
  notify();
}
