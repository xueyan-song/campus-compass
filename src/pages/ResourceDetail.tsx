import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_LABEL, resourceById } from '../data';
import { buildReasons, formatDate, isExpired, scoreResource, isMajorMismatch, majorGroupOf } from '../core/ruleEngine';
import { todayChicago } from '../core/today';
import { useStore } from '../core/useStore';
import { track } from '../core/analytics';
import { RiskBadge } from '../components/Badges';
import { Votes } from '../components/Votes';
import { ReportIssue } from '../components/ReportIssue';

export function ResourceDetail() {
  const { id = '' } = useParams();
  const r = resourceById(id);
  const { profile, isSaved, toggleSave, votes, vote } = useStore();
  const today = todayChicago();

  useEffect(() => {
    if (r) track('resource_view', r.id);
  }, [r]);

  const reasons = useMemo(() => {
    if (!r || !profile) return [];
    if (isMajorMismatch(r, majorGroupOf(profile))) return [];
    return buildReasons(r, profile, scoreResource(r, profile, today), today);
  }, [r, profile, today]);

  if (!r || r.status !== 'published') {
    return (
      <section className="narrow">
        <h1>Resource not found</h1>
        <p>It may have been removed or archived.</p>
        <Link to="/explore">Back to Explore</Link>
      </section>
    );
  }

  const expired = isExpired(r, today);
  const lastChecked = r.sources.map((s) => s.checked_at).sort().at(-1)!;

  return (
    <article className="narrow detail">
      <p className="eyebrow">
        <Link to="/explore">Explore</Link> / {CATEGORY_LABEL[r.category]}
      </p>
      <h1>{r.title}</h1>
      <div className="card-meta"><RiskBadge level={r.risk_level} /></div>
      {expired && <p className="banner">This item has passed and is archived. Check the official page for the next cycle.</p>}
      <p className="lead">{r.summary}</p>

      {reasons.length > 0 && (
        <p className="card-why">
          <strong>Why this appears for you: </strong>
          {reasons.join(' ')}
        </p>
      )}

      <dl className="facts">
        <dt>Who it's for</dt>
        <dd>{r.who}</dd>
        <dt>Cost</dt>
        <dd>{r.cost_note}</dd>
        <dt>Timing</dt>
        <dd>{r.timing_note}</dd>
        {r.windows.filter((w) => w.verified).length > 0 && (
          <>
            <dt>Verified dates</dt>
            <dd>
              <ul className="dates">
                {r.windows.filter((w) => w.verified).map((w) => (
                  <li key={w.id}>
                    <strong>{formatDate(w.start_at)}{w.end_at ? ` – ${formatDate(w.end_at)}` : ''}</strong> · {w.label}
                  </li>
                ))}
              </ul>
            </dd>
          </>
        )}
      </dl>

      <h2>Next steps</h2>
      <ol className="steps">
        {r.action_steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>

      {r.risk_level === 'high' && (
        <p className="banner">
          This topic can affect your degree, money, or visa status. Treat this page as a pointer, and confirm with the official office before you act.
        </p>
      )}

      <h2>Official sources</h2>
      <ul className="sources">
        {r.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" onClick={() => track('source_click', r.id)}>
              {s.url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')} ↗
            </a>
            <span className="muted small"> · {s.publisher}</span>
          </li>
        ))}
      </ul>
      <p className="muted small">Last checked {formatDate(lastChecked)}. Information can change; the official page always wins.</p>

      <div className="row sticky-actions">
        <a className="btn btn-primary" href={r.sources[0].url} target="_blank" rel="noopener noreferrer" onClick={() => track('source_click', r.id)}>
          Open official page
        </a>
        <button className={`btn ${isSaved(r.id) ? 'btn-saved' : 'btn-secondary'}`} onClick={() => toggleSave(r.id)} aria-pressed={isSaved(r.id)}>
          {isSaved(r.id) ? '✓ Saved to my plan' : 'Save to my plan'}
        </button>
      </div>

      <Votes vote={votes[r.id]} onVote={(patch) => vote(r.id, patch)} />
      <ReportIssue resourceId={r.id} title={r.title} />
    </article>
  );
}
