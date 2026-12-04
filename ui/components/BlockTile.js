// Declarative BlockTile (used in Map slots AND Up Next / Human / Agent trays) + BlockSocket.
// Uses a lightweight FLIP rect registry so moving a tile between map and tray glides smoothly.

import { useLayoutEffect, useRef } from '../vendor/preact-hooks.js';
import { blockMeta, itemCounts, heat, recentToucher, footprints, isStale, presence } from '../../core/model.js';
import { agentsInBlock, changesByBlock } from '../../core/merges.js';
import { colorOf, inkOf } from '../lib/dom.js';
import { useStore } from '../store.js';
import { AgentFace, Icon, Timer } from './Primitives.js';
import { html } from '../lib/html.js';

const HOUR = 3600_000;

// Module-level last known rect per blockId for FLIP transitions when a tile mounts in a new container.
const lastRects = new Map();

export function isBlockActive(st, id, now, selected, wtEntry) {
  const b = st.blocks[id];
  if (!b) return false;
  if (b.holder || b.queued || b.frozen || wtEntry || selected === id) return true;
  if (b.test && !b.test.ok && now - b.test.ts < 6 * HOUR) return true;
  const last = b.touches[b.touches.length - 1];
  if (last && now - last.ts < 30 * 60_000) return true;
  const c = itemCounts(st, id);
  return c.bug + c.decision + c.question > 0;
}

export function BlockTile({ id, inTray = false, order, onContextMenu }) {
  const store = useStore();
  const ref = useRef(null);

  const st = store.view;
  const now = store.viewNow;
  const b = st?.blocks?.[id];
  const meta = blockMeta(st, id) || { name: id };

  // Capture rect on unmount/update and run FLIP if moved between map and tray.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prev = lastRects.get(id);
    const cur = el.getBoundingClientRect();
    if (
      prev &&
      prev.inTray !== inTray &&
      prev.rect.width &&
      cur.width &&
      !store.replayTs &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const z = el.closest('.map') ? store.mapApi?.zoom || 1 : 1;
      const dx = (prev.rect.left - cur.left) / z;
      const dy = (prev.rect.top - cur.top) / z;
      if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) {
        el.style.zIndex = '20';
        const anim = el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${prev.rect.width / cur.width}, ${prev.rect.height / cur.height})`, transformOrigin: '0 0' },
            { transform: 'none', transformOrigin: '0 0' },
          ],
          { duration: 560, easing: 'cubic-bezier(.2,.75,.15,1)' },
        );
        anim.onfinish = anim.oncancel = () => {
          el.style.zIndex = '';
        };
        store.tethersApi?.follow?.(620);
      }
    }
    return () => {
      if (ref.current) {
        lastRects.set(id, { rect: ref.current.getBoundingClientRect(), inTray });
      }
    };
  }, [id, inTray]);

  if (!b) return null;

  const lens = store.lens;
  const q = store.search;
  const c = itemCounts(st, id);
  const hv = heat(b, now);
  const wtEntry = store.wtIndex?.byBlock?.get(id);
  const trespass = (store.alertList || []).some((a) => (a.kind === 'trespass' || a.kind === 'frozen') && a.block === id);
  const clash = !!(wtEntry && (wtEntry.conflict || wtEntry.clash));
  const changes = lens === 'changes' && !store.replayTs ? changesByBlock(st, store.worktrees) : null;
  const chg = changes?.get(id) || null;
  const watchers = Object.keys(b.watchers || {});

  const toucher = recentToucher(b, now, HOUR);
  const feet = lens === 'heat' ? footprints(b, now, 45 * 60_000).slice(0, 4) : [];
  const last = b.touches[b.touches.length - 1];
  const pulsing = !!(last && now - last.ts < 3 * 60_000 && last.agent && presence(st, last.agent, now) === 'working');

  const focusBlocks = store.focusWt ? store.wtIndex?.byTree?.get(store.focusWt) : null;
  const focusTree = store.focusWt ? store.worktrees?.list.find((w) => w.name === store.focusWt) : null;

  let lv = 0;
  let lc = '';
  if (lens === 'heat' && toucher) {
    lv = hv >= 2 ? 36 : hv >= 0.8 ? 26 : hv > 0.15 ? 16 : 0;
    lc = colorOf(st, toucher);
  }
  if (focusBlocks?.has(id) && focusTree?.agents?.length) {
    const who = agentsInBlock(st, focusTree, id);
    lc = who.length === 1 ? colorOf(st, who[0]) : 'var(--text-dim)';
    lv = 26;
  }

  const matched = q ? q.matches.has(id) : false;
  const inFocus = focusBlocks ? focusBlocks.has(id) : true;
  const dim = (!!q && !matched) || !inFocus;
  const exactMatch = !!q && matched && q.exact;

  const cls = [
    'tile',
    lv > 0 && 'tinted',
    b.frozen && 'frozen',
    (trespass || clash) && 'conflict',
    store.selected === id && 'selected',
    dim && 'dim',
    exactMatch && 'match',
    lens === 'changes' && !chg && 'unchanged',
  ]
    .filter(Boolean)
    .join(' ');

  const style = {
    '--feet': String(feet.length),
    '--tc': toucher && lens === 'heat' ? colorOf(st, toucher) : 'var(--text-muted)',
    '--lv': `${Math.round(lv)}%`,
    '--lc': lc || 'var(--surface)',
    ...(order !== undefined ? { order } : {}),
  };

  return (
    html`<div
      ref=${ref}
      class=${cls}
      data-block=${id}
      tabIndex=${0}
      role="button"
      title=${meta.name}
      style=${style}
      onContextMenu=${(e) => {
        if (onContextMenu) {
          e.preventDefault();
          onContextMenu(id, e.clientX, e.clientY, e.currentTarget);
        }
      }}
      onKeyDown=${(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          store.select(id);
        } else if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
          if (onContextMenu) {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            onContextMenu(id, r.left + 8, r.bottom + 4, e.currentTarget);
          }
        }
      }}
    >
      <div class="tile-name">${meta.name}</div>
      <div class="tile-badges">
        ${trespass && (
          html`<span class="badge danger" title="Edited by an agent that hasn't reserved it">
            <${Icon} name="conflict" />
          </span>`
        )}
        ${clash ? (
          html`<span class="badge danger" title="Will conflict at merge">
            <${Icon} name="branch" />
            ${wtEntry.trees.length}
          </span>`
        ) : wtEntry && wtEntry.trees.length >= 2 ? (
          html`<span class="badge" title="Changed in several worktrees">
            <${Icon} name="branch" />
            ${wtEntry.trees.length}
          </span>`
        ) : null}
        ${b.test && !b.test.ok && now - b.test.ts < 6 * HOUR && (
          html`<span class="badge danger" title="Tests fail">
            <${Icon} name="cross" />
          </span>`
        )}
        ${c.bug > 0 && (
          html`<span class="badge danger" title="Open bugs">
            <${Icon} name="bug" />
            ${c.bug}
          </span>`
        )}
        ${c.decision + c.question > 0 && (
          html`<span class="badge you" title="Your call">
            <${Icon} name="decision" />
            ${c.decision + c.question}
          </span>`
        )}
        ${c.task > 0 && (
          html`<span class="badge" title="Open tasks">
            <${Icon} name="task" />
            ${c.task}
          </span>`
        )}
        ${b.frozen && (
          html`<span class="badge" title="Frozen">
            <${Icon} name="lock" />
          </span>`
        )}
        ${watchers.length > 0 && (
          html`<span class="badge" title="Watched">
            <${Icon} name="eye" />
            ${watchers.length}
          </span>`
        )}
        ${chg && (
          html`
            <span class="badge chg-total">
              +${chg.add} −${chg.del}
            </span>
            ${chg.overlap.length > 0 && (
              html`<span class="badge danger">
                ${chg.overlap.length} ${chg.overlap.length === 1 ? 'file overlaps' : 'files overlap'}
              </span>`
            )}
          `
        )}
        ${inTray && b.holder && html`<${Timer} at=${b.since} warn=${2 * HOUR} cls="badge" now=${now} />`}
        ${inTray && !b.holder && b.queued && html`<${Timer} at=${b.queued.ts} cls="badge" now=${now} />`}
      </div>
      <div class="feet">
        ${feet.map((a) => (
          html`<i
            key=${a}
            style=${{ '--fc': colorOf(st, a), '--fci': inkOf(st, a) }}
            title="Passed through"
          >
            <${AgentFace} agent=${st.agents[a]} />
          </i>`
        ))}
      </div>
      <span class="pulse" hidden=${!pulsing} />
      ${lens === 'changes' && chg && (
        html`<div class=${`chg-bar${chg.overlap.length ? ' overlap' : ''}`} aria-hidden="true">
          ${chg.agents.map((a, idx) => (
            html`<i
              key=${a.agent || idx}
              class=${`seg ${a.stage}`}
              style=${{ flexGrow: Math.max(1, a.add + a.del), '--sc': a.agent ? colorOf(st, a.agent) : 'var(--text-dim)' }}
            />`
          ))}
        </div>`
      )}
    </div>`
  );
}

export function BlockSocket({ id }) {
  const store = useStore();
  const st = store.view;
  const now = store.viewNow;
  const b = st?.blocks?.[id];
  const meta = blockMeta(st, id) || { name: id };
  if (!b) return null;

  const away = !!(b.holder || b.queued?.whole);
  const a = b.holder ? st.agents[b.holder] : null;
  const stale = b.holder ? isStale(st, b.holder, now) : false;

  const cls = [
    'socket',
    b.holder ? 'held' : away ? 'queued' : '',
    stale && 'stale',
    store.selected === id && 'selected',
  ]
    .filter(Boolean)
    .join(' ');

  const style = b.holder
    ? { '--sc': colorOf(st, b.holder), '--sci': inkOf(st, b.holder) }
    : undefined;

  return (
    html`<div
      class=${cls}
      data-socket=${id}
      hidden=${!away}
      title=${b.holder ? 'Reserved' : 'Up next'}
      style=${style}
      onClick=${() => store.select(id)}
    >
      <div class="sk-name">${meta.name}</div>
      <div class="sk-foot">
        <span class="sk-who">
          ${b.holder ? (
            html`
              <span class="dot">
                <${AgentFace} agent=${a} />
              </span>
              <span class="sk-agent">${a?.name || ''}</span>
            `
          ) : (
            html`<span class="sk-agent">Next</span>`
          )}
        </span>
        <span class="sk-time">
          ${b.holder ? (
            html`<${Timer} at=${b.since} warn=${2 * HOUR} now=${now} />`
          ) : b.queued ? (
            html`<${Timer} at=${b.queued.ts} now=${now} />`
          ) : null}
        </span>
      </div>
    </div>`
  );
}
