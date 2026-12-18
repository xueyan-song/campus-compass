import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RESOURCES } from '../data';
import { majorById } from '../data/majors';
import { recommend } from '../core/ruleEngine';
import { todayChicago } from '../core/today';
import { useStore } from '../core/useStore';
import { ResourceCard } from '../components/ResourceCard';
import type { Profile } from '../core/types';

const STAGE_TEXT: Record<string, string> = {
  incoming: 'Incoming student',
  'first-year': 'First-year',
  'second-year': 'Second-year',
  'upper-year': 'Junior / Senior',
  transfer: 'Transfer student',
};

const EMPTY_PROFILE: Profile = { school_id: 'uiuc', major: '', stage: '', goals: [], created_at: '', schema_version: 1 };

export function Dashboard() {
  const { profile, saved, isSaved, toggleSave } = useStore();
  const [showMore, setShowMore] = useState(false);
  const today = todayChicago();
  const p = profile ?? EMPTY_PROFILE;

  const recs = useMemo(() => {
    const hidden = new Set(saved.filter((s) => s.state === 'completed').map((s) => s.resource_id));
    return recommend(RESOURCES, p, { today, hidden });
  }, [p, saved, today]);

  const top = recs.slice(0, 3);
  const rest = recs.slice(3);
  const major = majorById(p.major);
  const summary = [major?.name, p.stage ? STAGE_TEXT[p.stage] : ''].filter(Boolean).join(' · ');

  return (
    <section>
      <div className="dash-head">
        <div>
          <h1>{profile ? 'Your guide' : 'A starter guide'}</h1>
          <p className="muted">
            {profile ? summary || 'General profile' : "You haven't set up a profile yet, so these are general picks."}{' '}
            <Link to="/start">{profile ? 'Edit' : 'Personalize'}</Link>
          </p>
        </div>
      </div>

      {recs.length === 0 ? (
        <div className="empty">
          <p>We couldn't find a good match yet. Try choosing different goals, or browse everything.</p>
          <div className="row">
            <Link className="btn btn-primary" to="/start">Change my goals</Link>
            <Link className="btn btn-ghost" to="/explore">Browse all</Link>
          </div>
        </div>
      ) : (
        <>
          <h2 className="section-label">Start here · {top.length} worth exploring now</h2>
          <div className="cards">
            {top.map((r, i) => (
              <ResourceCard key={r.resource.id} index={i} resource={r.resource} reasons={r.reasons} saved={isSaved(r.resource.id)} onToggleSave={() => toggleSave(r.resource.id)} />
            ))}
          </div>
          {rest.length > 0 && (
            <>
              <button className="btn btn-ghost full" onClick={() => setShowMore(!showMore)} aria-expanded={showMore}>
                {showMore ? 'Show fewer' : `Show ${rest.length} more for you`}
              </button>
              {showMore && (
                <div className="cards">
                  {rest.map((r, i) => (
                    <ResourceCard key={r.resource.id} index={i + 3} resource={r.resource} reasons={r.reasons} saved={isSaved(r.resource.id)} onToggleSave={() => toggleSave(r.resource.id)} />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
      <p className="muted small">
        Ranking is based on your major, year, goals and upcoming verified dates — never on sponsorship. A high rank doesn't mean you are eligible.
      </p>
      <p>
        <Link to="/explore">Explore all {RESOURCES.length} resources →</Link>
      </p>
    </section>
  );
}
