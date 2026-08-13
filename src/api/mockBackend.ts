/**
 * Mock backend — in-memory store of teams + global game state.
 * Swap function bodies for real fetch calls when the real backend is ready;
 * the signatures are already async.
 */

import type {
  Answer,
  GameState,
  PowerupKind,
  RankedTeam,
  Team,
  Weight,
} from '../types';
import { rounds } from '../data/gameData';

const TEAM_COLORS = [
  '#58a6ff', // blue
  '#3fb950', // green
  '#d29922', // amber
  '#ff7bb0', // pink
  '#b58aff', // purple
  '#39cccc', // teal
  '#f0883e', // orange
  '#7ee787', // lime
  '#a5d6ff', // light blue
  '#f85149', // red
];

function freshPowerups(): {
  insurance: boolean;
  amplify: boolean;
  foresight: boolean;
  armed: PowerupKind | null;
} {
  return { insurance: false, amplify: false, foresight: false, armed: null };
}

const state: {
  phase: GameState['phase'];
  currentRoundIdx: number;
  currentQIdx: number;
  teams: Team[];
  takenClusters: Record<number, string>; // clusterId → teamId
  listeners: Set<() => void>;
} = {
  phase: 'lobby',
  currentRoundIdx: 0,
  currentQIdx: 0,
  teams: [],
  takenClusters: {},
  listeners: new Set(),
};

function notify() {
  state.listeners.forEach((cb) => cb());
}

function delay<T>(v: T, ms = 40): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(v), ms));
}

function ranked(): RankedTeam[] {
  const sorted = [...state.teams].sort((a, b) => b.totalWeight - a.totalWeight);
  return sorted.map((t, i) => ({ ...t, position: i + 1 }));
}

// ---------- Subscriptions ----------

export function subscribe(cb: () => void): () => void {
  state.listeners.add(cb);
  return () => {
    state.listeners.delete(cb);
  };
}

// ---------- Read ----------

export async function getGameState(): Promise<GameState> {
  return delay({
    phase: state.phase,
    currentRoundIdx: state.currentRoundIdx,
    currentQIdx: state.currentQIdx,
  });
}

export async function listTeams(): Promise<RankedTeam[]> {
  return delay(ranked());
}

export async function getTeam(id: string): Promise<RankedTeam | null> {
  return delay(ranked().find((t) => t.id === id) ?? null);
}

// ---------- Team actions ----------

export async function registerTeam(input: {
  name: string;
  leader: string;
  members: string[];
}): Promise<RankedTeam> {
  const nameNorm = input.name.trim();
  const leaderNorm = input.leader.trim();
  if (!nameNorm) throw new Error('team name is required');
  if (!leaderNorm) throw new Error('team leader is required');
  if (
    state.teams.some(
      (t) => t.name.toLowerCase() === nameNorm.toLowerCase()
    )
  ) {
    throw new Error('a team with that name is already registered');
  }

  const team: Team = {
    id: `team-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: nameNorm,
    color: TEAM_COLORS[state.teams.length % TEAM_COLORS.length],
    leader: leaderNorm,
    members: input.members.map((m) => m.trim()).filter(Boolean),
    clusterId: null,
    totalWeight: 0,
    answers: [],
    powerups: freshPowerups(),
  };
  state.teams.push(team);
  notify();
  const rt = ranked().find((t) => t.id === team.id)!;
  return delay(rt);
}

export async function submitAnswer(params: {
  teamId: string;
  questionId: string;
  choice: number | null;
  weight: Weight;
}): Promise<{ team: RankedTeam; correct: boolean; weightGained: number }> {
  const { teamId, questionId, choice, weight } = params;
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) throw new Error('team not found');
  if (team.answers.some((a) => a.questionId === questionId)) {
    throw new Error('this team has already answered this question');
  }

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
  const timedOut = choice === null;

  let delta = 0;
  if (timedOut) {
    // Timeout penalty. Powerups do not shield timeouts.
    delta = -2;
  } else if (correct) {
    delta = armed === 'amplify' ? weight * 2 : weight;
  } else {
    delta = armed === 'insurance' ? 0 : -weight;
  }

  team.totalWeight = Math.round((team.totalWeight + delta) * 10) / 10;

  const answer: Answer = {
    questionId,
    round,
    qNum,
    choice,
    weight,
    correct,
    weightGained: delta,
    usedPowerup: timedOut ? null : armed,
    submittedAt: Date.now(),
  };
  team.answers.push(answer);

  // Powerups are one-time per team: using any one consumes all three.
  if (!timedOut && armed) {
    team.powerups.insurance = false;
    team.powerups.amplify = false;
    team.powerups.foresight = false;
    team.powerups.armed = null;
  }

  notify();
  const rt = ranked().find((r) => r.id === teamId)!;
  return delay({ team: rt, correct, weightGained: delta });
}

export async function armPowerup(
  teamId: string,
  kind: PowerupKind
): Promise<RankedTeam | null> {
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) return null;
  if (!team.powerups[kind]) return getTeam(teamId);
  team.powerups.armed = team.powerups.armed === kind ? null : kind;
  notify();
  return getTeam(teamId);
}

// ---------- Host actions (mock host controls) ----------

/** Claim a cluster for a team. Returns error if already taken by another team. */
export async function claimCluster(
  teamId: string,
  clusterId: number
): Promise<{ success: boolean; error?: string }> {
  const existing = state.takenClusters[clusterId];
  if (existing && existing !== teamId) {
    return delay({ success: false, error: 'Cluster already taken by another team.' });
  }
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) return delay({ success: false, error: 'Team not found.' });
  // Release previous cluster
  for (const key of Object.keys(state.takenClusters)) {
    if (state.takenClusters[Number(key)] === teamId) {
      delete state.takenClusters[Number(key)];
    }
  }
  state.takenClusters[clusterId] = teamId;
  team.clusterId = clusterId;
  notify();
  return delay({ success: true });
}

export async function getClusterState(): Promise<Record<number, string>> {
  return delay({ ...state.takenClusters });
}

export async function hostStartGame(): Promise<GameState> {
  state.phase = 'live';
  state.currentRoundIdx = 0;
  state.currentQIdx = 0;
  notify();
  return getGameState();
}

export async function hostAdvance(): Promise<GameState> {
  const round = rounds[state.currentRoundIdx];
  if (!round) {
    state.phase = 'finished';
    notify();
    return getGameState();
  }

  if (round.isMicMoment) {
    state.currentRoundIdx += 1;
    state.currentQIdx = 0;
  } else if (state.currentQIdx + 1 < round.questions.length) {
    state.currentQIdx += 1;
  } else {
    // Last question of the round just finished.
    if (round.grantsPowerupsAfter) {
      const top3 = ranked().slice(0, 3);
      top3.forEach((rt) => {
        const raw = state.teams.find((t) => t.id === rt.id)!;
        raw.powerups.insurance = true;
        raw.powerups.amplify = true;
        raw.powerups.foresight = true;
      });
    }
    state.currentRoundIdx += 1;
    state.currentQIdx = 0;
  }
  if (!rounds[state.currentRoundIdx]) state.phase = 'finished';
  notify();
  return getGameState();
}

export async function hostReset(): Promise<void> {
  state.phase = 'lobby';
  state.currentRoundIdx = 0;
  state.currentQIdx = 0;
  state.teams = [];
  state.takenClusters = {};
  notify();
}
