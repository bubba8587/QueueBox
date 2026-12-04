// Shared reactive store for the QueueBox Preact UI.
// Holds board state, live/replay fold, worktrees, sessions, UI filters, popovers, and all board actions.

import { useEffect, useState } from './vendor/preact-hooks.js';
import {
  HUMAN,
  apply,
  reduce,
  alerts,
  needsHuman,
  queueEntries,
  blockMeta,
  agentName,
  clock,
  queuedIntent,
  readsSoon,
  suggestionPlan,
  undoApplyEvents,
} from '../core/model.js';

const NOW_MS = 20 * 60_000;
export function isNow(st, agentId, blockId, now) {
  const b = st?.blocks?.[blockId];
  if (!b) return true;
  if (b.holder === agentId && now - (b.since || 0) < NOW_MS) return true;
  for (let i = b.touches.length - 1; i >= 0; i--) {
    const t = b.touches[i];
    if (now - t.ts >= NOW_MS) break;
    if (t.agent === agentId) return true;
  }
  return Object.values(st.items).some((it) => it.block === blockId && it.assignee === agentId && it.status === 'doing');
}
import { blockForPath } from '../core/glob.js';
import { agentsInWorktree, agentsInBlock, blocksOf, worktreeLabel, mergeChecks, mergeCommand } from '../core/merges.js';
import { connect } from './lib/source.js';
import { toast, copyText, storageGet, storageSet } from './lib/dom.js';

function buildWorktreeIndex(st, snap) {
  const byBlock = new Map();
  const byTree = new Map();
  if (!snap || !st) return { byBlock, byTree };
  const blockOfFile = (f) => [...blocksOf(st, { files: [f] }).keys()][0];
  for (const wt of snap.list || []) {
    const blocks = blocksOf(st, wt);
    byTree.set(wt.name, blocks);
    if (wt.main) continue;
    const conflicted = new Set((wt.conflicts || []).map(blockOfFile));
    for (const [id] of blocks) {
      if (!byBlock.has(id)) byBlock.set(id, { trees: [], conflict: null, clash: false, clashes: [] });
      const entry = byBlock.get(id);
      const agents = agentsInBlock(st, wt, id);
      const label = agents.length ? agents.map((a) => agentName(st, a)).join(', ') : wt.name;
      entry.trees.push({ name: wt.name, agents, label });
      if (conflicted.has(id)) entry.conflict = label;
    }
  }
  const labelOf = (name) => {
    const wt = snap.list.find((w) => w.name === name);
    return wt ? worktreeLabel(st, wt) : name;
  };
  for (const c of snap.clashes || []) {
    for (const id of new Set(c.files.map(blockOfFile))) {
      const entry = byBlock.get(id);
      if (!entry) continue;
      entry.clash = true;
      entry.clashes.push({ a: labelOf(c.a), b: labelOf(c.b), files: c.files });
    }
  }
  return { byBlock, byTree };
}

function initialLens() {
  const saved = storageGet('queuebox.lens', 'work');
  return ({ issues: 'work', branches: 'changes' })[saved] || saved;
}

const listeners = new Set();
let version = 0;
let notifyRaf = 0;

function emit() {
  version++;
  if (!notifyRaf) {
    notifyRaf = requestAnimationFrame(() => {
      notifyRaf = 0;
      for (const fn of listeners) fn(version);
    });
  }
}

export function emitNow() {
  version++;
  if (notifyRaf) {
    cancelAnimationFrame(notifyRaf);
    notifyRaf = 0;
  }
  for (const fn of listeners) fn(version);
}

export function useStore() {
  const [, setTick] = useState(version);
  useEffect(() => {
    listeners.add(setTick);
    return () => listeners.delete(setTick);
  }, []);
  return store;
}

const alertKey = (a) => `${a.kind}|${a.block || ''}|${a.agent || ''}|${a.ts}`;
const dismissedAlerts = new Set(storageGet('queuebox.dismissed', []));
const seenAttention = { needs: new Set(), alerts: new Set(), primed: false };
let replayFold = null;
let codeStamp = null;
let reloadDue = false;
let reloadOffered = false;

export const canNotify = typeof Notification !== 'undefined';
export const notifyOn = () => canNotify && Notification.permission === 'granted' && storageGet('queuebox.notify', false);
export async function setNotify(on) {
  if (!on) return storageSet('queuebox.notify', false);
  let perm = Notification.permission;
  if (perm === 'default') {
    try {
      perm = await Notification.requestPermission();
    } catch {
      perm = 'denied';
    }
  }
  if (perm === 'granted') storageSet('queuebox.notify', true);
  else toast('Your browser is blocking notifications for this page. Allow them in its site settings to get them.');
  return undefined;
}

function notify(title, body) {
  try {
    new Notification(title, { body, tag: `${title}|${body}` });
  } catch {
    // Some browsers only notify from a service worker; the title count still shows it.
  }
}

export const store = {
  board: null,
  events: [],
  live: null,
  view: null,
  viewNow: Date.now(),
  replayTs: null,
  lens: initialLens(),
  activeOnly: storageGet('queuebox.activeOnly', typeof matchMedia === 'function' ? matchMedia('(max-width: 860px)').matches : false),
  searchText: '',
  search: null,
  selected: null,
  listOpen: false,
  mode: 'connecting',
  connState: 'connecting',
  bootError: null,
  source: null,
  byAgent: new Map(),
  worktrees: null,
  wtIndex: { byBlock: new Map(), conflicts: new Set(), clashes: new Map(), changes: new Map() },
  focusWt: null,
  mergeRows: [],
  sessions: {},
  alertList: [],
  alertsOpen: false,
  away: null,
  idleHidden: false,
  inboxCount: 0,
  hoveredAgent: null,
  popover: null,
  newItemAnchor: null,
  timelineFolded: storageGet('queuebox.tlFolded', false),
  dnd: null,
  mapApi: null,
  timelineApi: null,
  tethersApi: null,
  toast,

  liveNow() {
    return Date.now();
  },

  eventsOf(id) {
    return store.byAgent.get(id) || [];
  },

  nameOf(id) {
    return blockMeta(store.live, id)?.name || id;
  },

  humanName() {
    return store.live?.agents?.[HUMAN]?.name || 'You';
  },

  isAlertDismissed(a) {
    return dismissedAlerts.has(alertKey(a));
  },

  alertKey,

  dismissAlert(key) {
    dismissedAlerts.add(key);
    const day = Date.now() - 24 * 3600_000;
    storageSet('queuebox.dismissed', [...dismissedAlerts].filter((k) => Number(k.split('|').pop()) > day));
    emit();
  },

  toggleAlertsOpen() {
    store.alertsOpen = !store.alertsOpen;
    emit();
  },

  showAway(since) {
    store.away = { since };
    emit();
  },

  clearAway() {
    store.away = null;
    emit();
  },

  hideIdleCard() {
    store.idleHidden = true;
    emit();
  },

  setHoveredAgent(id) {
    if (store.hoveredAgent === id) return;
    store.hoveredAgent = id;
    store.tethersApi?.draw?.();
  },

  setLens(lens) {
    store.lens = lens;
    storageSet('queuebox.lens', lens);
    document.body.dataset.lens = lens;
    emit();
  },

  setActiveOnly(on) {
    store.activeOnly = !!on;
    storageSet('queuebox.activeOnly', store.activeOnly);
    store.mapApi?.refit?.();
    emit();
  },

  setTimelineFolded(on) {
    store.timelineFolded = !!on;
    storageSet('queuebox.tlFolded', store.timelineFolded);
    store.mapApi?.refit?.();
    emit();
  },

  setSearch(raw) {
    store.searchText = raw;
    const q = raw.trim().toLowerCase();
    if (!q || !store.board || !store.live) store.search = null;
    else if (/[/.]/.test(q) && !/\s/.test(q)) {
      const id = blockForPath(store.live.index, q);
      store.search = { matches: new Set(id ? [id] : []), exact: true, path: q };
    } else {
      const hits = store.board.blocks
        .filter((b) => `${b.name} ${b.id} ${(b.keywords || []).join(' ')} ${b.about || ''}`.toLowerCase().includes(q))
        .map((b) => b.id);
      store.search = { matches: new Set(hits), exact: hits.length === 1 };
    }
    emit();
  },

  select(id) {
    store.selected = id || null;
    emit();
    store.mapApi?.refit?.();
  },

  selectQuiet(id) {
    store.selected = id || null;
    emit();
  },

  toggleList() {
    if (store.selected) {
      store.selected = null;
      store.listOpen = true;
    } else {
      store.listOpen = !store.listOpen;
    }
    emit();
    store.mapApi?.refit?.();
  },

  closeList() {
    store.listOpen = false;
    emit();
    store.mapApi?.refit?.();
  },

  focus(name) {
    store.focusWt = name && name !== store.focusWt ? name : null;
    emit();
    const wt = store.worktrees?.list.find((w) => w.name === store.focusWt);
    if (wt?.agents?.length) {
      document.querySelector(`.win[data-win="${CSS.escape(wt.agents[0])}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  },

  focusAgent(id) {
    const wt = store.worktrees?.list.find((w) => w.agents?.includes(id) && !w.main);
    if (wt && store.focusWt !== wt.name) store.focus(wt.name);
    const win = document.querySelector(`.win[data-win="${CSS.escape(id)}"]`);
    if (!win) return;
    win.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    win.classList.add('flash');
    setTimeout(() => win.classList.remove('flash'), 900);
  },

  replay(ts) {
    store.replayTs = ts;
    computeView();
    emit();
  },

  openPopover(spec) {
    if (store.popover && store.popover.key === spec.key) {
      store.popover = null;
    } else {
      store.newItemAnchor = null;
      store.popover = spec;
    }
    emitNow();
  },

  closePopover(restoreFocus = false) {
    const prev = store.popover;
    if (!prev) return;
    store.popover = null;
    emitNow();
    if (restoreFocus && prev.anchor) {
      const target = prev.trackedKey ? document.querySelector(`[data-pop="${CSS.escape(prev.trackedKey)}"]`) : prev.anchor;
      target?.focus?.();
    }
  },

  openNewItem(anchor) {
    if (store.newItemAnchor) {
      store.newItemAnchor = null;
    } else {
      store.popover = null;
      store.newItemAnchor = anchor || document.getElementById('new-item');
    }
    emitNow();
  },

  closeNewItem(restoreFocus = false) {
    const anchor = store.newItemAnchor;
    if (!anchor) return;
    store.newItemAnchor = null;
    emitNow();
    if (restoreFocus) anchor?.focus?.();
  },

  async commit(list, ok) {
    if (store.replayTs) {
      toast('You’re looking at the past. Go back to Live to change the board.');
      return false;
    }
    try {
      await store.source.commit(list);
      if (ok) toast(ok);
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  },

  async boardOp(op, ok) {
    try {
      const board = await store.source.boardOp(op);
      if (board) setBoard(board, store.events);
      if (ok) toast(ok);
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  },

  async startAgent(prompt = '') {
    const token = new URLSearchParams(location.search).get('token');
    const q = token ? `?token=${encodeURIComponent(token)}` : '';
    try {
      const res = await fetch(`api/launch${q}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
        body: JSON.stringify({ op: 'start', ...(prompt ? { prompt } : {}) }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.ok === false) throw new Error(body.message || body.error || `The board answered ${res.status}.`);
      toast(body.message || 'Starting an agent…');
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  },

  async wakeAgent(agentId) {
    const token = new URLSearchParams(location.search).get('token');
    const q = token ? `?token=${encodeURIComponent(token)}` : '';
    try {
      const res = await fetch(`api/wake${q}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
        body: JSON.stringify({ agent: agentId }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.ok === false) throw new Error(body.message || body.error || `The board answered ${res.status}.`);
      toast(body.message || `Woke ${agentName(store.live, agentId)}.`);
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  },

  async setFinishing(ids, on) {
    if (!ids.length) return false;
    const events = [];
    for (const id of ids) {
      events.push({ type: 'agent.finish', agent: id, on: !!on });
      events.push({
        type: 'msg',
        auto: true,
        to: id,
        text: on
          ? 'Finish what you are doing right now, commit, and stop. Do not pick up any more work from the queue.'
          : 'You can pick up work from the queue again.',
      });
    }
    return store.commit(events, on ? (ids.length === 1 ? `Asked ${agentName(store.live, ids[0])} to finish and stop.` : 'Asked all agents to finish and stop.') : 'Resumed.');
  },

  async moveItem(it, to) {
    const st = store.live;
    if (!st || !it) return false;
    const events = [];
    const from = it.assignee || null;
    if (to === 'queue') {
      if (from) {
        events.push({ type: 'item.update', item: it.id, assignee: null, status: 'open' });
        events.push({ type: 'msg', auto: true, to: from, text: `Moved ${it.id} (${it.title}) back to the general queue.` });
      }
      if (!it.queued) events.push({ type: 'block.queue', ...(it.block ? { block: it.block } : {}), item: it.id });
      return store.commit(events, `${it.id} is in Up next.`);
    }
    if (from === to) return true;
    events.push({ type: 'item.update', item: it.id, assignee: to, status: it.status === 'doing' ? 'open' : it.status });
    if (it.queued) events.push({ type: 'block.unqueue', ...(it.block ? { block: it.block } : {}), item: it.id });
    if (from && from !== HUMAN) {
      events.push({ type: 'msg', auto: true, to: from, text: `Moved ${it.id} (${it.title}) to ${agentName(st, to)}.` });
    }
    if (it.block) {
      const b = st.blocks[it.block];
      if (b && b.holder === from && !isNow(st, from, it.block, Date.now())) {
        events.push({ type: 'block.release', agent: from, block: it.block, outcome: 'handoff', note: `given to ${agentName(st, to)}` });
        events.push({ type: 'block.reserve', agent: to, block: it.block, intent: it.title });
      }
    }
    events.push({ type: 'msg', auto: true, to, text: `Lined up for you: ${it.id} (${it.title})${it.block ? ` in ${store.nameOf(it.block)} (${it.block})` : ''}.` });
    return store.commit(events, `${it.id} is lined up for ${agentName(st, to)}.`);
  },

  sendItem(it, to, anchor) {
    if (!it) return;
    if (it.status === 'doing') {
      const destName = to === 'queue' ? 'General Queue' : agentName(store.live, to);
      store.openPopover({
        key: `mv:${it.id}`,
        anchor,
        title: `Move ${it.id}?`,
        body: `${agentName(store.live, it.assignee)} is working on "${it.title}" right now. Move it to ${destName}?`,
        actions: [{ label: 'Move', cls: 'confirm', run: () => store.moveItem(it, to) }],
      });
    } else {
      store.moveItem(it, to);
    }
  },

  render() {
    refreshDerived();
    emit();
  },
};

function labelOfTree(name) {
  const wt = store.worktrees?.list.find((w) => w.name === name);
  return wt ? worktreeLabel(store.live, wt) : name;
}

function askTree(name, text, done) {
  const wt = store.worktrees?.list.find((w) => w.name === name);
  const agents = (wt?.agents || []).filter((a) => !a.startsWith('wt-'));
  if (agents.length) {
    return store.commit(
      agents.map((to) => ({ type: 'msg', to, text })),
      `${done} ${agents.map((a) => agentName(store.live, a)).join(' and ')} ${agents.length === 1 ? 'gets' : 'get'} it on the next step.`,
    );
  }
  copyText(wt ? `cd "${wt.path}"` : name, `No agent on the board works in ${name}. Copied its cd command.`);
  return Promise.resolve(false);
}

store.act = {
  assign(block, agent) {
    const b = store.live.blocks[block];
    const list = [];
    if (b.holder && b.holder !== agent) {
      list.push({ type: 'block.release', agent: b.holder, block, outcome: 'handoff', note: `given to ${agentName(store.live, agent)}` });
      if (b.holder !== HUMAN) list.push({ type: 'msg', auto: true, to: b.holder, text: `Moved ${store.nameOf(block)} (${block}) to ${agentName(store.live, agent)}. Stop editing there.` });
    }
    list.push({ type: 'block.reserve', agent, block, intent: b.intent || queuedIntent(store.live, b.queued) });
    if (agent !== HUMAN) list.push({ type: 'msg', auto: true, to: agent, text: `Assigned to you: ${store.nameOf(block)} (${block}). \`qb show ${block}\` lists its docs and open items.` });
    return store.commit(list, agent === HUMAN ? `${store.nameOf(block)} is yours now; agents will stay out.` : `${store.nameOf(block)} is ${agentName(store.live, agent)}’s now.`);
  },
  release(block) {
    const b = store.live.blocks[block];
    if (!b?.holder) return Promise.resolve(false);
    const list = [{ type: 'block.release', agent: b.holder, block, outcome: 'parked', note: `released by ${store.humanName()}` }];
    if (b.holder !== HUMAN) list.push({ type: 'msg', auto: true, to: b.holder, text: `Took ${store.nameOf(block)} (${block}) back. Stop editing there.` });
    return store.commit(list, `${store.nameOf(block)} is free for anyone now.`);
  },
  queue(block) {
    const b = store.live.blocks[block];
    const list = [];
    if (b.holder) {
      list.push({ type: 'block.release', agent: b.holder, block, outcome: 'parked', note: 'moved to the queue' });
      if (b.holder !== HUMAN) list.push({ type: 'msg', auto: true, to: b.holder, text: `Moved ${store.nameOf(block)} (${block}) back to the queue. Stop editing there.` });
    }
    list.push({ type: 'block.queue', block, note: b.intent || '' });
    return store.commit(list, `${store.nameOf(block)} is up next; the next free agent picks it up.`);
  },
  unqueue: (block) => store.commit([{ type: 'block.unqueue', block }], `${store.nameOf(block)} is off the queue.`),
  queueItem: (it) => store.commit([{ type: 'block.queue', ...(it.block ? { block: it.block } : {}), item: it.id }], it.block ? `${it.id} is up next, with ${store.nameOf(it.block)}.` : `${it.id} is up next.`),
  unqueueItem: (it) => store.commit([{ type: 'block.unqueue', ...(it.block ? { block: it.block } : {}), item: it.id }], `${it.id} is off the queue.`),
  freeze: (block, on) => store.commit([{ type: 'block.freeze', block, on }], on ? `Froze ${store.nameOf(block)}.` : `Unfroze ${store.nameOf(block)}.`),
  addItem: (item) => store.commit([{ type: 'item.add', item }], item.block ? `Filed in ${store.nameOf(item.block)}. Thanks!` : 'Filed. Thanks!'),
  queueText: (title) => store.commit([{ type: 'item.add', queue: true, item: { kind: 'task', title } }], 'Added to Up next. Whoever picks it up files it in the right block.'),
  updateItem: (id, patch, said) => store.commit([{ type: 'item.update', item: id, ...patch }], said),
  deleteItem: (id) => store.commit([{ type: 'item.delete', item: id }], `Deleted ${id}.`),
  answer: (id, text) => store.commit([{ type: 'item.update', item: id, answer: text, status: 'done' }], 'Answer sent. It reaches the agent on its next step.'),
  applySuggestion(id) {
    const { events } = suggestionPlan(store.live, id);
    if (!events.length) return Promise.resolve(false);
    return store.commit(events, `Applied ${id}.`);
  },
  undoApply(noteId) {
    const note = store.live.notes.find((n) => n.id === noteId);
    const events = undoApplyEvents(store.live, note);
    if (!events.length) return Promise.resolve(false);
    return store.commit(events, `Undid ${note.applied.suggestion}. It waits for you as a suggestion.`);
  },
  message(agent, text) {
    const name = agentName(store.live, agent);
    const soon = readsSoon(store.live, agent, Date.now(), store.sessions);
    return store.commit([{ type: 'msg', to: agent, text }], soon ? `Sent to ${name}.` : `Message left for ${name}. It reaches ${name} the next time it runs.`);
  },
  mergeReady(wt) {
    if (!wt.ahead) {
      toast(wt.dirty ? 'Nothing committed yet. Commit, then queue it.' : `Nothing to merge: no commits ahead of ${store.worktrees?.base || 'the base'}.`);
      return Promise.resolve(false);
    }
    return store.commit(
      [{ type: 'merge.ready', worktree: wt.name, branch: wt.branch, commit: wt.head, ahead: wt.ahead, ...(wt.agents?.length === 1 ? { agent: wt.agents[0] } : {}) }],
      `${labelOfTree(wt.name)} is in the merge queue.`,
    );
  },
  mergeUnready: (name) => store.commit([{ type: 'merge.unready', worktree: name }], `${labelOfTree(name)} is out of the merge queue.`),
  mergeMove(name, to) {
    const ready = Object.values(store.live.merges).filter((m) => m.status === 'ready' && m.worktree !== name).sort((a, b) => a.pos - b.pos);
    if (!store.live.merges[name] || to < 0 || to > ready.length) return Promise.resolve(false);
    const before = ready[to - 1]?.pos;
    const after = ready[to]?.pos;
    const pos = before === undefined ? (after ?? 0) - 1 : after === undefined ? before + 1 : (before + after) / 2;
    return store.commit([{ type: 'merge.order', worktree: name, pos }]);
  },
  copyMerge(name) {
    const entry = store.live.merges[name];
    if (entry) copyText(mergeCommand(entry, store.worktrees?.base), 'Copied the merge command.');
  },
  askFix(name) {
    const row = store.mergeRows.find((r) => r.entry.worktree === name);
    const bad = row?.checks.filter((c) => c.level === 'danger') || [];
    const text = `Your branch can't merge yet: ${bad.map((c) => `${c.text}${c.files ? ` (${c.files.slice(0, 6).join(', ')})` : ''}${c.detail ? ` (${c.detail})` : ''}`).join('; ') || 'it has problems'}. Fix it, commit, and \`qb ready\` again.`;
    return askTree(name, text, 'Asked for a fix.');
  },
  askRebase(name) {
    const base = store.worktrees?.base || 'the base';
    return askTree(name, `Your branch is behind ${base}. Rebase onto ${base} (\`git rebase ${base}\`), run the tests, then \`qb ready\` again.`, 'Asked for a rebase.');
  },
};

function indexEvent(e) {
  const keys = new Set([e.by, typeof e.agent === 'string' ? e.agent : null, e.to && e.to !== '*' ? e.to : null]);
  for (const k of keys) {
    if (!k) continue;
    if (!store.byAgent.has(k)) store.byAgent.set(k, []);
    store.byAgent.get(k).push(e);
  }
}

function replayState(ts) {
  const evs = store.events;
  let f = replayFold;
  if (!f || f.board !== store.board || f.n !== evs.length || ts < f.ts) {
    f = { board: store.board, n: evs.length, i: 0, ts: -Infinity, state: reduce(store.board, []) };
  }
  while (f.i < evs.length && evs[f.i].ts <= ts) apply(f.state, evs[f.i++]);
  f.ts = ts;
  replayFold = f;
  return f.state;
}

function computeView() {
  if (store.replayTs) {
    store.view = replayState(store.replayTs);
    store.viewNow = store.replayTs;
  } else {
    replayFold = null;
    store.view = store.live;
    store.viewNow = Date.now();
  }
  refreshDerived();
}

export function refreshDerived() {
  if (!store.view) return;
  if (!store.replayTs) {
    store.view = store.live;
    store.viewNow = Date.now();
  }
  store.alertList = alerts(store.view, store.viewNow);
  if (store.worktrees) {
    for (const wt of store.worktrees.list) wt.agents = agentsInWorktree(store.view, wt, store.viewNow);
  }
  store.wtIndex = buildWorktreeIndex(store.view, store.worktrees);
  store.mergeRows = store.worktrees ? mergeChecks(store.view, store.worktrees, store.viewNow) : [];
  updateAttention();
}

function openTitle(a) {
  const q = Object.values(store.live.items).find((it) => it.kind === 'question' && it.by === a.id && it.status === 'open');
  return q ? q.title : '';
}

export function updateAttention() {
  if (!store.live || !store.board) return;
  const now = Date.now();
  const waiting = Object.values(store.live.agents).filter((a) => a.id !== HUMAN && !a.leftAt && needsHuman(store.live, a.id, now));
  const count = store.replayTs ? waiting.length : store.inboxCount || waiting.length;
  document.title = `${count ? `(${count}) ` : ''}${store.board.name} QueueBox`;
  const conflicts = alerts(store.live, now).filter((a) => a.kind === 'trespass' || a.kind === 'frozen');
  if (seenAttention.primed && notifyOn() && document.hidden) {
    for (const a of waiting) if (!seenAttention.needs.has(a.id)) notify(`${a.name} needs you`, a.doing || openTitle(a));
    for (const c of conflicts) if (!seenAttention.alerts.has(`${c.agent}|${c.block}`)) notify('Conflict', c.text);
  }
  seenAttention.needs = new Set(waiting.map((a) => a.id));
  seenAttention.alerts = new Set(conflicts.map((c) => `${c.agent}|${c.block}`));
  seenAttention.primed = true;
}

function setBoard(board, events) {
  store.board = board;
  store.events = events.slice();
  store.byAgent = new Map();
  for (const e of store.events) indexEvent(e);
  store.live = reduce(board, store.events);
  document.title = `${board.name} QueueBox`;
  computeView();
  emit();
}

function celebrate(queuedBefore, doneIn) {
  if (queuedBefore > 0 && !queueEntries(store.live).length) {
    toast('The queue is clear. Nice work, everyone.');
    const up = document.querySelector('.win.upnext');
    up?.classList.remove('cheer');
    void up?.offsetWidth;
    up?.classList.add('cheer');
  }
  for (const block of doneIn) {
    const items = Object.values(store.live.items).filter((it) => it.block === block && it.kind !== 'suggestion' && it.kind !== 'note');
    if (items.length > 1 && items.every((it) => it.status === 'done' || it.status === 'wontfix')) {
      toast(`Every item in ${store.nameOf(block)} is done.`);
    }
  }
}

function onVersion(v) {
  if (!v) return;
  if (codeStamp === null || codeStamp === v) {
    codeStamp = v;
    return;
  }
  codeStamp = v;
  reloadDue = true;
  reloadWhenFree();
}

function busy() {
  const searchEl = document.getElementById('search');
  const typed = [...document.querySelectorAll('input, textarea')].some((f) => f.type !== 'checkbox' && f.value.trim() && f !== searchEl);
  return typed || !!document.querySelector('.popover, .solenoid-settings, .map-menu') || !!store.dnd?.active;
}

function reloadWhenFree() {
  if (!reloadDue) return;
  if (!busy()) {
    try {
      sessionStorage.setItem('queuebox.resume', JSON.stringify({ selected: store.selected || null, focusWt: store.focusWt || null, search: store.searchText || '' }));
    } catch {
      // Ignore storage failure.
    }
    location.reload();
    return;
  }
  if (!reloadOffered) {
    reloadOffered = true;
    toast('QueueBox was updated. It reloads as soon as your draft is sent.', 'info', { action: { label: 'Reload Now', run: () => location.reload() } });
  }
}

function resumeView() {
  let r = null;
  try {
    r = JSON.parse(sessionStorage.getItem('queuebox.resume') || 'null');
    sessionStorage.removeItem('queuebox.resume');
  } catch {
    return;
  }
  if (!r) return;
  if (r.search) store.setSearch(r.search);
  if (r.focusWt) store.focusWt = r.focusWt;
  if (r.selected && store.live?.blocks[r.selected]) store.selected = r.selected;
  emit();
}

export async function bootStore() {
  setInterval(() => {
    if (store.view && !store.replayTs) {
      refreshDerived();
      emit();
    }
  }, 5000);
  setInterval(reloadWhenFree, 3000);

  const AWAY_MS = 3 * 60_000;
  let hiddenAt = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS) store.showAway(hiddenAt);
  });

  try {
    const src = await connect({
      onBoard: (board) => setBoard(board, store.events),
      onReset: (events) => setBoard(store.board, events),
      onEvents: (list) => {
        const queuedBefore = queueEntries(store.live).length;
        const doneIn = new Set();
        for (const e of list) {
          const landed = e.type === 'block.release' && e.outcome === 'landed' && !store.replayTs && store.live.blocks[e.block]?.holder;
          const who = landed ? store.live.blocks[e.block].holder : null;
          store.events.push(e);
          indexEvent(e);
          apply(store.live, e);
          if (who) toast(`${agentName(store.live, who)} landed ${store.nameOf(e.block)}.`);
          if (e.type === 'item.update' && e.status === 'done' && store.live.items[e.item]?.block) doneIn.add(store.live.items[e.item].block);
        }
        if (!store.replayTs) celebrate(list.some((e) => e.type === 'block.unqueue') ? 0 : queuedBefore, doneIn);
        refreshDerived();
        emit();
      },
      onWorktrees: (snap) => {
        store.worktrees = snap;
        refreshDerived();
        emit();
      },
      onVersion,
      onSessions: (sessions) => {
        store.sessions = sessions || {};
        emit();
      },
      onStatus: (s, message) => {
        if (s === 'problem') return toast(message, 'error');
        store.connState = s;
        emit();
      },
    });
    store.source = src;
    store.mode = src.mode;
    store.connState = src.mode;
    setBoard(src.board, src.events);
    resumeView();
  } catch (err) {
    store.bootError = err.message;
    store.connState = 'offline';
    emit();
  }
}

export function awayLine(since) {
  const evs = store.events.filter((e) => e.ts >= since);
  const n = (f) => evs.filter(f).length;
  const landed = n((e) => e.type === 'block.release' && e.outcome === 'landed');
  const bugs = n((e) => e.type === 'item.add' && e.item?.kind === 'bug');
  const asked = n((e) => e.type === 'item.add' && e.item?.kind === 'question');
  const failed = n((e) => e.type === 'test' && !e.ok);
  let add = 0;
  let del = 0;
  for (const e of evs) {
    if (e.type === 'touch') {
      add += e.add || 0;
      del += e.del || 0;
    }
  }
  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const parts = [
    landed && plural(landed, 'block landed', 'blocks landed'),
    (add || del) && `+${add} −${del} lines`,
    bugs && plural(bugs, 'bug filed', 'bugs filed'),
    asked && plural(asked, 'question', 'questions'),
    failed && plural(failed, 'failing test run', 'failing test runs'),
  ].filter(Boolean);
  return `Since ${clock(since)}: ${parts.length ? parts.join(', ') : 'nothing new'}.`;
}
