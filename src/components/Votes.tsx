import type { Vote } from '../core/types';

interface Props {
  vote: Vote | undefined;
  onVote: (patch: Vote) => void;
}

function YesNo({ label, value, onChange }: { label: string; value: boolean | undefined; onChange: (v: boolean) => void }) {
  return (
    <div className="yesno" role="group" aria-label={label}>
      <span>{label}</span>
      <button className={`chip ${value === true ? 'chip-on' : ''}`} aria-pressed={value === true} onClick={() => onChange(true)}>
        Yes
      </button>
      <button className={`chip ${value === false ? 'chip-on' : ''}`} aria-pressed={value === false} onClick={() => onChange(false)}>
        No
      </button>
    </div>
  );
}

export function Votes({ vote, onVote }: Props) {
  return (
    <div className="votes">
      <YesNo label="Did you know about this before?" value={vote?.known} onChange={(known) => onVote({ known })} />
      <YesNo label="Is it useful to you?" value={vote?.useful} onChange={(useful) => onVote({ useful })} />
      {(vote?.known !== undefined || vote?.useful !== undefined) && <p className="muted small">Thanks — this helps improve the guide.</p>}
    </div>
  );
}
