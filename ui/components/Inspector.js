// Inspector drawer: Block Details mode (when store.selected is set) and All-Items mode (when store.listOpen && !store.selected).

import { useEffect, useState } from '../vendor/preact-hooks.js';
import {
  HUMAN,
  UNMAPPED,
  agentName,
  blockMeta,
  clock,
  footprints,
  presence,
} from '../../core/model.js';
import { changesByBlock } from '../../core/merges.js';
import { ESC, colorOf, dur, escapeLayer, inkOf, shortPath, storageGet, storageSet } from '../lib/dom.js';
import { store, useStore } from '../store.js';
import { AgentFace, Icon, SelectWrap, Timer } from './Primitives.js';
import { html } from '../lib/html.js';

const KIND_ORDER = { bug: 0, question: 1, decision: 2, task: 3 };
const KIND_LABEL = { all: 'All', bug: 'Bugs', task: 'Tasks', decision: 'Your call', question: 'Questions' };
const STAGE_WORD = { dirty: 'uncommitted', committed: 'committed', queued: 'in merge queue' };

function WbrPath({ text }) {
  const parts = String(text || '').split(/([/,])/);
  return (
    html`
      ${parts.map((p, i) =>
        p === '/' || p === ',' ? (
          html`<span key=${i}>
            ${p}
            <wbr />
          </span>`
        ) : (
          html`<span key=${i}>${p}</span>`
        ),
      )}
    `
  );
}

export function Inspector() {
  const s = useStore();
  const id = s.selected;
  const listOpen = s.listOpen;
  const shown = !!id || listOpen;

  // Block details local state
  const [kindFilter, setKindFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('kind');
  const [itemLimit, setItemLimit] = useState(60);
  const [doneOpen, setDoneOpen] = useState(false);
  const [doneLimit, setDoneLimit] = useState(30);
  const [openItemId, setOpenItemId] = useState(null);
  const [queueDest, setQueueDest] = useState('queue');
  const [addKind, setAddKind] = useState('bug');
  const [addTitle, setAddTitle] = useState('');

  // All-items local state
  const [allKind, setAllKind] = useState('all');
  const [allOpen, setAllOpen] = useState(() => new Set());
  const [seenAt, setSeenAt] = useState(() => storageGet('queuebox.itemsSeen', 0));
  const [shownAt, setShownAt] = useState(0);

  // Reset per-block view state when switching blocks.
  useEffect(() => {
    setKindFilter('all');
    setQuery('');
    setSortBy('kind');
    setItemLimit(60);
    setDoneOpen(false);
    setDoneLimit(30);
    setOpenItemId(null);
    setQueueDest('queue');
  }, [id]);

  // Sync body.docked, body.inspecting, and Escape layer.
  useEffect(() => {
    document.body.classList.toggle('docked', shown);
    document.body.classList.toggle('inspecting', !!id);
  }, [shown, id]);

  useEffect(() => {
    return escapeLayer(
      ESC.drawer,
      () => !!(store.selected || store.listOpen),
      () => {
        if (store.selected) store.select(null);
        else store.closeList();
      },
    );
  }, []);

  // Track "new since last open" for All-Items mode.
  const markSeen = () => {
    if (shownAt > seenAt) {
      setSeenAt(shownAt);
      storageSet('queuebox.itemsSeen', shownAt);
    }
  };

  useEffect(() => {
    if (listOpen && !id) {
      setShownAt(Date.now());
    } else if (shownAt) {
      markSeen();
    }
  }, [listOpen, id]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) markSeen();
    };
    window.addEventListener('pagehide', markSeen);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', markSeen);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [shownAt, seenAt]);

  const st = s.view;
  const now = s.viewNow;

  const activeAgents = st
    ? Object.values(st.agents)
        .filter((a) => a.id !== HUMAN && !a.leftAt && presence(st, a.id, now) !== 'stale')
        .sort((a, b) => {
          const pa = presence(st, a.id, now) === 'idle' ? 0 : 1;
          const pb = presence(st, b.id, now) === 'idle' ? 0 : 1;
          return pa - pb || a.name.localeCompare(b.name);
        })
    : [];

  return (
    html`
      <aside
        class=${`inspector${shown ? ' open' : ''}`}
        id="inspector"
        aria-label=${id ? 'Block' : 'Items'}
        aria-hidden=${String(!shown)}
      >
        ${st && id ? (
          html`<${BlockDetails}
            id=${id}
            st=${st}
            now=${now}
            activeAgents=${activeAgents}
            kindFilter=${kindFilter}
            setKindFilter=${setKindFilter}
            query=${query}
            setQuery=${setQuery}
            sortBy=${sortBy}
            setSortBy=${setSortBy}
            itemLimit=${itemLimit}
            setItemLimit=${setItemLimit}
            doneOpen=${doneOpen}
            setDoneOpen=${setDoneOpen}
            doneLimit=${doneLimit}
            setDoneLimit=${setDoneLimit}
            openItemId=${openItemId}
            setOpenItemId=${setOpenItemId}
            queueDest=${queueDest}
            setQueueDest=${setQueueDest}
            addKind=${addKind}
            setAddKind=${setAddKind}
            addTitle=${addTitle}
            setAddTitle=${setAddTitle}
          />`
        ) : st && listOpen ? (
          html`<${AllItemsView}
            st=${st}
            now=${now}
            allKind=${allKind}
            setAllKind=${setAllKind}
            allOpen=${allOpen}
            setAllOpen=${setAllOpen}
            seenAt=${seenAt}
          />`
        ) : null}
      </aside>
      <div
        class=${`scrim${shown ? ' on' : ''}`}
        id="scrim"
        onClick=${() => {
          if (store.selected) store.select(null);
          else store.closeList();
        }}
      />
    `
  );
}

function BlockDetails({
  id,
  st,
  now,
  activeAgents,
  kindFilter,
  setKindFilter,
  query,
  setQuery,
  sortBy,
  setSortBy,
  itemLimit,
  setItemLimit,
  doneOpen,
  setDoneOpen,
  doneLimit,
  setDoneLimit,
  openItemId,
  setOpenItemId,
  queueDest,
  setQueueDest,
  addKind,
  setAddKind,
  addTitle,
  setAddTitle,
}) {
  const s = useStore();
  const b = st.blocks[id];
  if (!b) return null;
  const meta = blockMeta(st, id) || { name: id, paths: [], docs: [] };
  const districtName =
    id === UNMAPPED
      ? 'Unclaimed'
      : s.board?.districts?.find((d) => d.id === meta.district)?.name || meta.district || '';

  const allItems = Object.values(st.items).filter(
    (it) => it.block === id && it.kind !== 'suggestion' && it.kind !== 'note',
  );
  const openItems = allItems.filter((it) => it.status !== 'done' && it.status !== 'wontfix');
  const doneItems = allItems.filter((it) => it.status === 'done' || it.status === 'wontfix');

  const kindsPresent = [...new Set(openItems.map((it) => it.kind))];
  const qLower = query.trim().toLowerCase();
  const matchQuery = (it) =>
    !qLower || `${it.id} ${it.title} ${it.detail || ''} ${it.ref || ''}`.toLowerCase().includes(qLower);

  const filteredOpen = openItems
    .filter((it) => (kindFilter === 'all' || it.kind === kindFilter) && matchQuery(it))
    .sort((a, bIt) => {
      if (sortBy === 'queue') return (bIt.queued ? 1 : 0) - (a.queued ? 1 : 0) || (bIt.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'newest') return (bIt.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'oldest') return (a.createdAt || 0) - (bIt.createdAt || 0);
      return (KIND_ORDER[a.kind] ?? 9) - (KIND_ORDER[bIt.kind] ?? 9) || (bIt.createdAt || 0) - (a.createdAt || 0);
    });

  const shownOpen = filteredOpen.slice(0, itemLimit);

  const filteredDone = doneItems
    .filter(matchQuery)
    .sort((a, bIt) => {
      const ta = a.history?.at(-1)?.ts || a.createdAt || 0;
      const tb = bIt.history?.at(-1)?.ts || bIt.createdAt || 0;
      return tb - ta;
    });
  const shownDone = filteredDone.slice(0, doneLimit);

  const wtEntry = s.wtIndex?.byBlock?.get(id);
  const chg = !s.replayTs ? changesByBlock(st, s.worktrees).get(id) : null;
  const watchers = Object.keys(b.watchers || {});
  const feet = footprints(b, now, 45 * 60_000);
  const intentText = b.intent || b.queued?.note || '';
  const showIntent = intentText && !openItems.some((it) => it.title === intentText);
  const replay = !!s.replayTs;

  const touches = (b.touches || []).slice(-10).reverse();
  const hist = (b.history || []).slice(-6).reverse();

  const onQueueGo = () => {
    if (queueDest === 'queue') {
      if (b.queued && !b.holder) store.toast(`${meta.name} is already in Up next.`);
      else store.act.queue(id);
    } else {
      store.act.assign(id, queueDest);
    }
  };

  return (
    html`
      <div class="in-head">
        ${districtName && html`<div class="in-district">${districtName}</div>`}
        <div class="in-top">
          <h2 class="in-name" title=${meta.about || ''}>
            ${meta.name}
          </h2>
          <button class="icon-btn" type="button" aria-label="Close" onClick=${() => store.select(null)}>
            <${Icon} name="close" />
          </button>
        </div>
        <div class="in-state">
          ${b.holder ? (
            html`<span class="holder" style=${{ '--hc': colorOf(st, b.holder), '--hci': inkOf(st, b.holder) }}>
              <span class="dot">
                <${AgentFace} agent=${st.agents[b.holder]} />
              </span>
              ${agentName(st, b.holder)} <${Timer} at=${b.since} now=${now} />
            </span>`
          ) : b.queued ? (
            html`<span class="holder">
              Up next
              ${b.queued.items?.length ? `, ${b.queued.items.length} ${b.queued.items.length === 1 ? 'item' : 'items'}` : ''}${' '}
              <${Timer} at=${b.queued.ts} now=${now} />
            </span>`
          ) : null}
          ${b.frozen && html`<span class="badge">Frozen</span>`}
          ${b.test && (
            html`<span class=${`badge ${b.test.ok ? 'ok' : 'danger'}`} title=${b.test.summary || ''}>
              ${b.test.ok ? 'Tests pass' : 'Tests fail'}
            </span>`
          )}
        </div>
        ${showIntent && html`<p class="in-intent">${intentText}</p>`}
        ${b.frozen?.note && html`<p class="in-intent">Frozen: ${b.frozen.note}</p>`}
        ${wtEntry?.trees?.length > 0 && (
          html`<p class="in-intent">Changed in: ${wtEntry.trees.map((t) => t.label).join(', ')}</p>`
        )}
        ${wtEntry?.conflict && html`<p class="in-intent">Conflicts with base (${wtEntry.conflict})</p>`}
        ${wtEntry?.clashes?.length > 0 && (
          html`<p class="in-intent">
            Clashes: ${wtEntry.clashes.map((c) => `${c.a} vs ${c.b}`).join('; ')}
          </p>`
        )}
        ${watchers.length > 0 && (
          html`<p class="in-intent">Watched by ${watchers.map((w) => agentName(st, w)).join(', ')}</p>`
        )}
        ${feet.length > 0 && (
          html`<p class="in-intent">Passed through: ${feet.map((a) => agentName(st, a)).join(', ')}</p>`
        )}
        ${id !== UNMAPPED && (
          html`<div class="in-actions">
            <${SelectWrap}
              id="queue-dest"
              aria-label="Destination"
              disabled=${replay}
              value=${queueDest}
              onChange=${(e) => setQueueDest(e.currentTarget.value)}
            >
              <option value="queue">General Queue</option>
              ${activeAgents
                .filter((a) => a.id !== b.holder)
                .map((a) => (
                  html`<option key=${a.id} value=${a.id}>
                    ${a.name}, ${presence(st, a.id, now)}
                  </option>`
                ))}
              ${b.holder !== HUMAN && html`<option value=${HUMAN}>Keep Agents Out</option>`}
            <//>
            <button class="btn sm" type="button" disabled=${replay} onClick=${onQueueGo}>
              Queue
            </button>
            ${b.holder && (
              html`<button class="btn sm" type="button" disabled=${replay} onClick=${() => store.act.release(id)}>
                Release
              </button>`
            )}
            ${b.queued && (
              html`<button class="btn sm" type="button" disabled=${replay} onClick=${() => store.act.unqueue(id)}>
                Unqueue
              </button>`
            )}
            <button
              class="btn sm"
              type="button"
              disabled=${replay}
              onClick=${() => store.act.freeze(id, !b.frozen)}
            >
              ${b.frozen ? 'Unfreeze' : 'Freeze'}
            </button>
          </div>`
        )}
      </div>
      <div class="in-body">
        <div class="in-sec">
          <h3>
            Items <span class="num">${openItems.length}</span>
          </h3>
          ${kindsPresent.length > 1 && (
            html`<div class="chips" role="group" aria-label="Filter by kind">
              ${['all', ...kindsPresent].map((k) => (
                html`<button
                  key=${k}
                  type="button"
                  class=${`chip${kindFilter === k ? ' on' : ''}`}
                  aria-pressed=${String(kindFilter === k)}
                  onClick=${() => setKindFilter(k)}
                >
                  ${KIND_LABEL[k] || k}
                </button>`
              ))}
            </div>`
          )}
          ${openItems.length + doneItems.length > 12 && (
            html`<div class="in-find">
              <input
                type="search"
                class="field"
                data-f="q"
                placeholder="Filter items"
                aria-label="Filter items"
                value=${query}
                onInput=${(e) => setQuery(e.currentTarget.value)}
              />
              <${SelectWrap}
                data-f="sort"
                aria-label="Sort items"
                value=${sortBy}
                onChange=${(e) => setSortBy(e.currentTarget.value)}
              >
                <option value="kind">By kind</option>
                <option value="queue">Queued first</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              <//>
            </div>`
          )}
          <ul class="items">
            ${shownOpen.map((it) => (
              html`<${InspectorItemRow}
                key=${it.id}
                it=${it}
                st=${st}
                open=${openItemId === it.id}
                onToggle=${() => setOpenItemId(openItemId === it.id ? null : it.id)}
                activeAgents=${activeAgents}
                replay=${replay}
              />`
            ))}
          </ul>
          ${(filteredOpen.length > itemLimit || qLower) && (
            html`<div class="in-more">
              <span>
                Showing ${shownOpen.length.toLocaleString()} of ${filteredOpen.length.toLocaleString()}
              </span>
              ${filteredOpen.length > shownOpen.length && (
                html`<button
                  class="btn sm"
                  type="button"
                  onClick=${() => setItemLimit((n) => n + 100)}
                >
                  Show More
                </button>`
              )}
            </div>`
          )}
          ${doneItems.length > 0 && (
            html`<div class="in-done">
              <button
                type="button"
                class="in-done-head"
                aria-expanded=${String(doneOpen)}
                onClick=${() => setDoneOpen(!doneOpen)}
              >
                <${Icon} name="chev" />
                <span>Done</span>
                <span class="num">
                  ${qLower ? `${filteredDone.length} of ${doneItems.length}` : String(doneItems.length)}
                </span>
              </button>
              ${doneOpen && (
                html`
                  <ul class="items">
                    ${shownDone.map((it) => (
                      html`<${InspectorItemRow}
                        key=${it.id}
                        it=${it}
                        st=${st}
                        open=${openItemId === it.id}
                        onToggle=${() => setOpenItemId(openItemId === it.id ? null : it.id)}
                        activeAgents=${activeAgents}
                        replay=${replay}
                      />`
                    ))}
                  </ul>
                  ${filteredDone.length > shownDone.length && (
                    html`<div class="in-more">
                      <span>
                        Showing ${shownDone.length.toLocaleString()} of ${filteredDone.length.toLocaleString()}
                      </span>
                      <button
                        class="btn sm"
                        type="button"
                        onClick=${() => setDoneLimit((n) => n + 100)}
                      >
                        Show More
                      </button>
                    </div>`
                  )}
                `
              )}
            </div>`
          )}
        </div>
        ${chg && (
          html`<div class="in-sec in-changes">
            <h3>
              Changes${' '}
              <span class="num">
                +${chg.add} −${chg.del}
              </span>
            </h3>
            ${chg.agents.map((a, idx) => (
              html`<div key=${a.agent || idx}>
                <div class="chg-who" style=${{ '--sc': a.agent ? colorOf(st, a.agent) : 'var(--text-dim)' }}>
                  <i class=${`chg-dot ${a.stage}`} />
                  <span>${a.agent ? agentName(st, a.agent) : a.worktree}</span>
                  <span class="num">${STAGE_WORD[a.stage] || a.stage}</span>
                  <span class="num">
                    +${a.add} −${a.del}
                  </span>
                </div>
                <ul class="chg-files">
                  ${(a.files || []).map((f) => {
                    const overlaps = chg.overlap.includes(f);
                    return (
                      html`<li key=${f} class=${overlaps ? 'overlap' : ''}>
                        <span>${shortPath(f)}</span>
                        ${overlaps && html`<span class="chg-flag">overlaps</span>`}
                      </li>`
                    );
                  })}
                </ul>
              </div>`
            ))}
          </div>`
        )}
        ${!replay && (
          html`<div class="in-sec">
            <form
              class="add-item"
              onSubmit=${async (e) => {
                e.preventDefault();
                const title = addTitle.trim();
                if (!title) return;
                const ok = await store.act.addItem({ kind: addKind, title, block: id });
                if (ok) setAddTitle('');
              }}
            >
              <${SelectWrap}
                id="add-kind"
                aria-label="Kind"
                value=${addKind}
                onChange=${(e) => setAddKind(e.currentTarget.value)}
              >
                <option value="bug">Bug</option>
                <option value="task">Task</option>
              <//>
              <input
                id="add-title"
                class="field"
                type="text"
                placeholder="Add a bug or task"
                aria-label="Item title"
                value=${addTitle}
                onInput=${(e) => setAddTitle(e.currentTarget.value)}
              />
              <button class="btn sm" type="submit" disabled=${!addTitle.trim()}>
                Add
              </button>
            </form>
          </div>`
        )}
        ${(touches.length > 0 || hist.length > 0) && (
          html`<div class="in-sec">
            ${touches.length > 0 && (
              html`
                <h3>Activity</h3>
                <ul class="act-list">
                  ${touches.map((t, i) => (
                    html`<li key=${i}>
                      <time>${clock(t.ts)}</time>
                      <i style=${{ '--fc': colorOf(st, t.agent) }} />
                      <span class="t">
                        ${agentName(st, t.agent)}, ${shortPath(t.file)}
                      </span>
                    </li>`
                  ))}
                </ul>
              `
            )}
            ${hist.length > 0 && (
              html`
                <h3>Reserved by</h3>
                <ul class="act-list">
                  ${hist.map((x, i) => (
                    html`<li key=${i}>
                      <time>${clock(x.from)}</time>
                      <i style=${{ '--fc': colorOf(st, x.agent) }} />
                      <span class="t">
                        ${agentName(st, x.agent)}, ${dur(x.to - x.from)}, ${x.outcome}
                        ${x.intent ? `: ${x.intent}` : ''}
                      </span>
                    </li>`
                  ))}
                </ul>
              `
            )}
          </div>`
        )}
        ${(meta.docs?.length > 0 || meta.paths?.length > 0 || (id === UNMAPPED && st.unmapped?.sample?.length > 0)) && (
          html`<div class="in-sec">
            ${meta.docs?.length > 0 && (
              html`
                <h3>Docs</h3>
                <ul class="paths">
                  ${meta.docs.map((p) => (
                    html`<li key=${p}>
                      <${WbrPath} text=${p} />
                    </li>`
                  ))}
                </ul>
              `
            )}
            ${(meta.paths?.length > 0 || (id === UNMAPPED && st.unmapped?.sample?.length > 0)) && (
              html`
                <h3>Paths</h3>
                <ul class="paths">
                  ${(id === UNMAPPED ? st.unmapped?.sample || [] : meta.paths || []).map((p) => (
                    html`<li key=${p}>
                      <${WbrPath} text=${p} />
                    </li>`
                  ))}
                </ul>
              `
            )}
          </div>`
        )}
      </div>
    `
  );
}

function InspectorItemRow({ it, st, open, onToggle, activeAgents, replay }) {
  const [lookAgent, setLookAgent] = useState('');
  const isClosed = it.status === 'done' || it.status === 'wontfix';
  const canQueue = !isClosed && it.kind !== 'question' && !replay;

  const targetAgent = lookAgent || activeAgents[0]?.id || '';

  return (
    html`<li
      class=${`item k-${it.kind} s-${it.status}${it.queued ? ' queued' : ''}${open ? ' open' : ''}`}
      data-drag-item=${!isClosed ? it.id : undefined}
    >
      <div class="it-row">
        <span class="it-ic">
          <${Icon} name=${it.kind} />
        </span>
        <span class="it-title" title=${it.title}>
          <span class="it-id">${it.id}</span> ${it.title}
        </span>
        ${canQueue ? (
          html`<button
            type="button"
            class="btn sm"
            aria-pressed=${String(!!it.queued)}
            onClick=${() => (it.queued ? store.act.unqueueItem(it) : store.act.queueItem(it))}
          >
            ${it.queued ? 'Unqueue' : 'Queue'}
          </button>`
        ) : (
          html`<span class="it-status">${it.status}</span>`
        )}
        <button
          type="button"
          class="it-more"
          aria-expanded=${String(open)}
          onClick=${onToggle}
        >
          ${open ? 'Less' : 'More'}
        </button>
      </div>
      ${open && (
        html`<div class="it-extra">
          ${it.answer && html`<p class="it-answer">Answer: ${it.answer}</p>`}
          ${it.detail && html`<p class="it-detail">${it.detail}</p>`}
          <p class="it-meta">
            ${it.source === 'import'
              ? `From backlog${it.group ? `: ${it.group}` : ''}`
              : it.by
                ? `Filed by ${agentName(st, it.by)}`
                : ''}
            ${it.ref ? ` · ${it.ref}` : ''}
          </p>
          ${!isClosed && !replay && activeAgents.length > 0 && (
            html`<div class="it-look">
              <${SelectWrap}
                aria-label="Agent to look into this"
                value=${targetAgent}
                onChange=${(e) => setLookAgent(e.currentTarget.value)}
              >
                ${activeAgents.map((a) => (
                  html`<option key=${a.id} value=${a.id}>
                    ${a.name}
                  </option>`
                ))}
              <//>
              <button
                type="button"
                class="btn sm"
                onClick=${() => {
                  if (!targetAgent) return;
                  store.act.message(
                    targetAgent,
                    `Look into ${it.id} (${it.title})${it.block ? ` in ${store.nameOf(it.block)} (${it.block})` : ''} — read-only investigation, report what you find without editing.`,
                  );
                }}
              >
                Look Into
              </button>
            </div>`
          )}
          ${!replay && (
            html`<div class="it-acts">
              ${!isClosed ? (
                html`
                  <button
                    type="button"
                    class="btn sm"
                    onClick=${() => store.act.updateItem(it.id, { status: 'done' }, `Marked ${it.id} done.`)}
                  >
                    Done
                  </button>
                  <button
                    type="button"
                    class="btn sm"
                    onClick=${() => store.act.updateItem(it.id, { status: 'wontfix' }, `Marked ${it.id} won't fix.`)}
                  >
                    Won't Fix
                  </button>
                `
              ) : (
                html`<button
                  type="button"
                  class="btn sm"
                  onClick=${() => store.act.updateItem(it.id, { status: 'open' }, `Reopened ${it.id}.`)}
                >
                  Reopen
                </button>`
              )}
              <button
                type="button"
                class="btn sm danger"
                onClick=${(e) =>
                  store.openPopover({
                    key: `del:${it.id}`,
                    anchor: e.currentTarget,
                    title: `Delete ${it.id}?`,
                    body: `Remove "${it.title}" from the board?`,
                    actions: [{ label: 'Delete', cls: 'danger', run: () => store.act.deleteItem(it.id) }],
                  })}
              >
                Delete
              </button>
            </div>`
          )}
        </div>`
      )}
    </li>`
  );
}

function AllItemsView({ st, allKind, setAllKind, allOpen, setAllOpen, seenAt }) {
  const openItems = Object.values(st.items)
    .filter((it) => it.status !== 'done' && it.status !== 'wontfix' && it.kind !== 'suggestion' && it.kind !== 'note')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const kinds = [...new Set(openItems.map((it) => it.kind))];
  const shown = openItems
    .filter((it) => allKind === 'all' || it.kind === allKind)
    .slice(0, 200);

  const toggleItem = (id) => {
    const next = new Set(allOpen);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setAllOpen(next);
  };

  return (
    html`<div class="in-all">
      <div class="in-all-top">
        <span class="disc plain">
          <${Icon} name="task" />
        </span>
        <div class="win-name">Items</div>
        <span class="win-count">${openItems.length}</span>
        <button class="icon-btn" type="button" aria-label="Close" onClick=${() => store.closeList()}>
          <${Icon} name="close" />
        </button>
      </div>
      <div class="in-all-bar">
        ${kinds.length >= 2 && (
          html`<div class="chips" role="group" aria-label="Filter by kind">
            ${['all', ...kinds].map((k) => (
              html`<button
                key=${k}
                type="button"
                class=${`chip${allKind === k ? ' on' : ''}`}
                aria-pressed=${String(allKind === k)}
                onClick=${() => setAllKind(k)}
              >
                ${KIND_LABEL[k] || k}
              </button>`
            ))}
          </div>`
        )}
        <button
          class="btn sm"
          type="button"
          onClick=${(e) => store.openNewItem(e.currentTarget)}
        >
          New Item
        </button>
      </div>
      <ul class="items">
        ${shown.map((it) => {
          const expanded = allOpen.has(it.id);
          const fresh = seenAt > 0 && (it.createdAt || 0) > seenAt;
          const bName = it.block ? blockMeta(st, it.block)?.name || it.block : '';
          return (
            html`<li
              key=${it.id}
              class=${`item wide k-${it.kind} s-${it.status}${it.queued ? ' queued' : ''}${expanded ? ' open' : ''}${fresh ? ' fresh' : ''}`}
              data-drag-item=${it.id}
            >
              <div class="it-row">
                <span class="it-ic">
                  <${Icon} name=${it.kind} />
                </span>
                <span class="it-title" title=${it.title}>
                  <span class="it-id">${it.id}</span> ${it.title}
                </span>
                ${bName && (
                  html`<button
                    type="button"
                    class="q-block"
                    onClick=${() => store.select(it.block)}
                  >
                    ${bName}
                  </button>`
                )}
                <button
                  type="button"
                  class="it-more"
                  aria-expanded=${String(expanded)}
                  onClick=${() => toggleItem(it.id)}
                >
                  ${expanded ? 'Less' : 'More'}
                </button>
              </div>
              ${expanded && (
                html`<div class="it-extra">
                  ${it.detail && html`<p class="it-detail">${it.detail}</p>`}
                  ${it.answer && html`<p class="it-answer">Answer: ${it.answer}</p>`}
                </div>`
              )}
            </li>`
          );
        })}
      </ul>
      <p class="in-hint">
        ${openItems.length > 200
          ? `Showing newest 200 of ${openItems.length.toLocaleString()} open items. Open a block for its full list.`
          : 'Click a block name to inspect it, or drag an item onto an agent.'}
      </p>
    </div>`
  );
}
