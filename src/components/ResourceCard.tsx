import { Link } from 'react-router-dom';
import type { Resource } from '../core/types';
import { CATEGORY_LABEL } from '../data';
import { RiskBadge } from './Badges';

interface Props {
  resource: Resource;
  index?: number;
  reasons?: string[];
  saved: boolean;
  onToggleSave: () => void;
}

export function ResourceCard({ resource, index, reasons, saved, onToggleSave }: Props) {
  return (
    <article className="card">
      <div className="card-meta">
        {index !== undefined && <span className="card-index">{String(index + 1).padStart(2, '0')}</span>}
        <span className="pill">{CATEGORY_LABEL[resource.category]}</span>
        <RiskBadge level={resource.risk_level} />
      </div>
      <h3 className="card-title">
        <Link to={`/resource/${resource.id}`}>{resource.title}</Link>
      </h3>
      <p className="card-summary">{resource.summary}</p>
      {reasons && reasons.length > 0 && (
        <p className="card-why">
          <strong>Why you're seeing this: </strong>
          {reasons.join(' ')}
        </p>
      )}
      <div className="card-actions">
        <Link className="btn btn-secondary" to={`/resource/${resource.id}`}>
          Details
        </Link>
        <button className={`btn ${saved ? 'btn-saved' : 'btn-ghost'}`} onClick={onToggleSave} aria-pressed={saved}>
          {saved ? '✓ Saved' : 'Save'}
        </button>
      </div>
    </article>
  );
}
