// Alert strip and away-digest bar under the topbar.

import { awayLine, useStore } from '../store.js';
import { Icon, Timer } from './Primitives.js';
import { html } from '../lib/html.js';

export function Alerts() {
  const store = useStore();
  const al = (store.alertList || []).filter((a) => a.kind !== 'question' && !store.isAlertDismissed(a));
  const now = store.viewNow;
  const room = typeof matchMedia === 'function' && matchMedia('(max-width: 860px)').matches ? 2 : 3;
  const shown = store.alertsOpen ? al : al.slice(0, room);
  const away = store.away && !store.replayTs ? awayLine(store.away.since) : '';

  const openAlert = (a) => {
    if (a.kind === 'stale' && a.agent) store.focusAgent(a.agent);
    if (a.block) store.select(a.block);
  };

  return (
    html`<div class=${`alerts${store.alertsOpen ? ' open' : ''}`} id="alerts" aria-live="polite">
      ${away && (
        html`<div class="alert away">
          <i class="dot-muted" />
          <span class="txt" title=${away}>
            ${away}
          </span>
          <button
            class="btn sm"
            type="button"
            data-away-replay
            onClick=${() => {
              const since = store.away.since;
              store.clearAway();
              store.timelineApi?.playFrom?.(since);
            }}
          >
            Replay
          </button>
          <button
            class="icon-btn"
            type="button"
            data-away-close
            aria-label="Dismiss"
            onClick=${() => store.clearAway()}
          >
            <${Icon} name="close" />
          </button>
        </div>`
      )}
      ${shown.map((a) => {
        const key = store.alertKey(a);
        const kind = a.severity === 'high' ? 'high' : 'warn';
        return (
          html`<div
            key=${key}
            class=${`alert ${kind}`}
            role="button"
            tabIndex=${0}
            data-alert-block=${a.block || ''}
            data-alert-agent=${a.agent || ''}
            data-alert-kind=${a.kind}
            onClick=${() => openAlert(a)}
            onKeyDown=${(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openAlert(a);
              }
            }}
          >
            <i class=${kind === 'high' ? 'dot-danger' : 'dot-warn'} />
            <span class="txt" title=${a.text}>
              ${a.text}
            </span>
            <${Timer} at=${a.ts} now=${now} />
            <button
              class="icon-btn"
              type="button"
              data-alert-dismiss=${key}
              aria-label=${`Dismiss: ${a.text}`}
              title="Dismiss"
              onClick=${(e) => {
                e.stopPropagation();
                store.dismissAlert(key);
              }}
            >
              <${Icon} name="close" />
            </button>
          </div>`
        );
      })}
      ${al.length > room && (
        html`<button class="more" type="button" data-alert-more onClick=${() => store.toggleAlertsOpen()}>
          ${store.alertsOpen ? 'Fewer' : `+${al.length - room}`}
        </button>`
      )}
    </div>`
  );
}
