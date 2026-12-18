import raw from './resources.json';
import type { Resource } from '../core/types';

export const RESOURCES = raw as Resource[];

export function resourceById(id: string): Resource | undefined {
  return RESOURCES.find((r) => r.id === id);
}

export const CATEGORY_LABEL: Record<Resource['category'], string> = {
  academics: 'Academics',
  research: 'Research',
  career: 'Career',
  support: 'Support & community',
  dates: 'Key dates',
};
