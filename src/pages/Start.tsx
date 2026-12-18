import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Goal, Profile, Stage } from '../core/types';
import { MAJORS, majorById } from '../data/majors';
import { loadProfile, saveProfile } from '../core/storage';
import { track } from '../core/analytics';

const STAGES: { id: Stage; label: string }[] = [
  { id: 'incoming', label: 'Incoming student' },
  { id: 'first-year', label: 'First-year' },
  { id: 'second-year', label: 'Second-year' },
  { id: 'upper-year', label: 'Junior / Senior' },
  { id: 'transfer', label: 'Transfer student' },
];

const GOALS: { id: Goal; label: string; hint: string }[] = [
  { id: 'research', label: 'Research', hint: 'Work with faculty, join a lab' },
  { id: 'flexibility', label: 'Course flexibility', hint: 'Plan courses, earn credit, avoid surprises' },
  { id: 'career', label: 'Career', hint: 'Internships, resumes, jobs' },
  { id: 'support', label: 'Campus support', hint: 'Tutoring, wellbeing, money, community' },
];

export function Start() {
  const navigate = useNavigate();
  const existing = useMemo(() => loadProfile(), []);
  const [step, setStep] = useState<1 | 2>(1);
  const [stage, setStage] = useState<Stage | ''>(existing?.stage ?? '');
  const [major, setMajor] = useState(existing?.major ?? '');
  const [query, setQuery] = useState(majorById(existing?.major ?? '')?.name ?? '');
  const [goals, setGoals] = useState<Goal[]>(existing?.goals ?? []);
  const [error, setError] = useState('');

  useEffect(() => track('onboarding_start'), []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || majorById(major)?.name === query) return [];
    return MAJORS.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 6);
  }, [query, major]);

  const toggleGoal = (g: Goal) => {
    setGoals((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : cur.length >= 3 ? cur : [...cur, g]));
  };

  const finish = (skipped: boolean) => {
    const profile: Profile = {
      school_id: 'uiuc',
      major,
      stage,
      goals,
      created_at: existing?.created_at ?? new Date().toISOString(),
      schema_version: 1,
    };
    if (!saveProfile(profile)) {
      setError("We couldn't save your profile in this browser, but you can still see your guide.");
    }
    track(skipped ? 'onboarding_skip' : 'profile_complete');
    navigate('/dashboard', { state: { profile } });
  };

  return (
    <section className="narrow">
      <p className="eyebrow">Build your guide · Step {step} of 2</p>
      <p className="muted">School: University of Illinois Urbana-Champaign (pilot)</p>

      {step === 1 && (
        <>
          <h1>Where are you right now?</h1>
          <fieldset className="choices">
            <legend>Year</legend>
            <div className="chips">
              {STAGES.map((s) => (
                <button key={s.id} className={`chip ${stage === s.id ? 'chip-on' : ''}`} aria-pressed={stage === s.id} onClick={() => setStage(stage === s.id ? '' : s.id)}>
                  {s.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="major">Major (or intended major)</label>
            <input
              id="major"
              type="text"
              autoComplete="off"
              placeholder="Start typing, e.g. Mathematics"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setMajor('');
              }}
            />
            {matches.length > 0 && (
              <ul className="suggest" role="listbox" aria-label="Major suggestions">
                {matches.map((m) => (
                  <li key={m.id}>
                    <button
                      role="option"
                      aria-selected={major === m.id}
                      onClick={() => {
                        setMajor(m.id);
                        setQuery(m.name);
                      }}
                    >
                      {m.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="chips small-chips">
              <button className={`chip ${major === 'undecided' ? 'chip-on' : ''}`} onClick={() => { setMajor('undecided'); setQuery('Undecided / Exploratory'); }}>
                Undecided
              </button>
              <button className={`chip ${major === 'other' ? 'chip-on' : ''}`} onClick={() => { setMajor('other'); setQuery('Other'); }}>
                Not listed
              </button>
            </div>
            {query && !major && matches.length === 0 && <p className="muted small">Not in the list? Choose "Not listed" — you'll get general resources.</p>}
          </div>

          <div className="row">
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              Next
            </button>
            <button className="btn btn-ghost" onClick={() => finish(true)}>
              Skip
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h1>What do you want help with?</h1>
          <p className="muted">Choose up to 3. You can change this later.</p>
          <div className="goal-grid">
            {GOALS.map((g) => (
              <button key={g.id} className={`goal ${goals.includes(g.id) ? 'goal-on' : ''}`} aria-pressed={goals.includes(g.id)} onClick={() => toggleGoal(g.id)}>
                <strong>{g.label}</strong>
                <span>{g.hint}</span>
              </button>
            ))}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            <button className="btn btn-primary" onClick={() => finish(false)}>
              See my guide
            </button>
            <button className="btn btn-ghost" onClick={() => setStep(1)}>
              Back
            </button>
          </div>
        </>
      )}
      <p className="muted small privacy-note">
        Your answers stay on this device. We never ask for your name, UIN, grades or visa status.
      </p>
    </section>
  );
}
