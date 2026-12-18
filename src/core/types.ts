// Shared types for Campus Compass.
// A Resource is one reviewed, structured record — not a bookmark.

export type Category = 'academics' | 'research' | 'career' | 'support' | 'dates';
export type Stage = 'incoming' | 'first-year' | 'second-year' | 'upper-year' | 'transfer';
export type Goal = 'research' | 'flexibility' | 'career' | 'support';
export type MajorGroup =
  | 'math'
  | 'stats'
  | 'cs'
  | 'engineering'
  | 'business'
  | 'sciences'
  | 'social-sciences'
  | 'humanities'
  | 'arts'
  | 'agriculture'
  | 'undecided'
  | 'other';

export type RiskLevel = 'low' | 'medium' | 'high';
export type ResourceStatus = 'draft' | 'reviewed' | 'published' | 'expired' | 'archived';

export interface Source {
  url: string;
  publisher: string;
  checked_at: string; // ISO date, e.g. 2026-12-18
}

/** A dated window. Only verified, day-precision dates are exported to calendars. */
export interface OpportunityWindow {
  id: string;
  label: string;
  start_at: string; // ISO date (America/Chicago)
  end_at?: string;
  date_precision: 'day' | 'month' | 'term';
  verified: boolean;
}

export interface Audience {
  /** Major groups this resource is specific to. ["*"] means everyone. */
  majors: (MajorGroup | '*')[];
  /** Stages this resource is most relevant to. ["*"] means everyone. */
  stages: (Stage | '*')[];
  /** Goals this resource serves. Empty = general. */
  goals: Goal[];
}

export interface Resource {
  id: string;
  school_id: string;
  title: string;
  category: Category;
  summary: string;
  who: string;
  cost_note: string;
  timing_note: string;
  action_steps: string[];
  risk_level: RiskLevel;
  status: ResourceStatus;
  audience: Audience;
  sources: Source[];
  windows: OpportunityWindow[];
  review_due: string;
  tags: string[];
}

export interface Profile {
  school_id: string;
  major: string; // major id from majors.ts, or '' if skipped
  stage: Stage | '';
  goals: Goal[];
  created_at: string;
  schema_version: 1;
}

export type SavedState = 'saved' | 'completed';

export interface SavedItem {
  resource_id: string;
  saved_at: string;
  state: SavedState;
  completed_at?: string;
}

export interface Vote {
  known?: boolean; // did you know this before?
  useful?: boolean;
}
