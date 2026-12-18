import { describe, expect, it } from 'vitest';
import { recommend, scoreResource, total, isExpired, diversify, MAX_PER_CATEGORY } from '../src/core/ruleEngine';
import { RESOURCES } from '../src/data';
import type { Profile, Resource } from '../src/core/types';

const TODAY = '2026-12-18';
const profile = (p: Partial<Profile>): Profile => ({ school_id: 'uiuc', major: '', stage: '', goals: [], created_at: '', schema_version: 1, ...p });

const base: Resource = {
  id: 'x', school_id: 'uiuc', title: 'X', category: 'academics', summary: '', who: '', cost_note: '', timing_note: '',
  action_steps: ['a'], risk_level: 'low', status: 'published',
  audience: { majors: ['*'], stages: ['*'], goals: [] },
  sources: [{ url: 'https://illinois.edu', publisher: 'p', checked_at: TODAY }], windows: [], review_due: '2027-01-01', tags: [],
};
const mk = (over: Partial<Resource>): Resource => ({ ...base, ...over });

describe('recommend', () => {
  it('puts NetMath near the top for a math first-year who wants course flexibility', () => {
    const recs = recommend(RESOURCES, profile({ major: 'mathematics', stage: 'first-year', goals: ['flexibility'] }), { today: TODAY });
    const ids = recs.slice(0, 3).map((r) => r.resource.id);
    expect(ids).toContain('netmath');
    const nm = recs.find((r) => r.resource.id === 'netmath')!;
    expect(nm.breakdown.major).toBe(30);
    expect(nm.breakdown.goal).toBe(25);
    expect(nm.breakdown.timing).toBe(0); // no verified date → no urgency points
    expect(nm.reasons.join(' ')).toMatch(/Mathematics/);
  });

  it('is reproducible for the same input', () => {
    const p = profile({ major: 'statistics', stage: 'incoming', goals: ['research', 'career'] });
    const a = recommend(RESOURCES, p, { today: TODAY }).map((r) => r.resource.id);
    const b = recommend(RESOURCES, p, { today: TODAY }).map((r) => r.resource.id);
    expect(a).toEqual(b);
  });

  it('gives only general resources when major is unknown or skipped', () => {
    for (const major of ['', 'undecided', 'other']) {
      const recs = recommend(RESOURCES, profile({ major }), { today: TODAY });
      expect(recs.length).toBeGreaterThan(0);
      for (const r of recs) expect(r.resource.audience.majors).toContain('*');
    }
  });

  it('excludes major-specific resources for other majors', () => {
    const recs = recommend(RESOURCES, profile({ major: 'english', goals: ['research'] }), { today: TODAY });
    expect(recs.map((r) => r.resource.id)).not.toContain('illinois-math-lab');
  });

  it('never returns expired, unpublished or other-school resources', () => {
    const list = [
      mk({ id: 'ok' }),
      mk({ id: 'draft', status: 'draft' }),
      mk({ id: 'other-school', school_id: 'mit' }),
      mk({ id: 'past', category: 'dates', windows: [{ id: 'w', label: 'w', start_at: '2026-01-01', date_precision: 'day', verified: true }] }),
    ];
    const ids = recommend(list, profile({}), { today: TODAY }).map((r) => r.resource.id);
    expect(ids).toEqual(['ok']);
  });

  it('gives timing points only for verified day-precision dates', () => {
    const soon = { id: 'w', label: 'soon', start_at: '2027-01-10', date_precision: 'day' as const, verified: true };
    expect(scoreResource(mk({ windows: [soon] }), profile({}), TODAY).timing).toBe(15);
    expect(scoreResource(mk({ windows: [{ ...soon, verified: false }] }), profile({}), TODAY).timing).toBe(0);
    expect(scoreResource(mk({ windows: [{ ...soon, date_precision: 'month' }] }), profile({}), TODAY).timing).toBe(0);
  });

  it('hides completed resources and respects the limit', () => {
    const p = profile({ major: 'mathematics', goals: ['flexibility'] });
    const recs = recommend(RESOURCES, p, { today: TODAY, hidden: new Set(['netmath']), limit: 5 });
    expect(recs.length).toBeLessThanOrEqual(5);
    expect(recs.map((r) => r.resource.id)).not.toContain('netmath');
  });

  it('keeps scores between 0 and 100 and above the threshold', () => {
    const recs = recommend(RESOURCES, profile({ major: 'computer-science', stage: 'transfer', goals: ['career', 'support', 'research'] }), { today: TODAY });
    for (const r of recs) {
      expect(r.score).toBe(total(r.breakdown));
      expect(r.score).toBeGreaterThanOrEqual(35);
      expect(r.score).toBeLessThanOrEqual(100);
    }
  });

  it('returns an empty list when nothing qualifies', () => {
    expect(recommend([], profile({}), { today: TODAY })).toEqual([]);
  });
});

describe('diversify', () => {
  it('limits each category in the top list, then fills from the rest', () => {
    const items = ['a', 'b', 'c', 'd'].map((id) => ({ resource: mk({ id, category: 'academics' }) }));
    items.push({ resource: mk({ id: 'r', category: 'research' }) });
    const out = diversify(items, 3).map((x) => x.resource.id);
    expect(out.slice(0, MAX_PER_CATEGORY + 1)).toEqual(['a', 'b', 'r']);
    expect(diversify(items, 5)).toHaveLength(5);
  });
});

describe('isExpired', () => {
  it('archives a dates resource only after its last window', () => {
    const r = mk({ category: 'dates', windows: [{ id: 'w', label: 'w', start_at: '2026-12-01', end_at: '2026-12-20', date_precision: 'day', verified: true }] });
    expect(isExpired(r, TODAY)).toBe(false);
    expect(isExpired(r, '2026-12-21')).toBe(true);
  });
});
