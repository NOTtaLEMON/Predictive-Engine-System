export type ClueType = 'list' | 'audio' | 'image' | 'text';

export interface Clue {
  type: ClueType;
  title: string;
  items?: string[];
  placeholder?: string;
  transcript?: string;
}

export interface Question {
  id: string;
  qNum: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  timeLimitSec: number;
}

export interface Round {
  id: number;
  label: string;
  title: string;
  subtitle: string;
  clue?: Clue;
  questions: Question[];
  isMicMoment?: boolean;
  grantsPowerupsAfter?: boolean;
}

/** Confidence weight, continuous from 0.5 to 1.5 in 0.1 steps. */
export type Weight = number;

export type PowerupKind = 'insurance' | 'amplify' | 'foresight';

export interface Powerups {
  insurance: boolean;
  amplify: boolean;
  foresight: boolean;
  armed: PowerupKind | null;
}

export interface Answer {
  questionId: string;
  round: number;
  qNum: number;
  choice: number | null;
  weight: Weight;
  correct: boolean;
  weightGained: number;
  usedPowerup: PowerupKind | null;
  submittedAt: number;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  leader: string;
  members: string[];
  clusterId: number | null;
  totalWeight: number;
  answers: Answer[];
  powerups: Powerups;
}

export interface RankedTeam extends Team {
  position: number;
}

export type GamePhase = 'lobby' | 'live' | 'finished';

export interface GameState {
  phase: GamePhase;
  currentRoundIdx: number;
  currentQIdx: number;
}
