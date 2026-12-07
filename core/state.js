// Event-sourced board state reducer and secondary indexes.
// Pure ES module, zero dependencies: runs in Node and the browser.

import { blockForPath, indexFor, normalizePath } from './glob.js';
import {
  HUMAN, SYSTEM, UNMAPPED, PALETTE, SUB_KEEP, COLOR_HOLD_MS, KEEP,
  validId, given, hash, codename, itemsFor,
} from './schema.js';

const ID_COUNTER = /^(.+?)(\d+)$/;

function trackItemId(state, id) {
  if (!state.nextId || typeof id !== 'string') return;
  const m = ID_COUNTER.exec(id);
  if (m) {
    const prefix = m[1];
    const num = Number(m[2]);
    if (Number.isSafeInteger(num) && num < Number.MAX_SAFE_INTEGER && num > (state.nextId[prefix] || 0)) state.nextId[prefix] = num;
  }
}

function mapAdd(map, key, val) {
  if (!map || !key) return;
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  set.add(val);
}

function mapDel(map, key, val) {
  if (!map || !key) return;
  const set = map.get(key);
  if (set) {
    set.delete(val);
    if (set.size === 0) map.delete(key);
  }
}

function indexItem(state, it) {
  if (!it?.id) return;
  trackItemId(state, it.id);
  if (it.block) mapAdd(state.itemsByBlock, it.block, it.id);
  if (it.assignee) mapAdd(state.itemsByAssignee, it.assignee, it.id);
  if (it.kind === 'question' && it.status === 'open' && it.by) mapAdd(state.openQuestionsByAgent, it.by, it.id);
  if (it.assignee && it.status === 'blocked' && it.kind !== 'suggestion') mapAdd(state.blockedItemsByAgent, it.assignee, it.id);
  if (it.queued && it.status !== 'done' && it.status !== 'wontfix') state.queuedItems?.add(it.id);
}

function unindexItem(state, it) {
  if (!it?.id) return;
  if (it.block) mapDel(state.itemsByBlock, it.block, it.id);
  if (it.assignee) mapDel(state.itemsByAssignee, it.assignee, it.id);
  if (it.kind === 'question' && it.by) mapDel(state.openQuestionsByAgent, it.by, it.id);
  if (it.assignee) mapDel(state.blockedItemsByAgent, it.assignee, it.id);
  state.queuedItems?.delete(it.id);
}

export function hasAssignedItem(state, agentId, pred) {
  for (const it of itemsFor(state, state.itemsByAssignee, agentId)) {
    if (it.assignee === agentId && pred(it)) return true;
  }
  return false;
}

export function createState(board) {
  const blocks = Object.create(null);
  for (const b of board.blocks) blocks[b.id] = freshBlock(b.id);
  blocks[UNMAPPED] = freshBlock(UNMAPPED);
  const items = Object.create(null);
  const state = {
    board,
    index: indexFor(board.blocks),
    blocks,
    agents: Object.create(null),
    items,
    deleted: [],
    nextId: Object.create(null),
    itemsByBlock: new Map(),
    itemsByAssignee: new Map(),
    openQuestionsByAgent: new Map(),
    blockedItemsByAgent: new Map(),
    queuedItems: new Set(),
    trespass: [],
    notes: [],
    merges: Object.create(null),
    mergeSeq: 0,
    queueSeq: 0,
    count: 0,
    firstTs: 0,
    lastTs: 0,
    staleMs: (board.staleAfterMin ?? 30) * 60_000,
  };
  for (const it of board.items || []) {
    const item = { status: 'open', source: 'import', history: [], ...it };
    items[it.id] = item;
    indexItem(state, item);
  }
  ensureAgent(state, HUMAN, 0, { name: board.human?.name || 'You', kind: 'human' });
  return state;
}

function freshBlock(id) {
  return { id, holder: null, since: 0, by: null, intent: '', watchers: Object.create(null), queued: null, whole: null, frozen: null, touches: [], test: null, history: [], added: 0, removed: 0 };
}

function ensureAgent(state, id, ts, info = {}) {
  let a = state.agents[id];
  if (!a) {
    a = state.agents[id] = {
      id,
      name: info.name || (id === HUMAN ? 'You' : codename(id)),
      kind: info.kind || (id === HUMAN ? 'human' : id.startsWith('cc-') ? 'Claude Code' : id.startsWith('cx-') ? 'Codex' : id.startsWith('oc-') ? 'OpenCode' : id.startsWith('ag-') ? 'Antigravity' : id.startsWith('wt-') ? 'worktree' : 'agent'),
      worktree: info.worktree || '',
      pty: info.pty || '',
      addr: info.addr || null,
      color: info.color || pickColor(state, id, ts),
      model: info.model || '',
      where: info.where || '',
      task: '',
      status: 'idle',
      statusSince: ts,
      doing: '',
      joinedAt: ts,
      lastSeen: ts,
      leftAt: 0,
      held: [],
      watching: [],
      touches: [],
      inbox: [],
      asked: [],
      edits: 0,
      added: 0,
      removed: 0,
      tests: 0,
      lastRun: null,
      lastTest: null,
      activity: null,
      subs: [],
      finishing: 0,
    };
  }
  return a;
}

function pickColor(state, id, ts) {
  if (id === HUMAN) return '';
  const used = new Set(Object.values(state.agents).filter((a) => a.id !== HUMAN && !a.leftAt && ts - a.lastSeen <= COLOR_HOLD_MS).map((a) => a.color));
  return PALETTE.find((c) => !used.has(c)) || PALETTE[hash(id) % PALETTE.length];
}

function setStatus(a, status, ts) {
  if (a.status !== status) a.statusSince = ts;
  a.status = status;
}

function push(list, entry) {
  list.push(entry);
  if (list.length > KEEP) list.splice(0, list.length - KEEP);
}

function addUnique(list, v) {
  if (!list.includes(v)) list.push(v);
}

function remove(list, v) {
  const i = list.indexOf(v);
  if (i >= 0) list.splice(i, 1);
}

function releaseInternal(state, b, ts, outcome, note, by) {
  const holder = b.holder;
  if (!holder) return;
  b.history.push({ agent: holder, from: b.since, to: ts, outcome: outcome || 'parked', intent: b.intent, note: note || '', by });
  const a = state.agents[holder];
  if (a) remove(a.held, b.id);
  b.holder = null;
  b.since = 0;
  b.intent = '';
}

function closeQuestion(state, it, ts) {
  if (it.kind !== 'question' || !it.by || !state.agents[it.by]) return;
  const asker = state.agents[it.by];
  remove(asker.asked, it.id);
  if (asker.status === 'waiting' && !asker.asked.length) setStatus(asker, 'working', ts);
}

function queueItemState(state, it, e, actor) {
  unindexItem(state, it);
  it.queued = { pos: ++state.queueSeq, ts: e.ts, by: actor };
  // Back on the queue it is the team's: nobody's, and open.
  it.assignee = null;
  if (it.status === 'doing' || it.status === 'blocked') it.status = 'open';
  it.history.push({ ts: e.ts, by: actor, status: it.status, note: 'queued' });
  indexItem(state, it);
}

function markMergeLanded(state, e) {
  const m = state.merges[e.worktree];
  if (m) {
    m.status = 'landed';
    m.landedAt = e.ts;
    if (e.commit) m.commit = e.commit;
  }
}

export function reduce(board, events, untilTs = Infinity) {
  const state = createState(board);
  for (const e of events) {
    if (e.ts > untilTs) continue;
    apply(state, e);
  }
  return state;
}

// Whether a logged event can be folded at all: skips malformed/unsafe events rather than letting them reach state keys.
function foldable(e) {
  if (!e || typeof e.ts !== 'number' || !Number.isFinite(e.ts)) return false;
  if (!validId(e.by || HUMAN)) return false;
  if (typeof e.agent === 'string' && !validId(e.agent)) return false;
  if (given(e.block) && !validId(e.block)) return false;
  if (given(e.worktree) && !validId(e.worktree)) return false;
  if (given(e.to) && e.to !== '*' && !validId(e.to)) return false;
  if (given(e.assignee) && !validId(e.assignee)) return false;
  if ((e.type === 'item.update' || e.type === 'item.delete') && !validId(e.item)) return false;
  if (e.type === 'item.add' && given(e.item?.id) && !validId(e.item.id)) return false;
  if (e.type === 'item.add' && given(e.item?.assignee) && !validId(e.item.assignee)) return false;
  return true;
}

// A block's queue summary for the page, from its whole-block entry and its queued items: null when it has none.
function syncQueued(state, b) {
  const items = itemsFor(state, state.itemsByBlock, b.id)
    .filter((it) => it.block === b.id && it.queued && it.status !== 'done' && it.status !== 'wontfix')
    .sort((x, y) => x.queued.pos - y.queued.pos);
  if (!b.whole && !items.length) {
    b.queued = null;
    return;
  }
  const first = b.whole || items[0].queued;
  b.queued = { ts: first.ts, note: b.whole?.note || '', items: items.map((it) => it.id), pos: Math.min(b.whole?.pos ?? Infinity, items[0]?.queued.pos ?? Infinity), by: first.by, whole: !!b.whole };
}

function queuedIntentText(state, queued) {
  if (!queued) return '';
  if (queued.note) return queued.note;
  return (queued.items || []).map((iid) => state.items[iid]?.title).filter(Boolean).join('; ');
}

// What a reservation takes from the queue: the block's whole entry, and the items it names (`take`).
function takeQueued(state, b, target, e, actor) {
  const ids = Array.isArray(e.take) ? e.take : b.queued?.items || [];
  for (const iid of ids) {
    const it = state.items[iid];
    if (!it || it.block !== b.id || it.status === 'done' || it.status === 'wontfix') continue;
    unindexItem(state, it);
    it.status = 'doing';
    it.assignee = target.id;
    it.queued = null;
    it.history.push({ ts: e.ts, by: actor, status: 'doing', note: `taken with ${b.id}` });
    indexItem(state, it);
    if (target.id !== HUMAN) target.task = `${it.id}: ${it.title}`;
  }
  b.whole = null;
  syncQueued(state, b);
}

// Events that don't say their author is working here (filing, messaging, reshaping the board).
function passive(e) {
  if (e.type === 'item.add') return e.item?.kind !== 'question';
  return ['item.update', 'item.delete', 'msg', 'msg.read', 'board.change', 'block.queue', 'block.unqueue', 'block.freeze'].includes(e.type);
}

export function apply(state, e) {
  if (!foldable(e)) return state;
  state.count++;
  if (!state.firstTs) state.firstTs = e.ts;
  state.lastTs = Math.max(state.lastTs, e.ts);
  const actor = e.by || HUMAN;
  if (actor === SYSTEM) {
    if (e.type === 'merge.landed') markMergeLanded(state, e);
    return state;
  }
  const offBoard = actor !== HUMAN && passive(e) && (!state.agents[actor] || state.agents[actor].leftAt);
  const me = ensureAgent(state, actor, e.ts, e.type === 'agent.join' ? e.agent : undefined);
  if (offBoard) {
    if (!me.leftAt) {
      me.leftAt = e.ts;
      me.joinedAt = 0;
      me.status = 'done';
    }
  } else {
    me.lastSeen = Math.max(me.lastSeen, e.ts);
    if (e.activity !== undefined && actor !== HUMAN) me.activity = e.activity ? { tag: e.activity, ts: e.ts } : null;
    if (me.leftAt && e.type !== 'agent.leave' && actor !== HUMAN) {
      me.leftAt = 0;
      if (!me.joinedAt) me.joinedAt = e.ts;
    }
  }
  const target = typeof e.agent === 'string' && (e.agent === actor || actor === HUMAN) ? ensureAgent(state, e.agent, e.ts) : me;

  switch (e.type) {
    case 'agent.join': {
      const info = e.agent || {};
      for (const k of ['name', 'kind', 'model', 'where', 'color', 'worktree']) if (info[k]) me[k] = info[k];
      if (info.pty !== undefined) me.pty = info.pty;
      if (info.addr !== undefined) me.addr = info.addr;
      if (me.leftAt || !me.joinedAt) me.joinedAt = e.ts;
      me.leftAt = 0;
      if (e.task) me.task = e.task;
      setStatus(me, e.task ? 'working' : 'idle', e.ts);
      break;
    }
    case 'agent.status': {
      if (e.status) setStatus(target, e.status, e.ts);
      if (e.doing !== undefined) {
        if (!e.auto) target.said = e.doing;
        target.doing = !e.auto || e.urgent || !target.said ? e.doing : target.said;
      }
      if (e.task !== undefined) target.task = e.task;
      if (e.name) target.name = e.name;
      if (typeof e.last === 'string') target.last = { text: e.last, ts: e.ts };
      break;
    }
    case 'agent.finish': {
      target.finishing = e.on === false ? 0 : e.ts;
      break;
    }
    case 'agent.sub': {
      const subs = me.subs || (me.subs = []);
      let s = subs.find((x) => (e.sub && x.id === e.sub) || (e.aid && x.aid === e.aid));
      if (!s) {
        if (!e.desc) break;
        s = { id: e.sub || e.aid, aid: '', desc: '', kind: '', state: 'running', since: e.ts, end: 0 };
        subs.push(s);
        if (subs.length > SUB_KEEP) subs.splice(0, subs.length - SUB_KEEP);
      }
      if (e.aid) s.aid = e.aid;
      if (e.desc) s.desc = e.desc;
      if (e.kind) s.kind = e.kind;
      if (e.state && e.state !== 'running' && s.state === 'running') {
        s.state = e.state;
        s.end = e.ts;
      }
      break;
    }
    case 'agent.beat':
      break;
    case 'agent.leave': {
      for (const id of [...target.held]) releaseInternal(state, state.blocks[id], e.ts, e.outcome || 'parked', e.note, actor);
      for (const id of target.watching) if (state.blocks[id]) delete state.blocks[id].watchers[target.id];
      target.watching = [];
      target.leftAt = e.ts;
      setStatus(target, 'done', e.ts);
      target.doing = e.note || '';
      break;
    }
    case 'block.reserve': {
      const b = state.blocks[e.block];
      if (!b) break;
      if (e.mode === 'watch') {
        b.watchers[target.id] = e.ts;
        addUnique(target.watching, b.id);
        break;
      }
      if (e.block === UNMAPPED) {
        takeQueued(state, b, target, e, actor);
        if (target.id !== HUMAN && target.status !== 'blocked') setStatus(target, 'working', e.ts);
        break;
      }
      if (b.holder === target.id) {
        if (e.intent) b.intent = e.intent;
        if (e.take) takeQueued(state, b, target, e, actor);
        if (e.intent && !e.auto && target.id !== HUMAN) target.task = e.intent;
        break;
      }
      if (b.holder) releaseInternal(state, b, e.ts, 'taken', `taken by ${target.name}`, actor);
      b.holder = target.id;
      b.since = e.ts;
      b.by = actor;
      b.intent = e.intent || queuedIntentText(state, b.queued);
      takeQueued(state, b, target, e, actor);
      delete b.watchers[target.id];
      remove(target.watching, b.id);
      addUnique(target.held, b.id);
      if (target.id !== HUMAN && target.status !== 'blocked') setStatus(target, 'working', e.ts);
      if (b.intent && !e.auto && target.id !== HUMAN) target.task = b.intent;
      break;
    }
    case 'block.release': {
      const b = state.blocks[e.block];
      if (!b) break;
      if (b.watchers[target.id] && b.holder !== target.id) {
        delete b.watchers[target.id];
        remove(target.watching, b.id);
        break;
      }
      if (b.holder && (b.holder === target.id || actor === HUMAN)) {
        releaseInternal(state, b, e.ts, e.outcome, e.note, actor);
      }
      break;
    }
    case 'block.queue': {
      if (!e.block && e.item) {
        const it = state.items[e.item];
        if (it && !it.block && !it.queued) queueItemState(state, it, e, actor);
        break;
      }
      const b = state.blocks[e.block];
      if (!b) break;
      if (e.item) {
        const it = state.items[e.item];
        if (it && !it.queued) queueItemState(state, it, e, actor);
      } else if (!b.whole) b.whole = { ts: e.ts, note: e.note || '', pos: ++state.queueSeq, by: actor };
      else if (e.note) b.whole.note = e.note;
      syncQueued(state, b);
      break;
    }
    case 'block.unqueue': {
      if (!e.block && e.item) {
        const it = state.items[e.item];
        if (it && !it.block) {
          it.queued = null;
          state.queuedItems?.delete(e.item);
        }
        break;
      }
      const b = state.blocks[e.block];
      if (!b) break;
      if (e.item) {
        if (state.items[e.item]) {
          state.items[e.item].queued = null;
          state.queuedItems?.delete(e.item);
        }
      } else b.whole = null;
      syncQueued(state, b);
      break;
    }
    case 'block.freeze': {
      const b = state.blocks[e.block];
      if (b) b.frozen = e.on === false ? null : { ts: e.ts, note: e.note || '', by: actor };
      break;
    }
    case 'item.add': {
      const it = e.item;
      if (!it?.id) break;
      const prev = state.items[it.id];
      if (prev) unindexItem(state, prev);
      const item = {
        kind: 'task',
        block: null,
        detail: '',
        ...it,
        status: it.status || 'open',
        source: 'board',
        createdAt: e.ts,
        by: actor,
        history: [],
      };
      state.items[it.id] = item;
      if (e.queue === true && !item.block) item.queued = { pos: ++state.queueSeq, ts: e.ts, by: actor };
      indexItem(state, item);
      if (prev?.queued && state.blocks[prev.block]) syncQueued(state, state.blocks[prev.block]);
      if (it.kind === 'question') {
        addUnique(me.asked, it.id);
        if (actor !== HUMAN) setStatus(me, 'waiting', e.ts);
      }
      break;
    }
    case 'item.update': {
      const it = state.items[e.item];
      if (!it) break;
      unindexItem(state, it);
      const before = it.status;
      const wasBlock = it.block;
      for (const k of ['status', 'title', 'block', 'assignee', 'answer', 'detail']) {
        if (e[k] !== undefined) it[k] = k === 'assignee' ? (e[k] || null) : e[k];
      }
      const worker = e.assignee || (e.status === 'doing' && actor !== HUMAN ? actor : null);
      if (worker && worker !== HUMAN && state.agents[worker] && it.kind !== 'question' && it.kind !== 'suggestion' && it.status !== 'done' && it.status !== 'wontfix') state.agents[worker].task = `${it.id}: ${it.title}`;
      it.history.push({ ts: e.ts, by: actor, status: it.status, note: e.note || '' });
      if (it.kind === 'question' && e.answer && it.by && state.agents[it.by]) {
        const asker = state.agents[it.by];
        asker.inbox.push({ id: e.id, ts: e.ts, from: actor, text: `Answer to ${it.id} (${it.title}): ${e.answer}` });
        if (it.status === 'open') it.status = 'done';
      }
      let needSyncWasBlock = false;
      if (it.queued && (e.assignee || ['doing', 'done', 'wontfix'].includes(it.status) || (e.block !== undefined && e.block !== wasBlock))) {
        it.queued = null;
        if (state.blocks[wasBlock]) needSyncWasBlock = true;
      }
      if (it.status !== 'open' && before === 'open') closeQuestion(state, it, e.ts);
      indexItem(state, it);
      if (needSyncWasBlock) syncQueued(state, state.blocks[wasBlock]);
      break;
    }
    case 'item.delete': {
      const it = state.items[e.item];
      if (!it) break;
      unindexItem(state, it);
      trackItemId(state, e.item);
      delete state.items[e.item];
      state.deleted.push(e.item);
      if (it.queued && state.blocks[it.block]) syncQueued(state, state.blocks[it.block]);
      closeQuestion(state, it, e.ts);
      break;
    }
    case 'touch': {
      const op = e.op || 'edit';
      if (op === 'run') {
        target.lastRun = { ts: e.ts, cmd: e.cmd || '' };
        push(target.touches, { ts: e.ts, op, cmd: e.cmd || '', block: null, file: '' });
        break;
      }
      for (const [i, raw] of (e.files || []).entries()) {
        const file = normalizePath(raw);
        const id = blockForPath(state.index, file) || UNMAPPED;
        const sameBlock = !Array.isArray(e.blocks) || e.blocks[i] === undefined || e.blocks[i] === id;
        const b = state.blocks[id];
        push(b.touches, { ts: e.ts, agent: target.id, file, op });
        push(target.touches, { ts: e.ts, file, block: id, op });
        if (op === 'edit') {
          target.edits++;
          if ((e.files || []).length === 1) {
            target.added += e.add || 0;
            target.removed += e.del || 0;
            b.added += e.add || 0;
            b.removed += e.del || 0;
          }
          if (!sameBlock) {
            // Moved into this block since: its activity, not a trespass.
          } else if (b.holder && b.holder !== target.id) {
            push(state.trespass, { ts: e.ts, agent: target.id, block: id, holder: b.holder, file, kind: 'held' });
          } else if (b.frozen) {
            push(state.trespass, { ts: e.ts, agent: target.id, block: id, holder: null, file, kind: 'frozen' });
          }
        }
      }
      break;
    }
    case 'test': {
      let ids = e.blocks && e.blocks.length ? e.blocks : [...target.held];
      if (!ids.length) ids = recentBlocks(target, e.ts, 15 * 60_000);
      for (const id of ids) {
        const b = state.blocks[id];
        if (b) b.test = { ok: !!e.ok, ts: e.ts, summary: e.summary || '', agent: target.id };
      }
      target.tests++;
      target.lastTest = { ok: !!e.ok, ts: e.ts, summary: e.summary || '' };
      break;
    }
    case 'board.change': {
      for (const [from, to] of Object.entries(e.remap || {})) {
        if (!state.blocks[to]) continue;
        const list = itemsFor(state, state.itemsByBlock, from);
        let movedQueued = false;
        for (const it of list) {
          if (it.block !== from || it.status === 'done' || it.status === 'wontfix') continue;
          unindexItem(state, it);
          it.block = to;
          it.history.push({ ts: e.ts, by: actor, status: it.status, note: `moved from ${from} with the board` });
          indexItem(state, it);
          if (it.queued) movedQueued = true;
        }
        if (movedQueued) {
          if (state.blocks[from]) syncQueued(state, state.blocks[from]);
          syncQueued(state, state.blocks[to]);
        }
      }
      break;
    }
    case 'note': {
      push(state.notes, { id: e.id, ts: e.ts, agent: target.id, text: e.text || '', block: e.block || null, ...(e.applied ? { applied: e.applied } : {}) });
      break;
    }
    case 'msg': {
      const to = e.to === '*' ? Object.values(state.agents).filter((a) => !a.leftAt && a.id !== HUMAN) : [state.agents[e.to]].filter(Boolean);
      for (const a of to) a.inbox.push({ id: e.id, ts: e.ts, from: actor, text: e.text || '' });
      break;
    }
    case 'msg.read': {
      const ids = new Set(e.ids || []);
      target.inbox = target.inbox.filter((m) => !ids.has(m.id) && !(e.upTo && m.ts <= e.upTo));
      break;
    }
    case 'merge.ready': {
      const prev = state.merges[e.worktree];
      state.merges[e.worktree] = {
        worktree: e.worktree,
        branch: e.branch || '',
        commit: e.commit || '',
        ahead: Number.isFinite(e.ahead) ? e.ahead : null,
        note: e.note || '',
        agent: target.id,
        readyAt: e.ts,
        pos: prev && prev.status === 'ready' ? prev.pos : ++state.mergeSeq,
        status: 'ready',
        landedAt: 0,
      };
      break;
    }
    case 'merge.unready': {
      delete state.merges[e.worktree];
      break;
    }
    case 'merge.order': {
      const m = state.merges[e.worktree];
      if (m) m.pos = Number(e.pos);
      break;
    }
    case 'merge.landed': {
      markMergeLanded(state, e);
      break;
    }
    default:
      break;
  }
  return state;
}

function recentBlocks(agent, now, windowMs) {
  const out = [];
  for (let i = agent.touches.length - 1; i >= 0; i--) {
    const t = agent.touches[i];
    if (now - t.ts > windowMs) break;
    if (t.block && t.block !== UNMAPPED && !out.includes(t.block)) out.push(t.block);
  }
  return out;
}
