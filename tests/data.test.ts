// Content checks: every published resource must follow the rules in the product plan.
import { describe, expect, it } from 'vitest';
import Ajv from 'ajv';
import schema from '../src/data/resource.schema.json';
import { RESOURCES } from '../src/data';
import { MAJORS } from '../src/data/majors';
import { buildIcs } from '../src/core/ics';

describe('resources.json', () => {
  const validate = new Ajv({ allErrors: true }).compile(schema);

  it('matches the JSON schema', () => {
    const ok = validate(RESOURCES);
    expect(validate.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('has unique ids', () => {
    const ids = RESOURCES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every resource has an official https source with a check date', () => {
    for (const r of RESOURCES) {
      expect(r.sources.length, r.id).toBeGreaterThan(0);
      for (const s of r.sources) {
        expect(s.url.startsWith('https://'), `${r.id} ${s.url}`).toBe(true);
        expect(s.checked_at, r.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it('major groups used by resources exist', () => {
    const groups = new Set(MAJORS.map((m) => m.group));
    for (const r of RESOURCES) for (const m of r.audience.majors) if (m !== '*') expect(groups.has(m), `${r.id}: ${m}`).toBe(true);
  });

  it('never uses hype words', () => {
    for (const r of RESOURCES) {
      const text = JSON.stringify(r).toLowerCase();
      for (const w of ['guarantee', 'must-take', 'easier grade', 'approved for you']) expect(text.includes(w), `${r.id}: ${w}`).toBe(false);
    }
  });
});

describe('calendar export', () => {
  it('exports only verified future day-precision dates', () => {
    const ics = buildIcs(RESOURCES, '2026-12-18', new Date('2026-12-18T00:00:00Z'));
    expect(ics).toContain('DTSTART;VALUE=DATE:20270201');
    expect(ics).toContain('BEGIN:VCALENDAR');
    const later = buildIcs(RESOURCES, '2027-06-01', new Date('2026-12-18T00:00:00Z'));
    expect(later).not.toContain('BEGIN:VEVENT');
  });
});
