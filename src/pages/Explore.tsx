import { useMemo, useState } from 'react';
import { CATEGORY_LABEL, RESOURCES } from '../data';
import { isVisible } from '../core/ruleEngine';
import { todayChicago } from '../core/today';
import { useStore } from '../core/useStore';
import { ResourceCard } from '../components/ResourceCard';
import type { Category, Goal } from '../core/types';

const CATS: (Category | 'all')[] = ['all', 'academics', 'research', 'career', 'support', 'dates'];
const GOALS: { id: Goal | ''; label: string }[] = [
  { id: '', label: 'Any goal' },
  { id: 'research', label: 'Research' },
  { id: 'flexibility', label: 'Course flexibility' },
  { id: 'career', label: 'Career' },
  { id: 'support', label: 'Campus support' },
];

export function Explore() {
  const { isSaved, toggleSave } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [goal, setGoal] = useState<Goal | ''>('');
  const today = todayChicago();

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return RESOURCES.filter((r) => isVisible(r, today))
      .filter((r) => cat === 'all' || r.category === cat)
      .filter((r) => !goal || r.audience.goals.includes(goal))
      .filter((r) => !term || [r.title, r.summary, ...r.tags].join(' ').toLowerCase().includes(term))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [q, cat, goal, today]);

  return (
    <section>
      <h1>Explore resources</h1>
      <div className="filters">
        <label className="sr-only" htmlFor="search">Search resources</label>
        <input id="search" type="search" placeholder="Search, e.g. tutoring, research, resume" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr-only" htmlFor="goal">Goal</label>
        <select id="goal" value={goal} onChange={(e) => setGoal(e.target.value as Goal | '')}>
          {GOALS.map((g) => (
            <option key={g.id} value={g.id}>{g.label}</option>
          ))}
        </select>
      </div>
      <div className="tabs" role="tablist" aria-label="Category">
        {CATS.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} className={`tab ${cat === c ? 'tab-on' : ''}`} onClick={() => setCat(c)}>
            {c === 'all' ? 'All' : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      <p className="muted small" aria-live="polite">{list.length} resources</p>
      {list.length === 0 ? (
        <div className="empty">
          <p>No exact match. Try broader filters or a different word.</p>
          <button className="btn btn-ghost" onClick={() => { setQ(''); setCat('all'); setGoal(''); }}>Clear filters</button>
        </div>
      ) : (
        <div className="cards">
          {list.map((r) => (
            <ResourceCard key={r.id} resource={r} saved={isSaved(r.id)} onToggleSave={() => toggleSave(r.id)} />
          ))}
        </div>
      )}
    </section>
  );
}
