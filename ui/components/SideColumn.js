// Side column: Needs You, Up Next, Human (Yours), MergeQueue, Agent Windows, and side-empty.

import { useEffect, useState } from '../vendor/preact-hooks.js';
import {
  HUMAN,
  activityOf,
  agentName,
  blockMeta,
  blockedItems,
  clock,
  isIdleFree,
  openQuestions,
  presence,
  presenceSince,
  queueEntries,
  queuePlan,
  readsSoon,
} from '../../core/model.js';
import { colorOf, dur, esc, inkOf, trimPaths } from '../lib/dom.js';
import { isNow, store, useStore } from '../store.js';
import { BlockTile } from './BlockTile.js';
import { itemHtml } from './Popover.js';
import { AgentFace, Icon, SelectWrap, Timer } from './Primitives.js';
import { MergeQueue } from './WorktreeBar.js';
import { html } from '../lib/html.js';

const RANK = { question: 0, permission: 0, review: 1, working: 2, quiet: 2, blocked: 3, stale: 4, idle: 5, done: 6, gone: 7 };
const WORD = { working: 'Working', question: 'Question', permission: 'Permission', review: 'Review', blocked: 'Blocked', quiet: 'Quiet', stale: 'Gone quiet', idle: 'Idle', done: 'Done', gone: 'Left' };
const MIN = 60_000;
const QUIET_MS = 5 * MIN;
const SUB_FADE = 4 * MIN;
const ROSTER_AT = 5;
const QUEUE_SHOWN = 3;
const LINED_SHOWN = 5;
const APPLIED_SHOWN_MS = 10 * MIN;

export function agentState(st, a, now) {
  let p = presence(st, a.id, now);
  let since = presenceSince(st, a.id, now);
  if (p === 'waiting') p = openQuestions(st, a.id).length ? 'question' : 'permission';
  if (p === 'review') p = 'idle';
  if (p === 'working' && now - a.lastSeen > QUIET_MS) {
    p = 'quiet';
    since = a.lastSeen;
  }
  return { p, since };
}

function feedLines(st, events, now, n) {
  const out = [];
  for (let i = events.length - 1; i >= 0 && out.length < n; i--) {
    const e = events[i];
    if (e.ts > now) continue;
    const line = feedLine(st, e);
    if (!line) continue;
    const prev = out[out.length - 1];
    if (prev && prev.k === line.k && prev.text === line.text) continue;
    out.push(line);
  }
  return out;
}

function feedLine(st, e) {
  const name = (id) => blockMeta(st, id)?.name || id;
  switch (e.type) {
    case 'block.reserve':
      return { ts: e.ts, k: 'reserve', icon: e.mode === 'watch' ? 'eye' : 'reserve', text: `${e.mode === 'watch' ? 'Watching' : 'Took'} ${name(e.block)}${typeof e.agent === 'string' && e.agent !== e.by ? ` from ${agentName(st, e.by)}` : ''}` };
    case 'block.release':
      return { ts: e.ts, k: 'release', icon: 'release', text: `${e.outcome === 'landed' ? 'Landed' : 'Released'} ${name(e.block)}` };
    case 'touch':
      if (e.op === 'run') return { ts: e.ts, k: 'run', icon: 'run', text: e.cmd || 'Ran a command' };
      return { ts: e.ts, k: 'edit', icon: e.op === 'read' ? 'file' : 'edit', text: (e.files || []).map((f) => f.split('/').pop()).join(', ') };
    case 'test':
      return { ts: e.ts, k: e.ok ? 'test-ok' : 'test-fail', icon: e.ok ? 'check' : 'cross', text: e.summary || (e.ok ? 'Tests pass' : 'Tests fail') };
    case 'item.add':
      return { ts: e.ts, k: e.item.kind === 'question' ? 'ask' : e.item.kind === 'bug' ? 'bug' : 'task', icon: e.item.kind === 'question' ? 'question' : e.item.kind === 'bug' ? 'bug' : 'task', text: e.item.title };
    case 'item.update':
      if (e.answer) return { ts: e.ts, k: 'ask', icon: 'question', text: e.answer };
      return e.status === 'done' ? { ts: e.ts, k: 'task', icon: 'done', text: st.items[e.item]?.title || e.item } : null;
    case 'merge.ready':
      return { ts: e.ts, k: 'release', icon: 'branch', text: 'Ready to merge' };
    case 'note':
      return { ts: e.ts, k: 'note', icon: 'note', text: e.text };
    case 'msg':
      return e.auto ? null : { ts: e.ts, k: 'note', icon: 'mail', text: e.text };
    case 'agent.join':
      return { ts: e.ts, k: 'join', icon: 'join', text: 'Joined' };
    case 'agent.leave':
      return { ts: e.ts, k: 'join', icon: 'join', text: 'Left' };
    default:
      return null;
  }
}

function evenOutPlan(st, now) {
  const free = Object.values(st.agents).filter((a) => a.id !== HUMAN && !a.leftAt && isIdleFree(st, a.id, now));
  if (!free.length) return [];
  const busy = Object.values(st.agents)
    .filter((a) => a.id !== HUMAN && !a.leftAt && !free.includes(a))
    .map((a) => ({
      agent: a,
      lined: Object.values(st.items).filter((it) => it.assignee === a.id && (it.status === 'open' || it.status === 'blocked')),
    }))
    .filter((x) => x.lined.length > 0)
    .sort((a, b) => b.lined.length - a.lined.length);
  const moves = [];
  for (const to of free) {
    const src = busy.find((b) => b.lined.length > 0);
    if (!src) break;
    const item = src.lined.pop();
    moves.push({ item, from: src.agent.id, to: to.id });
  }
  return moves;
}

export function SideColumn({ onTileMenu }) {
  const s = useStore();
  const [openDetails, setOpenDetails] = useState(() => new Set());
  const st = s.view;
  const now = s.viewNow;

  if (!st) return html`<aside class="side" id="side" aria-label="Agents" />`;

  const visibleAgents = Object.values(st.agents)
    .filter(
      (a) =>
        a.id !== HUMAN &&
        (a.held.length || (!a.leftAt ? now - a.lastSeen < 6 * 3600_000 : a.joinedAt && now - a.leftAt < 10 * MIN)),
    )
    .map((a) => ({ a, ...agentState(st, a, now) }))
    .sort((x, y) => (RANK[x.p] ?? 9) - (RANK[y.p] ?? 9) || (x.a.joinedAt || 0) - (y.a.joinedAt || 0));

  const activeAgentIds = visibleAgents
    .filter((x) => !x.a.leftAt && x.p !== 'stale' && x.p !== 'gone')
    .map((x) => x.a.id);

  const roster = visibleAgents.length >= ROSTER_AT;
  const human = st.agents[HUMAN];

  const openMessage = (agentId) => {
    setOpenDetails((prev) => {
      const next = new Set(prev);
      next.add(agentId);
      return next;
    });
    setTimeout(() => {
      document.getElementById(`msg-${agentId}`)?.focus();
    }, 20);
  };

  const readLast = (anchor, agentId) => {
    const a = st.agents[agentId];
    if (!a?.last) return;
    store.openPopover({
      key: `l:${agentId}`,
      trackedKey: `l:${agentId}`,
      anchor,
      title: `${a.name} said`,
      body: a.last,
      actions: [],
      closeLabel: 'Close',
    });
  };

  return (
    html`<aside class=${`side${roster ? ' roster' : ''}`} id="side" aria-label="Agents">
      <${NeedsYou}
        st=${st}
        now=${now}
        visibleAgents=${visibleAgents}
        onReadLast=${readLast}
        onOpenMessage=${openMessage}
      />
      <${UpNextWindow} st=${st} now=${now} visibleAgents=${visibleAgents} onTileMenu=${onTileMenu} />
      <section
        class="win you"
        data-win="human"
        hidden=${!human?.held?.length}
        style=${{ '--ac': 'var(--human)', '--aci': 'var(--slot-gray-ink)' }}
      >
        <div class="win-head">
          <span class="disc">
            <${AgentFace} agent=${human} />
          </span>
          <div class="win-name">${human?.name || 'You'}</div>
        </div>
        <div class="win-body">
          <div class="tray" data-label="Yours, agents stay out">
            ${(human?.held || [])
              .slice()
              .sort((a, b) => (st.blocks[a]?.since || 0) - (st.blocks[b]?.since || 0))
              .map((bid) => (
                html`<${BlockTile} key=${bid} id=${bid} inTray onContextMenu=${onTileMenu} />`
              ))}
          </div>
        </div>
      </section>
      <${MergeQueue} />
      <div class="agents">
        ${visibleAgents.map(({ a, p, since }) => (
          html`<${AgentWindow}
            key=${a.id}
            a=${a}
            p=${p}
            since=${since}
            st=${st}
            now=${now}
            activeAgentIds=${activeAgentIds}
            isOpen=${openDetails.has(a.id)}
            onToggleOpen=${() =>
              setOpenDetails((prev) => {
                const next = new Set(prev);
                if (next.has(a.id)) next.delete(a.id);
                else next.add(a.id);
                return next;
              })}
            onReadLast=${readLast}
            onOpenMessage=${openMessage}
            onTileMenu=${onTileMenu}
          />`
        ))}
      </div>
      <div class="side-empty" hidden=${visibleAgents.length > 0 || s.mode === 'snapshot'}>
        No agents yet. Start Claude Code in this repository and it shows up here by itself; any other agent joins with${' '}
        <code>qb join</code>.
      </div>
    </aside>`
  );
}

function NeedsYou({ st, now, visibleAgents, onReadLast, onOpenMessage }) {
  const s = useStore();
  const rows = [];

  for (const { a, p, since } of visibleAgents) {
    if (p === 'question') {
      for (const q of openQuestions(st, a.id)) {
        rows.push({
          key: `q:${q.id}`,
          agent: a,
          text: q.title,
          since: q.createdAt || since,
          warn: 5 * MIN,
          over: 15 * MIN,
          acts: (
            html`<button
              class="btn sm confirm"
              type="button"
              data-act="open"
              data-arg=${q.id}
              data-pop=${`q:${q.id}`}
              aria-haspopup="dialog"
              aria-expanded=${String(s.popover?.key === `q:${q.id}`)}
              onClick=${(e) =>
                store.openPopover({
                  key: `q:${q.id}`,
                  trackedKey: `q:${q.id}`,
                  anchor: e.currentTarget,
                  title: `${a.name} asks`,
                  body: q.title + (q.detail ? `\n\n${q.detail}` : ''),
                  field: true,
                  placeholder: 'Your answer',
                  quick: ['yes', 'nah', 'NO WAY', 'IDK', 'IDC'],
                  actions: [{ label: 'Reply', cls: 'confirm', run: (val) => val.trim() ? store.act.answer(q.id, val.trim()) : false }],
                })}
            >
              Answer
            </button>`
          ),
        });
      }
    } else if (p === 'blocked') {
      const items = blockedItems(st, a.id);
      if (items.length) {
        for (const it of items) {
          const note = [...(it.history || [])].reverse().find((h) => h.status === 'blocked')?.note;
          rows.push({
            key: `k:${a.id}:${it.id}`,
            agent: a,
            text: note || it.title,
            since: it.updatedAt || since,
            warn: 5 * MIN,
            over: 15 * MIN,
            acts: (
              html`
                ${it.block && (
                  html`<button class="btn sm" type="button" data-act="block" data-arg=${it.block} onClick=${() => store.select(it.block)}>
                    Show
                  </button>`
                )}
                <button
                  class="icon-btn"
                  type="button"
                  data-act="message"
                  data-arg=${a.id}
                  aria-label=${`Message ${a.name}`}
                  title="Message"
                  onClick=${() => onOpenMessage(a.id)}
                >
                  <${Icon} name="mail" />
                </button>
              `
            ),
          });
        }
      } else {
        rows.push({
          key: `k:${a.id}`,
          agent: a,
          text: a.doing || 'Blocked',
          since,
          warn: 5 * MIN,
          over: 15 * MIN,
          acts: (
            html`<button
              class="icon-btn"
              type="button"
              data-act="message"
              data-arg=${a.id}
              aria-label=${`Message ${a.name}`}
              title="Message"
              onClick=${() => onOpenMessage(a.id)}
            >
              <${Icon} name="mail" />
            </button>`
          ),
        });
      }
    } else if (p === 'permission') {
      rows.push({
        key: `p:${a.id}`,
        agent: a,
        text: a.doing || 'Waiting for permission',
        since,
        warn: 5 * MIN,
        over: 15 * MIN,
        acts: (
          html`
            ${a.last && (
              html`<button
                class="btn sm"
                type="button"
                data-act="read"
                data-arg=${a.id}
                data-pop=${`l:${a.id}`}
                onClick=${(e) => onReadLast(e.currentTarget, a.id)}
              >
                Read
              </button>`
            )}
            <button
              class="icon-btn"
              type="button"
              data-act="message"
              data-arg=${a.id}
              aria-label=${`Message ${a.name}`}
              title="Message"
              onClick=${() => onOpenMessage(a.id)}
            >
              <${Icon} name="mail" />
            </button>
          `
        ),
      });
    }
  }

  // Merge head
  const head = (s.mergeRows || []).find((r) => r.entry.status === 'ready');
  if (head && !s.replayTs) {
    const wt = head.entry.worktree;
    if (head.level === 'ok') {
      rows.push({
        key: `m:${wt}`,
        plainIcon: 'branch',
        who: head.label,
        text: 'Ready to merge',
        acts: (
          html`<button class="btn sm confirm" type="button" data-act="merge" data-arg=${wt} onClick=${() => store.act.copyMerge(wt)}>
            Merge
          </button>`
        ),
      });
    } else if (head.level === 'danger') {
      rows.push({
        key: `f:${wt}`,
        plainIcon: 'branch',
        dangerDisc: true,
        who: head.label,
        text: head.verdict,
        acts: (
          html`<button class="btn sm" type="button" data-act="fix" data-arg=${wt} onClick=${() => store.act.askFix(wt)}>
            Ask To Fix
          </button>`
        ),
      });
    } else if (head.checks?.[0]?.action === 'rebase') {
      rows.push({
        key: `b:${wt}`,
        plainIcon: 'branch',
        who: head.label,
        text: head.verdict,
        acts: (
          html`<button class="btn sm" type="button" data-act="rebase" data-arg=${wt} onClick=${() => store.act.askRebase(wt)}>
            Rebase
          </button>`
        ),
      });
    }
  }

  // Auto-apply Undo notes (quiet: excluded from inboxCount)
  for (const n of st.notes || []) {
    if (!n.applied || now - n.ts > APPLIED_SHOWN_MS) continue;
    const sug = st.items[n.applied.suggestion];
    if (!sug || (sug.history || []).some((h) => h.ts > n.ts)) continue;
    rows.push({
      key: `a:${n.id}`,
      quiet: true,
      plainIcon: 'check',
      who: 'Auto-applied',
      text: n.text || sug.title,
      acts: (
        html`<button class="btn sm" type="button" data-act="undo-apply" data-arg=${n.id} onClick=${() => store.act.undoApply(n.id)}>
          Undo
        </button>`
      ),
    });
  }

  // Suggestions
  for (const sug of Object.values(st.items)) {
    if (sug.kind !== 'suggestion' || sug.status !== 'open') continue;
    rows.push({
      key: `s:${sug.id}`,
      agent: st.agents[sug.by],
      who: agentName(st, sug.by),
      text: `suggests: ${sug.title}`,
      acts: (
        html`<button
          class="btn sm"
          type="button"
          data-act="suggestion"
          data-arg=${sug.id}
          data-pop=${`s:${sug.id}`}
          onClick=${(e) =>
            store.openPopover({
              key: `s:${sug.id}`,
              trackedKey: `s:${sug.id}`,
              anchor: e.currentTarget,
              title: `${agentName(st, sug.by)} suggests`,
              html: itemHtml(st, sug),
              actions: [
                { label: 'Apply', cls: 'confirm', run: () => store.act.applySuggestion(sug.id) },
                { label: 'Dismiss', run: () => store.act.updateItem(sug.id, { status: 'wontfix' }, `Dismissed ${sug.id}.`) },
              ],
            })}
        >
          Review
        </button>`
      ),
    });
  }

  const inboxCount = rows.filter((r) => !r.quiet).length;
  useEffect(() => {
    store.inboxCount = inboxCount;
  }, [inboxCount]);

  return (
    html`<section class="win inbox" data-win="inbox" hidden=${rows.length === 0}>
      <div class="win-head">
        <span class="disc plain">
          <${Icon} name="inbox" />
        </span>
        <div class="win-name">Needs you</div>
        <span class="win-count">${inboxCount || ''}</span>
      </div>
      <div class="ib-list">
        ${rows.map((r) => (
          html`<div class="ib" key=${r.key} data-key=${r.key}>
            <div class=${`ib-row${r.quiet ? ' ib-quiet' : ''}`}>
              ${r.agent ? (
                html`<span class="disc" style=${{ '--ac': colorOf(st, r.agent.id), '--aci': inkOf(st, r.agent.id) }}>
                  <${AgentFace} agent=${r.agent} />
                </span>`
              ) : (
                html`<span class=${`disc plain${r.dangerDisc ? ' danger' : ''}`}>
                  <${Icon} name=${r.plainIcon || 'inbox'} />
                </span>`
              )}
              <span class="ib-who">${r.who || r.agent?.name || ''}</span>
              <span class="ib-text" title=${r.text}>
                ${r.text}
              </span>
              ${r.since && html`<${Timer} at=${r.since} warn=${r.warn} over=${r.over} now=${now} />`}
              <span class="ib-acts">${r.acts}</span>
            </div>
          </div>`
        ))}
      </div>
    </section>`
  );
}

function UpNextWindow({ st, now, visibleAgents, onTileMenu }) {
  const s = useStore();
  const [openFolds, setOpenFolds] = useState(() => new Set());
  const [askText, setAskText] = useState('');

  const entries = queueEntries(st).filter((q) => q.kind === 'item' || !st.blocks[q.block]?.holder);
  const plan = (() => {
    if (s.replayTs) return new Map();
    const free = Object.values(st.agents).filter((a) => {
      if (a.id === HUMAN || a.leftAt || a.finishing || !isIdleFree(st, a.id, now)) return false;
      return s.sessions?.[a.id]?.kind !== 'interactive';
    });
    const p = queuePlan(st, free.map((a) => a.id), now, { waitMin: st.board?.waitForContext || 0 });
    return new Map([...p.map((x) => [x.entry.key, x]), ...(p.waiting || []).map((x) => [x.entry.key, { ...x, waits: true }])]);
  })();

  // Compute folding per block (> QUEUE_SHOWN items in same block)
  const seenByBlock = new Map();
  const foldedMeta = new Map();
  entries.forEach((q, idx) => {
    if (q.kind !== 'item') return;
    const it = st.items[q.item];
    if (!it?.block) return;
    const n = (seenByBlock.get(it.block) || 0) + 1;
    seenByBlock.set(it.block, n);
    if (n === QUEUE_SHOWN + 1) {
      foldedMeta.set(it.block, { at: idx, count: 1 });
    } else if (n > QUEUE_SHOWN + 1) {
      foldedMeta.get(it.block).count++;
    }
  });

  const activeLive = visibleAgents.filter((x) => !x.a.leftAt && x.p !== 'gone' && x.p !== 'stale').map((x) => x.a);
  const allFinishing = activeLive.length > 0 && activeLive.every((a) => a.finishing);
  const evenPlan = !s.replayTs ? evenOutPlan(st, now) : [];
  const showMore = !s.replayTs && (evenPlan.length > 0 || activeLive.length > 0);

  const seenCount = new Map();

  return (
    html`<section
      class=${`win upnext${entries.length > 0 ? ' has-queue' : ''}`}
      data-drop="queue"
      data-win="queue"
      aria-label="Up next"
    >
      <div class="win-head">
        <span class="disc plain">
          <${Icon} name="queue" />
        </span>
        <div class="win-name">Up next</div>
        <span class="win-count">${entries.length || ''}</span>
        <button
          class="btn sm"
          type="button"
          disabled=${!!s.replayTs}
          title="Start a Claude Code session in the main checkout that takes the next queued work"
          onClick=${() => store.startAgent('')}
        >
          Start an Agent
        </button>
        ${showMore && (
          html`<button
            class="icon-btn"
            type="button"
            data-pop="upnext-more"
            aria-label="More queue actions"
            onClick=${(e) => {
              const acts = [];
              if (evenPlan.length > 0) {
                acts.push({
                  label: 'Even Out',
                  run: () => {
                    store.openPopover({
                      key: 'even-out',
                      anchor: e.currentTarget,
                      title: 'Even out lined-up work',
                      html: `<ul class="pop-list">${evenPlan.map((m) => `<li><b>${esc(agentName(st, m.to))}</b> takes ${esc(m.item.id)} (${esc(m.item.title)}) from ${esc(agentName(st, m.from))}</li>`).join('')}</ul>`,
                      actions: [
                        {
                          label: 'Apply',
                          cls: 'confirm',
                          run: async () => {
                            for (const m of evenPlan) await store.moveItem(m.item, m.to);
                            return true;
                          },
                        },
                      ],
                    });
                    return false;
                  },
                });
              }
              if (activeLive.length > 0) {
                acts.push({
                  label: allFinishing ? 'Resume All' : 'Finish All',
                  run: () => store.setFinishing(activeLive.map((a) => a.id), !allFinishing),
                });
              }
              store.openPopover({
                key: 'upnext-more',
                trackedKey: 'upnext-more',
                anchor: e.currentTarget,
                title: 'Queue actions',
                actions: acts,
              });
            }}
          >
            <${Icon} name="dots" />
          </button>`
        )}
      </div>
      <div class="win-body">
        <div class="tray" data-drop="queue">
          ${entries.map((q, idx) => {
            if (q.kind === 'block') {
              return html`<${BlockTile} key=${`blk:${q.block}`} id=${q.block} inTray order=${idx} onContextMenu=${onTileMenu} />`;
            }
            const it = st.items[q.item];
            if (!it) return null;
            let isHidden = false;
            if (it.block) {
              const n = (seenCount.get(it.block) || 0) + 1;
              seenCount.set(it.block, n);
              if (n > QUEUE_SHOWN && !openFolds.has(it.block)) isHidden = true;
            }
            const pick = plan.get(q.key);
            const why = pick
              ? `${pick.waits ? 'Waiting for ' : 'Next: '}${agentName(st, pick.agent)}${pick.reason ? ` — ${pick.reason}` : ''}`
              : '';
            const bName = it.block ? blockMeta(st, it.block)?.name || it.block : '';
            return (
              html`<div
                key=${`it:${it.id}`}
                class="q-item"
                data-drag-item=${it.id}
                style=${{ order: idx }}
                hidden=${isHidden}
              >
                <span class="it-ic">
                  <${Icon} name=${it.kind} />
                </span>
                <span class="q-id">${it.id}</span>
                <span class="q-title" title=${it.title}>
                  ${it.title}
                </span>
                <button
                  class="q-open icon-btn"
                  type="button"
                  data-q="open"
                  aria-label=${`Details for ${it.id}`}
                  onClick=${(e) =>
                    store.openPopover({
                      key: `it:${it.id}`,
                      anchor: e.currentTarget,
                      title: it.id,
                      html: itemHtml(st, it),
                      actions: [],
                      closeLabel: 'Close',
                    })}
                >
                  <${Icon} name="dots" />
                </button>
                ${bName ? (
                  html`<button class="q-block" type="button" data-q="show" onClick=${() => store.select(it.block)}>
                    ${bName}
                  </button>`
                ) : (
                  html`<span class="q-noblock">No block yet</span>`
                )}
                ${!s.replayTs && (
                  html`<button
                    class="icon-btn"
                    type="button"
                    data-q="unqueue"
                    aria-label=${`Unqueue ${it.id}`}
                    title="Unqueue"
                    onClick=${() => store.act.unqueueItem(it)}
                  >
                    <${Icon} name="close" />
                  </button>`
                )}
                ${why && html`<div class="q-why">${why}</div>`}
              </div>`
            );
          })}
          ${[...foldedMeta.entries()].map(([bid, f]) => {
            const expanded = openFolds.has(bid);
            const name = blockMeta(st, bid)?.name || bid;
            return (
              html`<button
                key=${`fold:${bid}`}
                type="button"
                class="btn sm q-more"
                style=${{ order: expanded ? 1e6 + f.at : f.at }}
                onClick=${() => {
                  const next = new Set(openFolds);
                  if (expanded) next.delete(bid);
                  else next.add(bid);
                  setOpenFolds(next);
                }}
              >
                ${expanded ? `Fold ${name}` : `${f.count} more in ${name}`}
              </button>`
            );
          })}
        </div>
        <p class="upnext-empty">Drag a block here, or type a task below, for the next free agent.</p>
        ${!s.replayTs && (
          html`<form
            class="msg upnext-ask"
            onSubmit=${async (e) => {
              e.preventDefault();
              const title = askText.trim();
              if (!title) return;
              const ok = await store.act.queueText(title);
              if (ok) setAskText('');
            }}
          >
            <input
              class="field"
              type="text"
              placeholder="Anything for the team"
              aria-label="Add to Up next"
              value=${askText}
              onInput=${(e) => setAskText(e.currentTarget.value)}
            />
            <button class="icon-btn" type="submit" aria-label="Add to Up next" disabled=${!askText.trim()}>
              <${Icon} name="send" />
            </button>
          </form>`
        )}
      </div>
    </section>`
  );
}

function AgentWindow({ a, p, since, st, now, activeAgentIds, isOpen, onToggleOpen, onReadLast, onOpenMessage, onTileMenu }) {
  const s = useStore();
  const [linedAll, setLinedAll] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [destMap, setDestMap] = useState({});

  const exclusiveWt = s.worktrees?.list.find((w) => !w.main && w.agents?.length === 1 && w.agents[0] === a.id);
  const addLines = exclusiveWt ? exclusiveWt.add : a.added || 0;
  const delLines = exclusiveWt ? exclusiveWt.del : a.removed || 0;

  const canWake =
    !s.replayTs &&
    ['review', 'idle', 'stale', 'quiet'].includes(p) &&
    s.sessions?.[a.id]?.kind !== 'interactive';

  const nowBlocks = (a.held || [])
    .filter((bid) => isNow(st, a.id, bid, now))
    .sort((x, y) => (st.blocks[x]?.since || 0) - (st.blocks[y]?.since || 0));
  const linedBlocks = (a.held || [])
    .filter((bid) => !isNow(st, a.id, bid, now))
    .sort((x, y) => (st.blocks[x]?.since || 0) - (st.blocks[y]?.since || 0));

  const myItems = Object.values(st.items).filter(
    (it) => it.assignee === a.id && it.status !== 'done' && it.status !== 'wontfix' && it.kind !== 'suggestion' && it.kind !== 'note',
  );
  const nowItems = myItems.filter((it) => it.status === 'doing').sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0));
  const linedItems = myItems.filter((it) => it.status === 'open' || it.status === 'blocked').sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0));
  const linedCount = linedBlocks.length + linedItems.length;

  const actTag = activityOf(st, a.id, now);
  const doingRaw = a.doing || (a.lastRun && now - a.lastRun.ts < 10 * MIN ? a.lastRun.cmd : '');
  const doingText = p !== 'gone' && doingRaw && doingRaw !== a.task ? trimPaths(doingRaw) : '';

  const subs = Object.values(a.subs || {}).filter((sub) => !sub.endedAt || now - sub.endedAt < SUB_FADE);
  const unread = (st.messages || []).filter((m) => m.to === a.id && !m.readAt).length;
  const soon = readsSoon(st, a.id, now, s.sessions);

  const feed = isOpen ? feedLines(st, store.eventsOf(a.id), now, 5) : [];

  const cls = [
    'win',
    p === 'gone' && 'gone',
    ['question', 'permission', 'blocked'].includes(p) && 'needs',
    p === 'idle' && 'idle-free',
    a.finishing && 'finishing',
    isOpen && 'open',
  ]
    .filter(Boolean)
    .join(' ');

  const returnLinedUp = async () => {
    const events = [];
    for (const it of linedItems) {
      events.push({ type: 'item.update', item: it.id, assignee: null, status: 'open' });
      events.push({ type: 'block.queue', ...(it.block ? { block: it.block } : {}), item: it.id });
    }
    for (const bid of linedBlocks) {
      events.push({ type: 'block.release', agent: a.id, block: bid, outcome: 'parked', note: 'returned lined up work' });
    }
    if (events.length) {
      events.push({ type: 'msg', auto: true, to: a.id, text: 'Returned your lined-up items and blocks to Up next.' });
      await store.commit(events, `Returned ${a.name}’s lined-up work to Up next.`);
    }
  };

  const stateWord = a.finishing ? (p === 'idle' || p === 'gone' ? 'Stopped' : 'Finishing') : WORD[p] || p;

  return (
    html`<section
      class=${cls}
      data-win=${a.id}
      data-drop=${`agent:${a.id}`}
      style=${{ '--ac': colorOf(st, a.id), '--aci': inkOf(st, a.id) }}
    >
      <div class="win-head">
        <span class="disc">
          <${AgentFace} agent=${a} />
        </span>
        <div class="win-name">${a.name}</div>
        ${(addLines || delLines) ? (
          html`<span class="win-lines">
            +${addLines} −${delLines}
          </span>`
        ) : null}
        <span class=${`state ${p}`}>
          ${p === 'working' && !a.finishing ? (
            html`<${Timer} at=${since} watch now=${now} />`
          ) : (
            html`
              ${stateWord} <${Timer} at=${since} now=${now} />
            `
          )}
        </span>
        <div class="win-act">
          ${a.last && (
            html`<button
              class="icon-btn"
              type="button"
              data-act="read"
              data-pop=${`l:${a.id}`}
              aria-label=${`Read what ${a.name} said last`}
              title="Read last message"
              onClick=${(e) => onReadLast(e.currentTarget, a.id)}
            >
              <${Icon} name="note" />
            </button>`
          )}
          ${canWake && (
            html`<button
              class="icon-btn"
              type="button"
              aria-label=${`Wake ${a.name}`}
              title="Wake"
              onClick=${() => store.wakeAgent(a.id)}
            >
              <${Icon} name="play" />
            </button>`
          )}
          <button
            class="icon-btn"
            type="button"
            aria-label=${`Message ${a.name}`}
            title="Message"
            onClick=${() => onOpenMessage(a.id)}
          >
            <${Icon} name="mail" />
          </button>
          <button
            class="icon-btn win-more"
            type="button"
            aria-label=${`Details for ${a.name}`}
            aria-expanded=${String(isOpen)}
            onClick=${onToggleOpen}
          >
            <${Icon} name="chev" />
          </button>
        </div>
      </div>
      <div class="win-body">
        ${a.task && html`<div class="win-task">${a.task}</div>`}
        ${(actTag || doingText) && (
          html`<div class="win-doing">
            ${actTag && html`<span class="act-tag">${actTag}</span>`}
            ${doingText && html`<span class="win-doing-text">${doingText}</span>`}
          </div>`
        )}
        ${subs.length > 0 && (
          html`<ul class="subs" aria-label="Subagents">
            ${subs.map((sub, i) => {
              const ended = !!sub.endedAt;
              const opacity = ended ? Math.max(0.35, 1 - (now - sub.endedAt) / SUB_FADE) : 1;
              return (
                html`<li key=${sub.id || i} style=${{ opacity }}>
                  <span>${sub.name || sub.role || 'subagent'}</span>${' '}
                  ${ended ? (
                    html`<span class="num">
                      ${sub.ok === false ? 'failed' : 'done'} · ${dur((sub.endedAt || now) - (sub.startedAt || now))}
                    </span>`
                  ) : (
                    html`<${Timer} at=${sub.startedAt || now} watch now=${now} />`
                  )}
                </li>`
              );
            })}
          </ul>`
        )}
        ${(nowBlocks.length > 0 || nowItems.length > 0) && (
          html`<div class="tray" data-drop=${`agent:${a.id}`} data-label="Now">
            ${nowBlocks.map((bid) => (
              html`<${BlockTile} key=${bid} id=${bid} inTray onContextMenu=${onTileMenu} />`
            ))}
            ${nowItems.map((it, i) => (
              html`<div key=${it.id} class="q-item" data-drag-item=${it.id} style=${{ order: 1000 + i }}>
                <span class="it-ic">
                  <${Icon} name=${it.kind} />
                </span>
                <span class="q-id">${it.id}</span>
                <span class="q-title" title=${it.title}>
                  ${it.title}
                </span>
              </div>`
            ))}
          </div>`
        )}
        ${(linedBlocks.length > 0 || linedItems.length > 0) && (
          html`<div class="tray" data-drop=${`agent:${a.id}`} data-label="Lined up">
            ${linedBlocks.map((bid) => (
              html`<${BlockTile} key=${bid} id=${bid} inTray onContextMenu=${onTileMenu} />`
            ))}
            ${linedItems.map((it, i) => {
              const hidden = !linedAll && i >= LINED_SHOWN;
              const dest = destMap[it.id] || 'queue';
              const bName = it.block ? blockMeta(st, it.block)?.name || it.block : '';
              return (
                html`<div key=${it.id} class="q-item" data-drag-item=${it.id} style=${{ order: 1000 + i }} hidden=${hidden}>
                  <span class="it-ic">
                    <${Icon} name=${it.kind} />
                  </span>
                  <span class="q-id">${it.id}</span>
                  <span class="q-title" title=${it.title}>
                    ${it.title}
                  </span>
                  ${bName && (
                    html`<button class="q-block" type="button" onClick=${() => store.select(it.block)}>
                      ${bName}
                    </button>`
                  )}
                  ${!s.replayTs && (
                    html`
                      <${SelectWrap}
                        className="q-dest"
                        aria-label=${`Move ${it.id} to`}
                        value=${dest}
                        onChange=${(e) => setDestMap((prev) => ({ ...prev, [it.id]: e.currentTarget.value }))}
                      >
                        <option value="queue">General Queue</option>
                        ${activeAgentIds
                          .filter((otherId) => otherId !== a.id)
                          .map((otherId) => (
                            html`<option key=${otherId} value=${otherId}>
                              ${agentName(st, otherId)}
                            </option>`
                          ))}
                      <//>
                      <button
                        class="btn sm q-send"
                        type="button"
                        onClick=${(e) => store.sendItem(it, dest, e.currentTarget)}
                      >
                        Queue
                      </button>
                    `
                  )}
                </div>`
              );
            })}
            ${linedItems.length > LINED_SHOWN && (
              html`<button
                type="button"
                class="btn sm q-more"
                style=${{ order: 99999 }}
                onClick=${() => setLinedAll(!linedAll)}
              >
                ${linedAll ? 'Show fewer' : `${linedItems.length - LINED_SHOWN} more lined up`}
              </button>`
            )}
          </div>`
        )}
        ${!s.replayTs && linedCount > 0 && (
          html`<button class="btn sm win-return" type="button" onClick=${returnLinedUp}>
            Return Lined Up
          </button>`
        )}
        <div class="win-details" hidden=${!isOpen}>
          <div class="win-acts">
            <button
              class="btn sm"
              type="button"
              disabled=${!!s.replayTs || p === 'gone'}
              onClick=${() => store.act.message(a.id, 'Give me a brief status report: what you have done, what you are on now, and anything blocking you.')}
            >
              Report
            </button>
            <button
              class="btn sm"
              type="button"
              disabled=${!!s.replayTs || p === 'gone'}
              onClick=${() => store.setFinishing([a.id], !a.finishing)}
            >
              ${a.finishing ? 'Resume' : 'Finish And Stop'}
            </button>
          </div>
          ${feed.length > 0 && (
            html`<ul class="feed">
              ${feed.map((line, i) => (
                html`<li key=${i} class=${`f-${line.k}`}>
                  <${Icon} name=${line.icon} />
                  <span class="f-text">${line.text}</span>
                  <time>${clock(line.ts)}</time>
                </li>`
              ))}
            </ul>`
          )}
          <form
            class="msg"
            onSubmit=${async (e) => {
              e.preventDefault();
              const text = msgText.trim();
              if (!text) return;
              const ok = await store.act.message(a.id, text);
              if (ok) setMsgText('');
            }}
          >
            <input
              id=${`msg-${a.id}`}
              class="field"
              type="text"
              placeholder=${`Message ${a.name}`}
              aria-label=${`Message ${a.name}`}
              disabled=${!!s.replayTs}
              value=${msgText}
              onInput=${(e) => setMsgText(e.currentTarget.value)}
            />
            ${unread > 0 && (
              html`<span class="unread">
                ${unread} unread${!soon ? `, delivered when ${a.name} next runs` : ''}
              </span>`
            )}
            <button class="icon-btn" type="submit" aria-label=${`Send to ${a.name}`} disabled=${!!s.replayTs || !msgText.trim()}>
              <${Icon} name="send" />
            </button>
          </form>
        </div>
      </div>
    </section>`
  );
}
