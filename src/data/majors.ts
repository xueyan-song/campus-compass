import type { MajorGroup } from '../core/types';

export interface Major {
  id: string;
  name: string;
  group: MajorGroup;
}

// A short, editable list of common UIUC undergraduate majors.
// "group" drives matching; the first version has major-specific content
// for math, statistics and computer science. Everyone else gets general resources.
export const MAJORS: Major[] = [
  { id: 'mathematics', name: 'Mathematics', group: 'math' },
  { id: 'math-cs', name: 'Mathematics & Computer Science', group: 'math' },
  { id: 'actuarial-science', name: 'Actuarial Science', group: 'math' },
  { id: 'statistics', name: 'Statistics', group: 'stats' },
  { id: 'stats-cs', name: 'Statistics & Computer Science', group: 'stats' },
  { id: 'computer-science', name: 'Computer Science', group: 'cs' },
  { id: 'cs-plus-x', name: 'CS + X (any CS+ program)', group: 'cs' },
  { id: 'computer-engineering', name: 'Computer Engineering', group: 'engineering' },
  { id: 'electrical-engineering', name: 'Electrical Engineering', group: 'engineering' },
  { id: 'mechanical-engineering', name: 'Mechanical Engineering', group: 'engineering' },
  { id: 'other-engineering', name: 'Other Engineering', group: 'engineering' },
  { id: 'physics', name: 'Physics', group: 'sciences' },
  { id: 'chemistry', name: 'Chemistry', group: 'sciences' },
  { id: 'biology', name: 'Biology / Life Sciences', group: 'sciences' },
  { id: 'economics', name: 'Economics', group: 'social-sciences' },
  { id: 'psychology', name: 'Psychology', group: 'social-sciences' },
  { id: 'political-science', name: 'Political Science', group: 'social-sciences' },
  { id: 'accountancy', name: 'Accountancy', group: 'business' },
  { id: 'finance', name: 'Finance', group: 'business' },
  { id: 'other-business', name: 'Other Business', group: 'business' },
  { id: 'english', name: 'English / Humanities', group: 'humanities' },
  { id: 'media', name: 'Media / Journalism', group: 'humanities' },
  { id: 'fine-arts', name: 'Fine & Applied Arts', group: 'arts' },
  { id: 'aces', name: 'Agricultural / ACES programs', group: 'agriculture' },
  { id: 'undecided', name: 'Undecided / Exploratory', group: 'undecided' },
  { id: 'other', name: 'Other', group: 'other' },
];

export function majorById(id: string): Major | undefined {
  return MAJORS.find((m) => m.id === id);
}
