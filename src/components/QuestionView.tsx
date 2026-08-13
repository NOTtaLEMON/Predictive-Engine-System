import { useEffect, useState } from 'react';
import type { Question, RankedTeam, Weight } from '../types';
import { Timer } from './Timer';
import { WeightSlider } from './WeightSlider';

interface Props {
  question: Question;
  team: RankedTeam;
  onSubmit: (choice: number | null, weight: Weight) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuestionView({ question, team, onSubmit }: Props) {
  const [choice, setChoice] = useState<number | null>(null);
  const [weight, setWeight] = useState<Weight>(1.0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setChoice(null);
    setWeight(1.0);
    setSubmitting(false);
  }, [question.id]);

  function handleSubmit(finalChoice: number | null) {
    if (submitting) return;
    setSubmitting(true);
    onSubmit(finalChoice, weight);
  }

  const armed = team.powerups.armed;

  return (
    <>
      <Timer
        seconds={question.timeLimitSec}
        keyResetTrigger={question.id}
        onExpire={() => handleSubmit(null)}
        paused={submitting}
      />
      <div className="card">
        <p className="prompt">// {question.prompt}</p>
        <div className="options">
          {question.options.map((text, i) => (
            <button
              key={i}
              type="button"
              className={`option ${choice === i ? 'selected' : ''}`}
              disabled={submitting}
              onClick={() => setChoice(i)}
            >
              <span className="option-letter">[{LETTERS[i] ?? i + 1}]</span>
              <span>{text}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-subtitle">// confidence.weight</div>
        <WeightSlider value={weight} onChange={setWeight} disabled={submitting} />
        {armed && (
          <div className="armed-hint">
            powerup armed: <b>{armed}</b>
          </div>
        )}
        <button
          type="button"
          className="btn"
          disabled={choice === null || submitting}
          onClick={() => handleSubmit(choice)}
          style={{ marginTop: 12 }}
        >
          {submitting ? 'locking…' : 'submit answer'}
        </button>
      </div>
    </>
  );
}
