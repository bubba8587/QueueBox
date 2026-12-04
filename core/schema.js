// Shared constants, identifiers, and small helpers for the QueueBox event-sourced model.
// Pure ES module, zero dependencies: runs in Node and the browser.

export const SCHEMA = 1;
export const HUMAN = 'human';
// The board itself, for what it observes rather than what anyone does (a merge it saw land in git).
export const SYSTEM = 'system';
export const UNMAPPED = '_unmapped';
// Agents are colored by palette slot, not by hex, so a palette change recolors them.
export const PALETTE = ['sky', 'violet', 'pink', 'blue', 'purple'];
// waiting: the agent needs the human (a question, a permission prompt). review: its turn ended and it waits for the
// next prompt. Both count as needing the human, and neither goes stale until four times the usual quiet.
export const AGENT_STATUS = ['working', 'idle', 'blocked', 'waiting', 'review', 'done'];
export const NEEDS_HUMAN = ['waiting', 'review'];
// A suggestion is an agent's proposed distribution of work ({ plan: [{ agent, item }] }), for the human to apply.
export const ITEM_KINDS = ['task', 'bug', 'question', 'decision', 'note', 'suggestion'];
export const ITEM_STATUS = ['open', 'doing', 'blocked', 'done', 'wontfix'];
export const OUTCOMES = ['landed', 'parked', 'handoff', 'dropped', 'taken'];
export const EVENT_TYPES = [
  'agent.join', 'agent.status', 'agent.beat', 'agent.leave', 'block.reserve', 'block.release', 'block.queue', 'block.unqueue',
  'block.freeze', 'item.add', 'item.update', 'touch', 'test', 'note', 'msg', 'msg.read', 'merge.ready', 'merge.unready',
  'merge.order', 'merge.landed', 'board.change', 'agent.sub', 'item.delete', 'agent.finish',
];
export const SUB_STATES = ['running', 'done', 'failed'];
export const SUB_KEEP = 12;
export const TOUCH_OPS = ['edit', 'read', 'run'];
export const ACTIVITIES = ['thinking', 'reading', 'editing', 'testing', 'running', 'researching', 'delegating', 'waiting', 'permission'];

// Ids are keys in the state, so they are short plain words; the three names that reach an object's prototype never are.
const ID = /^[\w.-]{1,80}$/;
const RESERVED = new Set(['__proto__', 'constructor', 'prototype']);

export function validId(id) {
  return typeof id === 'string' && ID.test(id) && !RESERVED.has(id);
}

// The stand-in agent for a worktree whose agent never talks to the board; capped with its prefix, so it stays valid.
export function worktreeAgentId(name) {
  return safeId(`wt-${name}`);
}

export function safeId(name) {
  const id = String(name).replace(/[^\w.-]+/g, '-').slice(0, 80) || 'x';
  return RESERVED.has(id) ? `${id}-` : id;
}

// An empty optional field is absent; anything else must be one of its kind.
export const given = (v) => v !== undefined && v !== null && v !== '';
// Only the human and the board itself may force a reservation or act for another agent.
export const privileged = (actor) => actor === HUMAN || actor === SYSTEM;

export const COLOR_HOLD_MS = 6 * 3600_000;
export const FUTURE_MS = 5 * 60_000;
export const KIND_PREFIX = { task: 'T', bug: 'B', question: 'Q', decision: 'D', note: 'N', suggestion: 'S' };
export const KEEP = 48;

const CODENAMES = [
  'Heron', 'Basalt', 'Juniper', 'Quill', 'Marten', 'Cobalt', 'Fennel', 'Sable', 'Wren', 'Ochre',
  'Tamarack', 'Lumen', 'Pike', 'Saffron', 'Birch', 'Flint', 'Moss', 'Vesper', 'Otter', 'Cinder',
  'Talus', 'Kestrel', 'Larch', 'Alder', 'Bramble', 'Corvid', 'Dune', 'Ember', 'Gannet', 'Hazel',
];

export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function codename(id) {
  return CODENAMES[hash(String(id)) % CODENAMES.length];
}

export function eventId(now, rand = Math.random) {
  return `${Math.floor(now).toString(36)}-${Math.floor(rand() * 36 ** 4).toString(36).padStart(4, '0')}`;
}

// Iterates items from a secondary Map<key, Set<id>> index when present, falling back to Object.values(state.items).
export function itemsFor(state, indexMap, key) {
  if (indexMap && key) {
    const ids = indexMap.get(key);
    if (!ids || !ids.size) return [];
    const out = [];
    for (const id of ids) {
      const it = state.items[id];
      if (it) out.push(it);
    }
    return out;
  }
  return Object.values(state.items);
}

export function validBranch(b) {
  if (typeof b !== 'string' || !b.length || b.length > 255) return false;
  if (b === '@' || b.startsWith('-') || b.startsWith('/') || b.endsWith('/') || b.endsWith('.') || b.endsWith('.lock')) return false;
  if (b.includes('..') || b.includes('@{') || b.includes('//')) return false;
  if (b.split('/').some((seg) => seg.startsWith('.') || seg.endsWith('.lock'))) return false;
  if (/[\x00-\x1f\x7f\s~^:?*[\]\\;|&$`<>()'"!]/.test(b)) return false;
  return true;
}
