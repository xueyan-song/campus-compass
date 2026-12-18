// Anonymous event counting via GoatCounter (only if configured in config.ts).
// No cookies, no profile data, no free text is ever sent.
import { GOATCOUNTER_CODE } from '../config';

export type EventName =
  | 'onboarding_start'
  | 'profile_complete'
  | 'onboarding_skip'
  | 'resource_view'
  | 'source_click'
  | 'save'
  | 'mark_complete'
  | 'novelty_vote'
  | 'useful_vote'
  | 'report_issue'
  | 'calendar_export'
  | 'return_visit';

declare global {
  interface Window {
    goatcounter?: { count: (o: { path: string; title?: string; event?: boolean }) => void; no_onload?: boolean };
  }
}

let loaded = false;

export function initAnalytics() {
  if (!GOATCOUNTER_CODE || loaded) return;
  loaded = true;
  window.goatcounter = { ...(window.goatcounter ?? {}), no_onload: true } as Window['goatcounter'];
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  document.head.appendChild(s);
}

export function trackPage(path: string) {
  if (!GOATCOUNTER_CODE) return;
  setTimeout(() => window.goatcounter?.count?.({ path }), 0);
}

/** e.g. track('save', 'netmath') → counted as event "save/netmath". */
export function track(event: EventName, detail?: string) {
  if (!GOATCOUNTER_CODE) return;
  const path = detail ? `${event}/${detail}` : event;
  setTimeout(() => window.goatcounter?.count?.({ path, title: event, event: true }), 0);
}
