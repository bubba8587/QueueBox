// Read-only selectors, queue queries, block search, and text formatters over board state.
// Pure ES module, zero dependencies: runs in Node and the browser.

import { HUMAN, SYSTEM, UNMAPPED, NEEDS_HUMAN, codename, itemsFor } from './schema.js';
import { hasAssignedItem } from './state.js';

export function blockMeta(state, id) {
  if (id === UNMAPPED) return { id, name: 'Unmapped files', district: null, about: 'Files no block claims. Add them to a block in the board config.' };
  return state.board.blocks.find((b) => b.id === id) || null;
}

export function agentName(state, id) {
  if (id === SYSTEM) return 'QueueBox';
  return state.agents[id]?.name || (id === HUMAN ? 'You' : codename(id));
}

function quietLimit(state, a) {
  return NEEDS_HUMAN.includes(a.status) ? state.staleMs * 4 : state.staleMs;
}

export function isStale(state, agentId, now) {
  const a = state.agents[agentId];
  if (!a || agentId === HUMAN) return false;
  if (a.leftAt) return true;
  return now - a.lastSeen > quietLimit(state, a);
}

// Whether the agent is waiting on the human right now (T85, B11).
export function needsHuman(state, agentId, now) {
  const p = presence(state, agentId, now);
  return p === 'waiting' || p === 'blocked';
}

const blockedAt = (it) => (it.history || []).findLast((h) => h.status === 'blocked')?.ts || it.createdAt || 0;

// The items assigned to an agent that are marked blocked, oldest first (T85).
export function blockedItems(state, agentId) {
  return itemsFor(state, state.blockedItemsByAgent, agentId)
    .filter((it) => it.assignee === agentId && it.status === 'blocked' && it.kind !== 'suggestion')
    .sort((x, y) => blockedAt(x) - blockedAt(y));
}

// What an agent's window shows as its state.
export function presence(state, agentId, now) {
  const a = state.agents[agentId];
  if (!a) return 'gone';
  if (agentId === HUMAN) return 'here';
  if (a.leftAt) return 'gone';
  if (now - a.lastSeen > quietLimit(state, a)) return 'stale';
  if (openQuestions(state, agentId).length) return 'waiting';
  if (a.status !== 'working' && a.status !== 'waiting' && blockedItems(state, agentId).length && !hasAssignedItem(state, agentId, (it) => it.status === 'doing')) return 'blocked';
  return a.status;
}

// Idle with nothing to do: its turn is over, reserves nothing, no open/doing/blocked items assigned.
export function isIdleFree(state, agentId, now) {
  const a = state.agents[agentId];
  if (!a || agentId === HUMAN) return false;
  const p = presence(state, agentId, now);
  if (p !== 'review' && p !== 'idle') return false;
  if (a.held.length) return false;
  return !hasAssignedItem(state, agentId, (it) => it.status === 'open' || it.status === 'doing' || it.status === 'blocked');
}

const WAKEABLE_SESSION_KINDS = new Set(['background', 'pty', 'inbox', 'codex', 'opencode', 'antigravity']);

export function readsSoon(state, agentId, now, sessions = null) {
  const p = presence(state, agentId, now);
  const tag = state.agents[agentId]?.activity?.tag;
  if (p === 'working' || (p === 'waiting' && tag === 'permission')) return true;
  return WAKEABLE_SESSION_KINDS.has(sessions?.[agentId]?.kind) && state.board?.nudgeIdle !== false;
}

export function activityOf(state, agentId, now) {
  const a = state.agents[agentId];
  const p = presence(state, agentId, now);
  if (!a || !['working', 'waiting', 'blocked'].includes(p)) return '';
  if (openQuestions(state, agentId).length) return 'question';
  const tag = a.activity?.tag || '';
  return tag === p ? '' : tag;
}

export function presenceSince(state, agentId, now) {
  const a = state.agents[agentId];
  if (!a) return now;
  const p = presence(state, agentId, now);
  if (p === 'gone') return a.leftAt;
  if (p === 'stale') return a.lastSeen;
  const asked = openQuestions(state, agentId).map((q) => q.createdAt);
  if (p === 'waiting' && asked.length) return Math.min(...asked);
  if (p === 'blocked' && a.status !== 'blocked') return blockedAt(blockedItems(state, agentId)[0]);
  return a.statusSince || a.joinedAt;
}

export function openQuestions(state, agentId) {
  return itemsFor(state, state.openQuestionsByAgent, agentId)
    .filter((it) => it.kind === 'question' && it.by === agentId && it.status === 'open');
}

export function heat(block, now, halfLifeMs = 20 * 60_000) {
  let h = 0;
  for (const t of block.touches) {
    const age = Math.max(0, now - t.ts);
    const w = t.op === 'edit' ? 1 : t.op === 'read' ? 0.3 : 0.2;
    h += w * 0.5 ** (age / halfLifeMs);
  }
  return h;
}

export function itemCounts(state, blockId) {
  const c = { bug: 0, task: 0, decision: 0, question: 0, note: 0, open: 0, doing: 0, done: 0 };
  for (const it of itemsFor(state, state.itemsByBlock, blockId)) {
    if (it.block !== blockId) continue;
    if (it.status === 'done' || it.status === 'wontfix') {
      c.done++;
      continue;
    }
    c[it.kind] = (c[it.kind] || 0) + 1;
    c.open++;
    if (it.status === 'doing') c.doing++;
  }
  return c;
}

export function recentToucher(block, now, windowMs = 30 * 60_000) {
  for (let i = block.touches.length - 1; i >= 0; i--) {
    const t = block.touches[i];
    if (now - t.ts > windowMs) return null;
    if (t.agent) return t.agent;
  }
  return null;
}

export function footprints(block, now, windowMs = 60 * 60_000) {
  const seen = new Set();
  for (let i = block.touches.length - 1; i >= 0; i--) {
    const t = block.touches[i];
    if (now - t.ts > windowMs) break;
    if (t.agent && t.agent !== block.holder) seen.add(t.agent);
  }
  return [...seen];
}

export function alerts(state, now) {
  const out = [];
  const seen = new Set();
  for (let i = state.trespass.length - 1; i >= 0; i--) {
    const t = state.trespass[i];
    if (now - t.ts > 3 * 3600_000) break;
    const key = `${t.agent}|${t.block}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const b = state.blocks[t.block];
    if (t.kind === 'held' && b.holder !== t.holder) continue;
    if (t.kind === 'frozen' && !b.frozen) continue;
    const name = blockMeta(state, t.block)?.name || t.block;
    out.push({
      kind: t.kind === 'frozen' ? 'frozen' : 'trespass',
      severity: 'high',
      ts: t.ts,
      block: t.block,
      agent: t.agent,
      text:
        t.kind === 'frozen'
          ? `${agentName(state, t.agent)} edited ${t.file.split('/').pop()} in frozen ${name}`
          : `${agentName(state, t.agent)} edited ${t.file.split('/').pop()} in ${agentName(state, t.holder)}'s ${name}`,
    });
  }
  for (const b of Object.values(state.blocks)) {
    if (b.holder && b.holder !== HUMAN && isStale(state, b.holder, now)) {
      const a = state.agents[b.holder];
      out.push({
        kind: 'stale',
        severity: 'medium',
        ts: a.lastSeen,
        block: b.id,
        agent: b.holder,
        text: `${a.name} went quiet with ${blockMeta(state, b.id)?.name || b.id} reserved`,
      });
    }
    if (b.test && !b.test.ok && now - b.test.ts < 6 * 3600_000) {
      out.push({
        kind: 'failing',
        severity: 'high',
        ts: b.test.ts,
        block: b.id,
        agent: b.test.agent,
        text: `${blockMeta(state, b.id)?.name || b.id}: ${b.test.summary || 'tests fail'}`,
      });
    }
  }
  const questions = state.openQuestionsByAgent
    ? [...state.openQuestionsByAgent.entries()].flatMap(([aid, ids]) => (aid && aid !== HUMAN ? [...ids].map((id) => state.items[id]).filter(Boolean) : []))
    : Object.values(state.items);
  for (const it of questions) {
    if (it.kind === 'question' && it.status === 'open' && it.by && it.by !== HUMAN) {
      out.push({ kind: 'question', severity: 'medium', ts: it.createdAt, block: it.block, agent: it.by, item: it.id, text: `${agentName(state, it.by)} asks: ${it.title}` });
    }
  }
  const rank = { high: 0, medium: 1, low: 2 };
  return out.sort((a, b) => rank[a.severity] - rank[b.severity] || b.ts - a.ts);
}

export function mergeQueue(state, now) {
  const all = Object.values(state.merges);
  const ready = all.filter((m) => m.status === 'ready').sort((a, b) => a.pos - b.pos);
  const done = all.filter((m) => m.status === 'landed' && now - m.landedAt < 10 * 60_000).sort((a, b) => b.landedAt - a.landedAt).slice(0, 2);
  return [...ready, ...done];
}

export function queuedIntent(state, queued) {
  if (!queued) return '';
  if (queued.note) return queued.note;
  return (queued.items || []).map((iid) => state.items[iid]?.title).filter(Boolean).join('; ');
}

export function queueEntries(state) {
  const out = [];
  for (const b of Object.values(state.blocks)) if (b.whole) out.push({ kind: 'block', block: b.id, pos: b.whole.pos, note: b.whole.note });
  const candidates = state.queuedItems ? [...state.queuedItems].map((id) => state.items[id]).filter(Boolean) : Object.values(state.items);
  for (const it of candidates) {
    if (it.queued && it.status !== 'done' && it.status !== 'wontfix') out.push({ kind: 'item', item: it.id, block: it.block || null, pos: it.queued.pos });
  }
  return out.sort((x, y) => x.pos - y.pos);
}

export function nextFor(state, agentId, skip = new Set()) {
  if (state.agents[agentId]?.finishing) return null;
  const promised = new Set([...skip].map((k) => (k.startsWith('block:') ? k.slice(6) : state.items[k]?.block)).filter(Boolean));
  for (const q of queueEntries(state)) {
    const key = q.kind === 'item' ? q.item : `block:${q.block}`;
    if (skip.has(key)) continue;
    const b = q.block ? state.blocks[q.block] : null;
    if (q.block && (promised.has(q.block) || !b || b.frozen || (b.holder && b.holder !== agentId))) continue;
    return { ...q, key };
  }
  return null;
}

export function queue(state) {
  return Object.values(state.blocks)
    .filter((b) => b.queued)
    .sort((a, b) => a.queued.pos - b.queued.pos);
}

export function findBlock(state, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { error: 'Name a block.' };
  const blocks = state.board.blocks;
  const exact = blocks.find((b) => b.id.toLowerCase() === q || b.name.toLowerCase() === q);
  if (exact) return { block: exact };
  const hits = blocks.filter((b) => b.id.toLowerCase().includes(q) || b.name.toLowerCase().includes(q) || (b.keywords || []).some((k) => k.toLowerCase() === q));
  if (hits.length === 1) return { block: hits[0] };
  if (hits.length > 1) return { error: `"${query}" matches ${hits.length} blocks: ${hits.map((b) => b.id).join(', ')}.`, suggestions: hits.map((b) => b.id) };
  const close = blocks
    .map((b) => ({ b, d: Math.min(distance(q, b.id.toLowerCase()), distance(q, b.name.toLowerCase())) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, 3)
    .map((x) => x.b.id);
  return { error: `No block named "${query}". Closest: ${close.join(', ')}. \`qb blocks\` lists them all.`, suggestions: close };
}

export function distance(a, b) {
  const m = a.length;
  const n = b.length;
  const row = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[n];
}

export function ago(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ${m % 60 ? `${m % 60} min` : ''}`.trim();
  return `${Math.round(h / 24)} days`;
}

export function clock(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function describeEvent(state, e) {
  const who = agentName(state, typeof e.agent === 'string' ? e.agent : e.by || HUMAN);
  const by = agentName(state, e.by || HUMAN);
  const block = (id) => blockMeta(state, id)?.name || id;
  const onBehalf = typeof e.agent === 'string' && e.agent !== e.by ? ` (by ${by})` : '';
  switch (e.type) {
    case 'agent.join':
      return `${who} joined${e.task ? `: ${e.task}` : ''}`;
    case 'agent.leave':
      return `${who} left${e.note ? `: ${e.note}` : ''}`;
    case 'agent.status':
      return e.doing ? `${who}: ${e.doing}` : `${who} is ${e.status || 'updated'}`;
    case 'agent.beat':
      return `${who} checked in`;
    case 'agent.finish':
      return `${agentName(state, e.by || HUMAN)} ${e.on === false ? 'resumed' : 'asked'} ${agentName(state, e.agent)}${e.on === false ? '' : ' to finish and stop'}`;
    case 'agent.sub':
      return e.state === 'failed' ? `${who}'s subagent failed${e.desc ? `: ${e.desc}` : ''}` : e.state === 'done' ? `${who}'s subagent finished${e.desc ? `: ${e.desc}` : ''}` : `${who} started a subagent: ${e.desc || e.kind || 'unnamed'}`;
    case 'block.reserve':
      return e.mode === 'watch' ? `${who} is watching ${block(e.block)}` : `${who} reserved ${block(e.block)}${e.intent ? `: ${e.intent}` : ''}${onBehalf}`;
    case 'block.release':
      return `${who} released ${block(e.block)}${e.outcome ? ` (${e.outcome})` : ''}${e.note ? `: ${e.note}` : ''}${onBehalf}`;
    case 'block.queue':
      if (e.item) return `${by} queued ${e.item}${e.block ? ` in ${block(e.block)}` : ''}${state.items[e.item] ? `: ${state.items[e.item].title}` : ''}`;
      return `${by} queued ${block(e.block)}${e.note ? `: ${e.note}` : ''}`;
    case 'block.unqueue':
      return e.item ? `${by} took ${e.item} off the queue` : `${by} took ${block(e.block)} off the queue`;
    case 'block.freeze':
      return e.on === false ? `${by} unfroze ${block(e.block)}` : `${by} froze ${block(e.block)}${e.note ? `: ${e.note}` : ''}`;
    case 'item.add':
      return `${by} filed ${e.item.kind || 'task'} ${e.item.id}${e.item.block ? ` in ${block(e.item.block)}` : ''}: ${e.item.title}`;
    case 'item.update':
      return `${by} set ${e.item} to ${e.status || 'updated'}${e.answer ? `: ${e.answer}` : ''}`;
    case 'item.delete':
      return `${by} deleted ${e.item}`;
    case 'touch':
      if (e.op === 'run') return `${who} ran ${e.cmd || 'a command'}`;
      return `${who} ${e.op === 'read' ? 'read' : 'edited'} ${(e.files || []).join(', ')}`;
    case 'test':
      return `${who}: tests ${e.ok ? 'pass' : 'fail'}${e.summary ? ` (${e.summary})` : ''}`;
    case 'note':
      return `${who}: ${e.text}`;
    case 'msg':
      return `${by} to ${e.to === '*' ? 'everyone' : agentName(state, e.to)}: ${e.text}`;
    case 'msg.read':
      return `${who} read their messages`;
    case 'board.change':
      return `${who} ${e.summary || `reshaped the board (${e.change?.op})`}`;
    case 'merge.ready':
      return `${who} marked ${e.worktree}${e.branch ? ` (${e.branch})` : ''} ready to merge${e.note ? `: ${e.note}` : ''}`;
    case 'merge.unready':
      return `${by} took ${e.worktree} out of the merge queue`;
    case 'merge.order':
      return `${by} moved ${e.worktree} in the merge queue`;
    case 'merge.landed':
      return `${e.worktree} merged`;
    default:
      return `${who}: ${e.type}`;
  }
}
