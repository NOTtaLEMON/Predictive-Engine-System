interface Props {
  kind: 'submitted' | 'timeout';
  onClose: () => void;
}

export function SubmitModal({ kind, onClose }: Props) {
  const isTimeout = kind === 'timeout';
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className={`modal-icon ${isTimeout ? 'bad' : ''}`} aria-hidden>
          {isTimeout ? (
            <svg viewBox="0 0 24 24" width="26" height="26"><line x1="12" y1="5" x2="12" y2="14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /><circle cx="12" cy="18" r="1.4" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 12 l4 4 l10 -10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
        </div>
        <h2>{isTimeout ? "Time's Up" : 'Submitted & Locked'}</h2>
        {isTimeout ? (
          <>
            <p>You didn&apos;t submit in time. <b>−2 weight</b> has been applied.</p>
            <p className="small-muted">Wait for the host to move to the next question.</p>
          </>
        ) : (
          <>
            <p>Your answer is locked in. You cannot change your selection.</p>
            <p className="small-muted">Wait for the host to move to the next question.</p>
          </>
        )}
        <button className="btn" onClick={onClose}>
          ok
        </button>
      </div>
    </div>
  );
}
