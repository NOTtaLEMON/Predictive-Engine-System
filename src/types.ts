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
  label: string; // e.g. "R1"
  title: string;
  subtitle: string;
  clue?: Clue;
  questions: Question[];
  isMicMoment?: boolean;
  grantsPowerupsAfter?: boolean;
}

export type Weight = 0.5 | 1.5;

export type PowerupKind = 'insurance' | 'amplify' | 'foresight';

export interface Powerups {
  insurance: boolean;
  amplify: boolean;
  foresight: boolean;
  armed: PowerupKind | null; // powerup active for the next answer
}

export interface Answer {
  questionId: string;
  round: number;
  qNum: number;
  choice: number | null; // null = timed out / skipped
  weight: Weight;
  correct: boolean;
  weightGained: number; // signed
  usedPowerup: PowerupKind | null;
  submittedAt: number;
}

export interface Team {
  id: string;
  name: string;
  color: string; // accent color assigned to team
  totalWeight: number;
  answers: Answer[];
  powerups: Powerups;
  // Per-team progress cursor (in the mock, teams advance independently)
  cursor: {
    roundIdx: number;
    qIdx: number;
  };
}

export interface RankedTeam extends Team {
  position: number;
}
