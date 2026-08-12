import { useEffect, useMemo, useState } from 'react';
import type { Clue, Question, RankedTeam, Weight } from '../types';
import { Timer } from './Timer';
import { WeightPicker } from './WeightPicker';

interface Props {
  question: Question;
  clue?: Clue;
  team: RankedTeam;
  onSubmit: (choice: number | null, weight: Weight) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function ClueBlock({ clue }: { clue: Clue }) {
  if (clue.type === 'list' || clue.type === 'text') {
    return (
      <div className="clue">
        <div className="clue-title">{clue.title}</div>
        <ul className="clue-list">
          {(clue.items ?? []).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>
    );
  }
  // audio & image share the placeholder treatment
  return (
    <div className="clue">
      <div className="clue-title">{clue.title}</div>
      <div className="clue-placeholder">
        {clue.placeholder ?? '[ media placeholder ]'}
      </div>
      {clue.transcript && (
        <div className="small-muted" style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>
          {clue.transcript}
        </div>
      )}
    </div>
  );
}

export function QuestionView({ question, clue, team, onSubmit }: Props) {
  const [choice, setChoice] = useState<number | null>(null);
  const [weight, setWeight] = useState<Weight>(1.5);
  const [submitting, setSubmitting] = useState(false);

  // Reset per-question state whenever the question id changes
  useEffect(() => {
    setChoice(null);
    setWeight(1.5);
    setSubmitting(false);
  }, [question.id]);

  const armedLabel = useMemo(() => {
    const a = team.powerups.armed;
    if (!a) return null;
    if (a === 'insurance') return 'Insurance armed — a wrong answer now costs 0';
    if (a === 'amplify') return 'Amplify armed — a correct answer now doubles';
    return 'Foresight armed';
  }, [team.powerups.armed]);

  async function handleSubmit(finalChoice: number | null) {
    if (submitting) return;
    setSubmitting(true);
    onSubmit(finalChoice, weight);
  }

  return (
    <>
      {clue && <ClueBlock clue={clue} />}
      <Timer
        seconds={question.timeLimitSec}
        keyResetTrigger={question.id}
        onExpire={() => handleSubmit(null)}
        paused={submitting}
      />
      <div className="card">
        <p className="prompt">{question.prompt}</p>
        <div className="options">
          {question.options.map((text, i) => (
            <button
              key={i}
              type="button"
              className={`option ${choice === i ? 'selected' : ''}`}
              disabled={submitting}
              onClick={() => setChoice(i)}
            >
              <span className="option-letter">{LETTERS[i] ?? i + 1}</span>
              <span>{text}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-subtitle">Set your confidence weight</div>
        <WeightPicker value={weight} onChange={setWeight} disabled={submitting} />
        {armedLabel && (
          <div className="small-muted" style={{ marginBottom: 8 }}>
            {armedLabel}
          </div>
        )}
        <button
          type="button"
          className="btn"
          disabled={choice === null || submitting}
          onClick={() => handleSubmit(choice)}
        >
          {submitting ? 'Locking in…' : 'Lock in answer'}
        </button>
      </div>
    </>
  );
}
