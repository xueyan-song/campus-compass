// Rule-based recommendation engine. Pure functions, no network, no AI.
// Same input → same output, and every result explains why it appears.
//
// Pipeline (from the product plan, section 12):
//  1. school + published filter
//  2. expired filter
//  3. explicit mismatch filter (major-specific resource, different major)
//  4. score
//  5. sort + diversify (max 2 per category in the top list)
//  6. reasons

import type { Goal, MajorGroup, Profile, Resource, Stage } from './types';
import { majorById } from '../data/majors';

export const MIN_SCORE = 35;
export const DEFAULT_LIMIT = 8;
export const MAX_PER_CATEGORY = 2;

export interface ScoreBreakdown {
  major: number; // 0 / 15 / 30
  stage: number; // 0 / 10 / 20
  goal: number; // 0 / 10 / 25
  timing: number; // 0 / 10 / 15
  source: number; // 0 / 5 / 10
}

export interface Recommendation {
  resource: Resource;
  score: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
}

const GOAL_LABEL: Record<Goal, string> = {
  research: 'research',
  flexibility: 'course flexibility',
  career: 'career',
  support: 'campus support',
};

const STAGE_LABEL: Record<Stage, string> = {
  incoming: 'incoming students',
  'first-year': 'first-year students',
  'second-year': 'second-year students',
  'upper-year': 'juniors and seniors',
  transfer: 'transfer students',
};

export function majorGroupOf(profile: Profile): MajorGroup | null {
  if (!profile.major) return null;
  return majorById(profile.major)?.group ?? 'other';
}

/** Days between two ISO dates (b - a). */
function daysBetween(a: string, b: string): number {
  const ms = Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z');
  return Math.round(ms / 86_400_000);
}

/** Next verified, day-precision window that has not ended yet. */
export function nextVerifiedWindow(resource: Resource, today: string) {
  return resource.windows
    .filter((w) => w.verified && w.date_precision === 'day')
    .filter((w) => daysBetween(today, w.end_at ?? w.start_at) >= 0)
    .sort((a, b) => a.start_at.localeCompare(b.start_at))[0];
}

export function isExpired(resource: Resource, today: string): boolean {
  if (resource.status === 'expired' || resource.status === 'archived') return true;
  // A purely date-based resource whose every window has passed is expired.
  if (resource.category === 'dates' && resource.windows.length > 0) {
    return resource.windows.every((w) => daysBetween(today, w.end_at ?? w.start_at) < 0);
  }
  return false;
}

export function isVisible(resource: Resource, today: string, schoolId = 'uiuc'): boolean {
  return resource.school_id === schoolId && resource.status === 'published' && !isExpired(resource, today);
}

/** True when a resource is specific to other majors only. */
export function isMajorMismatch(resource: Resource, group: MajorGroup | null): boolean {
  const majors = resource.audience.majors;
  if (majors.includes('*')) return false;
  if (group === null || group === 'undecided' || group === 'other') return true;
  return !majors.includes(group);
}

export function scoreResource(resource: Resource, profile: Profile, today: string): ScoreBreakdown {
  const group = majorGroupOf(profile);
  const { majors, stages, goals } = resource.audience;

  const major = majors.includes('*') ? 15 : group && majors.includes(group) ? 30 : 0;

  let stage = 0;
  if (stages.includes('*')) stage = 10;
  else if (profile.stage && stages.includes(profile.stage)) stage = 20;
  else if (!profile.stage) stage = 10; // unknown stage: neutral

  let goal = 0;
  const shared = goals.filter((g) => profile.goals.includes(g));
  if (shared.length > 0) goal = 25;
  else if (goals.length === 0 || profile.goals.length === 0) goal = 10;

  let timing = 0;
  const w = nextVerifiedWindow(resource, today);
  if (w) {
    const days = daysBetween(today, w.start_at);
    if (days <= 45) timing = 15;
    else if (days <= 120) timing = 10;
  }

  // Every published resource has at least one official source.
  // More than one independent official source scores the maximum.
  const source = resource.sources.length >= 2 ? 10 : resource.sources.length === 1 ? 5 : 0;

  return { major, stage, goal, timing, source };
}

export function total(b: ScoreBreakdown): number {
  return b.major + b.stage + b.goal + b.timing + b.source;
}

export function buildReasons(resource: Resource, profile: Profile, b: ScoreBreakdown, today: string): string[] {
  const reasons: string[] = [];
  const major = majorById(profile.major);
  if (b.major === 30 && major) reasons.push(`Relevant to your major (${major.name}).`);
  const shared = resource.audience.goals.filter((g) => profile.goals.includes(g));
  if (shared.length > 0) reasons.push(`Matches your goal: ${shared.map((g) => GOAL_LABEL[g]).join(', ')}.`);
  if (b.stage === 20 && profile.stage) reasons.push(`Especially useful for ${STAGE_LABEL[profile.stage]}.`);
  const w = nextVerifiedWindow(resource, today);
  if (w && b.timing > 0) reasons.push(`Coming up: ${w.label} on ${formatDate(w.start_at)}.`);
  if (reasons.length === 0) reasons.push('A general resource most students benefit from knowing early.');
  return reasons;
}

export function formatDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

interface RecommendOptions {
  today: string;
  limit?: number;
  hidden?: Set<string>; // completed or dismissed resource ids
}

export function recommend(resources: Resource[], profile: Profile, opts: RecommendOptions): Recommendation[] {
  const { today, limit = DEFAULT_LIMIT, hidden = new Set() } = opts;
  const group = majorGroupOf(profile);

  const scored = resources
    .filter((r) => isVisible(r, today, profile.school_id))
    .filter((r) => !isMajorMismatch(r, group))
    .filter((r) => !hidden.has(r.id))
    .map((r) => {
      const breakdown = scoreResource(r, profile, today);
      return { resource: r, breakdown, score: total(breakdown), reasons: buildReasons(r, profile, breakdown, today) };
    })
    .filter((x) => x.score >= MIN_SCORE)
    // Stable order: score desc, then id asc.
    .sort((a, b) => b.score - a.score || a.resource.id.localeCompare(b.resource.id));

  return diversify(scored, limit);
}

/** Keep at most MAX_PER_CATEGORY per category; if that leaves too few, fill from the rest. */
export function diversify<T extends { resource: Resource }>(sorted: T[], limit: number): T[] {
  const picked: T[] = [];
  const counts = new Map<string, number>();
  const skipped: T[] = [];
  for (const item of sorted) {
    if (picked.length >= limit) break;
    const c = counts.get(item.resource.category) ?? 0;
    if (c < MAX_PER_CATEGORY) {
      picked.push(item);
      counts.set(item.resource.category, c + 1);
    } else {
      skipped.push(item);
    }
  }
  for (const item of skipped) {
    if (picked.length >= limit) break;
    picked.push(item);
  }
  return picked;
}
