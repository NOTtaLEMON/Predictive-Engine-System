interface Props {
  kind: 'submitted' | 'timeout';
  onClose: () => void;
}

export function SubmitModal({ kind, onClose }: Props) {
  const isTimeout = kind === 'timeout';
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className={`modal-icon ${isTimeout ? 'bad' : ''}`}>{isTimeout ? '!' : '✓'}</div>
        <h2>{isTimeout ? "time's up" : 'submitted & locked'}</h2>
        {isTimeout ? (
          <>
            <p>you didn&apos;t submit in time — <b>−2 weight</b> applied.</p>
            <p className="small-muted">wait for the host to move to the next question.</p>
          </>
        ) : (
          <>
            <p>your answer is locked in. you cannot edit your selection.</p>
            <p className="small-muted">wait for the host to move to the next question.</p>
          </>
        )}
        <button className="btn" onClick={onClose}>
          ok
        </button>
      </div>
    </div>
  );
}
