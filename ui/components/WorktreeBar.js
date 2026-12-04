// Worktree tab strip + detail bar (inside #map-wrap) and Merge Queue window (inside #side).

import { useRef, useState } from '../vendor/preact-hooks.js';
import { HUMAN } from '../../core/model.js';
import { worktreeLabel } from '../../core/merges.js';
import { colorOf, inkOf, initials, copyText, storageGet, storageSet } from '../lib/dom.js';
import { useStore } from '../store.js';
import { AgentFace, Icon, SelectWrap, Timer } from './Primitives.js';
import { html } from '../lib/html.js';

const EDITORS = {
  vscode: ['VS Code', 'vscode://file'],
  cursor: ['Cursor', 'cursor://file'],
  zed: ['Zed', 'zed://file'],
};
const DOT = { ok: 'dot-ok', info: 'dot-ok', warn: 'dot-warn', danger: 'dot-danger' };

export function WorktreeBar() {
  const store = useStore();
  const [editor, setEditor] = useState(() => storageGet('queuebox.editor', 'vscode'));

  const snap = store.worktrees;
  const st = store.view;
  const now = store.viewNow;

  if (!snap || snap.list.length < 2 || !st) {
    return html`<div class="wt-bar" id="wt-bar" hidden />`;
  }

  const rows = store.mergeRows || [];
  const byName = new Map(rows.map((r) => [r.entry.worktree, r]));
  const order = rows.filter((r) => r.entry.status === 'ready').map((r) => r.entry.worktree);
  const clashing = new Set((snap.clashes || []).flatMap((c) => [c.a, c.b]));
  const current = snap.list.find((w) => w.name === store.focusWt) || null;
  const activeEditor = Object.hasOwn(EDITORS, editor) ? editor : Object.keys(EDITORS)[0];

  return (
    html`<div class="wt-bar" id="wt-bar">
      <div class="wt-tabs" role="tablist" aria-label="Worktrees">
        <button
          type="button"
          class="wt-tab all"
          data-wt=""
          aria-pressed=${String(!store.focusWt)}
          onClick=${() => store.focus(null)}
        >
          All
        </button>
        ${snap.list.map((wt) => {
          const agents = wt.agents || [];
          const style = agents.length === 1 ? { '--ac': colorOf(st, agents[0]), '--aci': inkOf(st, agents[0]) } : undefined;
          const meta = [wt.ahead ? `↑${wt.ahead}` : '', wt.behind ? `↓${wt.behind}` : ''].filter(Boolean).join(' ');
          const pos = order.indexOf(wt.name);
          const hurt = wt.conflicts?.length
            ? `Conflicts with ${snap.base}`
            : clashing.has(wt.name)
              ? 'Conflicts with another branch'
              : '';
          const label = worktreeLabel(st, wt);
          return (
            html`<button
              key=${wt.name}
              type="button"
              class="wt-tab"
              data-wt=${wt.name}
              aria-pressed=${String(store.focusWt === wt.name)}
              style=${style}
              onClick=${() => store.focus(wt.name)}
            >
              ${agents.length ? (
                agents.slice(0, 3).map((a) => (
                  html`<span
                    key=${a}
                    class="disc"
                    style=${{ '--ac': colorOf(st, a), '--aci': inkOf(st, a) }}
                  >
                    <${AgentFace} agent=${st.agents[a]} />
                  </span>`
                ))
              ) : (
                html`<span class="disc plain">
                  <${Icon} name="branch" />
                </span>`
              )}
              <span class="wt-name">${label}</span>
              ${meta && html`<span class="wt-meta">${meta}</span>`}
              ${wt.dirty && html`<i class="wt-dirty" title="Uncommitted work" />`}
              ${hurt && (
                html`<span class="wt-conflict" title=${hurt}>
                  <${Icon} name="conflict" />
                </span>`
              )}
              ${pos >= 0 && (
                html`<span class="wt-q" title="Place in the merge queue">
                  #${pos + 1}
                </span>`
              )}
            </button>`
          );
        })}
      </div>
      ${current && (() => {
        const m = byName.get(current.name);
        const queued = m && m.entry.status === 'ready';
        return (
          html`<div class="wt-detail">
            <code
              class="wt-path"
              data-copy-path
              title="Copy the path"
              onClick=${() => copyText(current.path, 'Copied the path.')}
            >
              ${current.path}
            </code>
            <span class="wt-branch">
              <${Icon} name="branch" />
              ${current.branch || ''}
            </span>
            ${(current.add || current.del) ? (
              html`<span class="num" title=${`Lines changed against ${snap.base}`}>
                +${current.add} −${current.del}
              </span>`
            ) : null}
            ${current.lastCommit && (
              html`<span class="wt-last" title=${current.lastCommit.subject}>
                <${Timer} at=${current.lastCommit.ts} now=${now} />
              </span>`
            )}
            <span class="spacer" />
            ${!current.main && (
              queued ? (
                html`
                  <span class="wt-verdict">
                    <i class=${DOT[m.level]} />
                    ${m.verdict}
                  </span>
                  <button class="btn" type="button" data-unready onClick=${() => store.act.mergeUnready(current.name)}>
                    Unqueue
                  </button>
                `
              ) : (
                html`<button class="btn" type="button" data-ready onClick=${() => store.act.mergeReady(current)}>
                  Queue Merge
                </button>`
              )
            )}
            <button
              class="btn"
              type="button"
              data-start
              title="Start a Claude Code session here that takes the next queued work"
              onClick=${() => store.startAgent(current.name)}
            >
              Start an agent here
            </button>
            <button
              class="btn"
              type="button"
              data-copy-cd
              onClick=${() => copyText(`cd "${current.path}"`, 'Copied the cd command.')}
            >
              <${Icon} name="copy" />
              cd
            </button>
            <span class="wt-open">
              <${SelectWrap}
                id="wt-editor"
                aria-label="Editor"
                value=${activeEditor}
                onChange=${(e) => {
                  const val = e.currentTarget.value;
                  setEditor(val);
                  storageSet('queuebox.editor', val);
                }}
              >
                ${Object.entries(EDITORS).map(([k, [label]]) => (
                  html`<option key=${k} value=${k}>
                    ${label}
                  </option>`
                ))}
              <//>
              <a class="btn" href=${`${EDITORS[activeEditor][1]}${encodeURI(current.path)}`}>
                Open
              </a>
            </span>
          </div>`
        );
      })()}
    </div>`
  );
}

export function MergeQueue() {
  const store = useStore();
  const hostRef = useRef(null);
  const movingRef = useRef(false);
  const draggingRef = useRef(null);
  const [over, setOver] = useState(null); // { name, pos: 'top' | 'bottom' }

  const snap = store.worktrees;
  const st = store.view;
  const now = store.viewNow;
  const rows = store.mergeRows || [];

  if (!snap || !st || !rows.length) {
    return html`<div class="merge-host" hidden />`;
  }

  const ready = rows.filter((r) => r.entry.status === 'ready');
  const readyOrder = ready.map((r) => r.entry.worktree);

  const onGripKeyDown = (name, e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (movingRef.current) return;
    const i = readyOrder.indexOf(name);
    const to = e.key === 'ArrowUp' ? i - 1 : i + 1;
    if (to < 0 || to >= readyOrder.length) return;
    movingRef.current = true;
    store.act.mergeMove(name, to).finally(() => {
      movingRef.current = false;
      hostRef.current?.querySelector(`.mq-grip[data-name="${CSS.escape(name)}"]`)?.focus();
    });
  };

  return (
    html`<div class="merge-host" ref=${hostRef}>
      <section class="win mq" data-win="merge">
        <div class="win-head">
          <span class="disc plain">
            <${Icon} name="branch" />
          </span>
          <div class="win-name">Merge queue</div>
          <span class="win-count" title="The branch these merge into">
            ${snap.base}
          </span>
        </div>
        <ol class="mq-list">
          ${rows.map((r) => {
            const isReady = r.entry.status === 'ready';
            const i = ready.indexOf(r);
            const agent = r.entry.agent && st.agents[r.entry.agent] ? r.entry.agent : r.wt?.agents?.length === 1 ? r.wt.agents[0] : null;
            const style = agent && agent !== HUMAN ? { '--ac': colorOf(st, agent), '--aci': inkOf(st, agent) } : undefined;
            const why = r.checks
              .map((c) => `${c.text}${c.files ? `: ${c.files.slice(0, 4).join(', ')}${c.files.length > 4 ? ', …' : ''}` : ''}`)
              .join('\n');
            const draggable = isReady && ready.length > 1;
            const overCls = over?.name === r.entry.worktree ? (over.pos === 'bottom' ? ' over-bottom' : ' over-top') : '';
            const wtName = r.entry.worktree;

            return (
              html`<li
                key=${wtName}
                class=${`mq-row lvl-${isReady ? r.level : 'done'}${store.focusWt === wtName ? ' focus' : ''}${overCls}`}
                data-mq=${wtName}
                draggable=${draggable || undefined}
                style=${style}
                onClick=${(e) => {
                  if (e.target.closest('button, .mq-grip')) return;
                  store.focus(wtName);
                }}
                onDragStart=${(e) => {
                  if (!draggable) return;
                  draggingRef.current = wtName;
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', wtName);
                }}
                onDragOver=${(e) => {
                  if (!draggingRef.current || !draggable) return;
                  e.preventDefault();
                  if (draggingRef.current === wtName) {
                    setOver(null);
                    return;
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pos = e.clientY > rect.top + rect.height / 2 ? 'bottom' : 'top';
                  setOver({ name: wtName, pos });
                }}
                onDrop=${(e) => {
                  if (!draggingRef.current || !draggable) return;
                  e.preventDefault();
                  const src = draggingRef.current;
                  const order = readyOrder.filter((n) => n !== src);
                  let to = order.indexOf(wtName);
                  if (over?.name === wtName && over.pos === 'bottom') to++;
                  setOver(null);
                  draggingRef.current = null;
                  if (wtName !== src && to >= 0) store.act.mergeMove(src, to);
                }}
                onDragEnd=${() => {
                  draggingRef.current = null;
                  setOver(null);
                }}
              >
                ${draggable ? (
                  html`<button
                    class="mq-grip"
                    type="button"
                    data-name=${wtName}
                    aria-label=${`Reorder ${r.label}`}
                    title="Drag, or use the arrow keys"
                    onKeyDown=${(e) => onGripKeyDown(wtName, e)}
                  >
                    <${Icon} name="grip" />
                  </button>`
                ) : (
                  html`<span />`
                )}
                <span class="mq-pos">${isReady ? i + 1 : html`<${Icon} name="check" />`}</span>
                <span class="disc">${initials(r.label)}</span>
                <span class="mq-name" title=${r.entry.branch || wtName}>
                  ${r.label}
                </span>
                <span class="mq-verdict">
                  ${isReady ? (
                    html`
                      <i class=${DOT[r.level]} />
                      <span>${r.verdict}</span>
                    `
                  ) : (
                    html`<span>
                      Merged <${Timer} at=${r.entry.landedAt} now=${now} />
                    </span>`
                  )}
                </span>
                ${!isReady || store.replayTs ? (
                  html`<span />`
                ) : r.level === 'danger' ? (
                  html`<button class="btn sm" type="button" data-mq-act="fix" onClick=${() => store.act.askFix(wtName)}>
                    Ask To Fix
                  </button>`
                ) : r.checks.some((c) => c.action === 'rebase') ? (
                  html`<button class="btn sm" type="button" data-mq-act="rebase" onClick=${() => store.act.askRebase(wtName)}>
                    Rebase
                  </button>`
                ) : i === 0 && r.level === 'ok' ? (
                  html`<button
                    class="btn sm confirm"
                    type="button"
                    data-mq-act="merge"
                    title="Copy the merge command"
                    onClick=${() => store.act.copyMerge(wtName)}
                  >
                    Merge
                  </button>`
                ) : (
                  html`<span />`
                )}
                ${isReady && why && html`<div class="mq-why">${why}</div>`}
              </li>`
            );
          })}
        </ol>
      </section>
    </div>`
  );
}
