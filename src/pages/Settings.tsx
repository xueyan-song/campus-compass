import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../core/useStore';
import { clearAll } from '../core/storage';
import { majorById } from '../data/majors';

export function Settings() {
  const { profile, saved } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <section className="narrow">
      <h1>Settings</h1>
      <h2>Your profile</h2>
      {profile ? (
        <p>
          {majorById(profile.major)?.name ?? 'No major selected'} · {profile.stage || 'No year selected'} ·{' '}
          {profile.goals.length ? profile.goals.join(', ') : 'No goals selected'}
        </p>
      ) : (
        <p className="muted">No profile yet.</p>
      )}
      <Link className="btn btn-secondary" to="/start">Edit profile</Link>

      <h2>Your data</h2>
      <p>{saved.length} saved item(s) on this device.</p>
      {done && <p role="status">All local data was deleted.</p>}
      {confirm ? (
        <div className="row">
          <span>Delete your profile, plan and votes from this device? This can't be undone.</span>
          <button className="btn btn-danger" onClick={() => { clearAll(); setConfirm(false); setDone(true); }}>Yes, delete</button>
          <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
        </div>
      ) : (
        <button className="btn btn-danger" onClick={() => setConfirm(true)}>Delete my local data</button>
      )}
    </section>
  );
}
