// Shared declarative UI primitives: Icon, AgentFace, Timer, SelectWrap.

import { P, agentFaceIconName, initials, dur, stopwatch } from '../lib/dom.js';
import { html } from '../lib/html.js';

export function Icon({ name, cls = '' }) {
  return (
    html`<svg
      class=${`ic${cls ? ` ${cls}` : ''}`}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      dangerouslySetInnerHTML=${{ __html: P[name] || '' }}
    />`
  );
}

export function AgentFace({ agent }) {
  const ic = agentFaceIconName(agent);
  if (ic) return html`<${Icon} name=${ic} cls="face" />`;
  return html`${initials(agent?.name)}`;
}

export function Timer({ at, watch = false, warn = 0, over = 0, cls = '', now = Date.now() }) {
  const since = Number(at) || now;
  const ms = now - since;
  const state = over && ms >= over ? ' over' : warn && ms >= warn ? ' late' : '';
  return (
    html`<span
      class=${`timer${state}${cls ? ` ${cls}` : ''}`}
      data-since=${since}
      data-watch=${watch ? '' : undefined}
      data-warn=${warn ? Number(warn) : undefined}
      data-over=${over ? Number(over) : undefined}
    >
      ${watch ? stopwatch(ms) : dur(ms)}
    </span>`
  );
}

export function SelectWrap({ className = '', children, ...rest }) {
  return (
    html`<span class="solenoid-settings__select-wrap">
      <select class=${`solenoid-settings__select${className ? ` ${className}` : ''}`} ...${rest}>
        ${children}
      </select>
      <svg
        class="solenoid-settings__select-caret"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>`
  );
}
