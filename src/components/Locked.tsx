import type { Answer, Question, RankedTeam } from '../types';

interface Props {
  team: RankedTeam;
  question: Question;
  answer: Answer;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function Locked({ team, question, answer }: Props) {
  const isTimeout = answer.choice === null;
  const chosenText = isTimeout ? null : question.options[answer.choice as number];
  return (
    <div className={`card locked-card ${isTimeout ? 'timeout' : ''}`}>
      <span className={`lock-badge ${isTimeout ? 'bad' : ''}`}>
        {isTimeout ? 'TIMED OUT' : 'LOCKED IN'}
      </span>
      <p className="prompt">
        {isTimeout
          ? 'No answer submitted — 2 weight deducted. Waiting for the host…'
          : 'Your answer is locked. Waiting for the host to advance…'}
      </p>
      {!isTimeout && (
        <div className="locked-summary">
          <div className="row-line">
            <span className="k">option</span>
            <span className="v">
              [{LETTERS[answer.choice as number]}] {chosenText}
            </span>
          </div>
          {answer.usedPowerup && (
            <div className="row-line">
              <span className="k">powerup</span>
              <span className="v">{answer.usedPowerup}</span>
            </div>
          )}
        </div>
      )}
      <div className="team-line-mini">
        Team · {team.name}
      </div>
    </div>
  );
}
