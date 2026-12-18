import type { RiskLevel } from '../core/types';

/** Status uses text + icon, never color alone. */
export function RiskBadge({ level }: { level: RiskLevel }) {
  if (level === 'high') return <span className="pill pill-warn">⚠ Confirm with office</span>;
  if (level === 'medium') return <span className="pill pill-info">ⓘ Check dates & rules</span>;
  return null;
}
