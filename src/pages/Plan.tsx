import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resourceById } from '../data';
import { useStore } from '../core/useStore';
import { buildIcs, downloadIcs, exportableWindows } from '../core/ics';
import { todayChicago } from '../core/today';
import { track } from '../core/analytics';
import { clearAll } from '../core/storage';
import type { Resource } from '../core/types';

export function Plan() {
  const { saved, toggleSave, setCompleted } = useStore();
  const [tab, setTab] = useState<'saved' | 'completed'>('saved');
  const [confirmClear, setConfirmClear] = useState(false);
  const today = todayChicago();

  const items = saved
    .map((s) => ({ item: s, resource: resourceById(s.resource_id) }))
    .filter((x): x is { item: typeof x.item; resource: Resource } => !!x.resource);
  const shown = items.filter((x) => x.item.state === tab);
  const datable = exportableWindows(items.filter((x) => x.item.state === 'saved').map((x) => x.resource), today);

  const exportCal = () => {
    const ics = buildIcs(items.filter((x) => x.item.state === 'saved').map((x) => x.resource), today);
    downloadIcs(ics);
    track('calendar_export');
  };

  return (
    <section>
      <h1>My plan</h1>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'saved'} className={`tab ${tab === 'saved' ? 'tab-on' : ''}`} onClick={() => setTab('saved')}>
          To do ({items.filter((x) => x.item.state === 'saved').length})
        </button>
        <button role="tab" aria-selected={tab === 'completed'} className={`tab ${tab === 'completed' ? 'tab-on' : ''}`} onClick={() => setTab('completed')}>
          Done ({items.filter((x) => x.item.state === 'completed').length})
        </button>
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          {tab === 'saved' ? (
            <>
              <p>Nothing saved yet. Save resources from your guide to build a plan.</p>
              <Link className="btn btn-primary" to="/dashboard">Go to my guide</Link>
            </>
          ) : (
            <p>When you've actually done a step — booked the advisor, emailed a mentor — mark it done here.</p>
          )}
        </div>
      ) : (
        <ul className="plan-list">
          {shown.map(({ resource: r, item }) => (
            <li key={r.id} className="plan-item">
              <div>
                <Link to={`/resource/${r.id}`} className="plan-title">{r.title}</Link>
                <p className="muted small">Next: {r.action_steps[0]}</p>
              </div>
              <div className="row">
                {item.state === 'saved' ? (
                  <button className="btn btn-secondary" onClick={() => setCompleted(r.id, true)}>Mark done</button>
                ) : (
                  <button className="btn btn-ghost" onClick={() => setCompleted(r.id, false)}>Undo</button>
                )}
                <button className="btn btn-ghost" onClick={() => toggleSave(r.id)} aria-label={`Remove ${r.title}`}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="callout">
        <h2>Add dates to your calendar</h2>
        {datable.length > 0 ? (
          <>
            <p>{datable.length} verified date{datable.length > 1 ? 's' : ''} from your saved items can be exported.</p>
            <button className="btn btn-primary" onClick={exportCal}>Add to calendar (.ics)</button>
          </>
        ) : (
          <p className="muted">Only officially verified dates are exported. None of your saved items has one yet — check each official page for timing.</p>
        )}
      </div>

      <p className="muted small">Your plan is stored only on this device. Clearing your browser data removes it.</p>
      {items.length > 0 &&
        (confirmClear ? (
          <div className="row">
            <span>Delete your plan and profile from this device? This can't be undone.</span>
            <button className="btn btn-danger" onClick={() => { clearAll(); setConfirmClear(false); }}>Yes, clear</button>
            <button className="btn btn-ghost" onClick={() => setConfirmClear(false)}>Cancel</button>
          </div>
        ) : (
          <button className="link-btn" onClick={() => setConfirmClear(true)}>Clear my data</button>
        ))}
    </section>
  );
}
