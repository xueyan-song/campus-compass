import { useState } from 'react';
import { FEEDBACK_EMAIL, FEEDBACK_FORM_URL } from '../config';
import { track } from '../core/analytics';

const REASONS = [
  { id: 'outdated', label: 'Outdated information' },
  { id: 'not-applicable', label: "Doesn't apply to students like me" },
  { id: 'broken-link', label: 'Broken link' },
  { id: 'other', label: 'Something else' },
];

export function ReportIssue({ resourceId, title }: { resourceId: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [sent, setSent] = useState(false);

  if (!open) {
    return (
      <button className="link-btn" onClick={() => setOpen(true)}>
        Report an issue with this resource
      </button>
    );
  }

  const submit = () => {
    if (!reason) return;
    track('report_issue', `${resourceId}/${reason}`);
    setSent(true);
  };

  const mailto = FEEDBACK_EMAIL
    ? `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`Campus Compass issue: ${title}`)}&body=${encodeURIComponent(`Resource: ${resourceId}\nReason: ${reason}\n\nDetails:`)}`
    : '';

  return (
    <div className="report" role="group" aria-labelledby="report-h">
      <h3 id="report-h">Report an issue</h3>
      {sent ? (
        <>
          <p role="status">Thanks! Your report was counted anonymously.</p>
          {(FEEDBACK_FORM_URL || mailto) && (
            <p>
              Want to add details?{' '}
              {FEEDBACK_FORM_URL ? (
                <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer">
                  Open the feedback form
                </a>
              ) : (
                <a href={mailto}>Email us</a>
              )}
              . Please don't include personal information such as your UIN, visa status or grades.
            </p>
          )}
        </>
      ) : (
        <>
          <fieldset className="choices">
            <legend>What's wrong?</legend>
            {REASONS.map((r) => (
              <label key={r.id} className="choice">
                <input type="radio" name="reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} />
                {r.label}
              </label>
            ))}
          </fieldset>
          <div className="row">
            <button className="btn btn-primary" onClick={submit} disabled={!reason}>
              Send report
            </button>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
}
