// Event construction and validation (shape + board rules).
// Pure ES module, zero dependencies: runs in Node and the browser.

import { blockForPath, normalizePath } from './glob.js';
import {
  HUMAN, UNMAPPED, PALETTE, AGENT_STATUS, ITEM_KINDS, ITEM_STATUS, OUTCOMES, EVENT_TYPES,
  SUB_STATES, TOUCH_OPS, ACTIVITIES, FUTURE_MS, KIND_PREFIX,
  validId, given, privileged, eventId, validBranch,
} from './schema.js';
import { blockMeta, agentName, isStale, clock } from './queries.js';

const HEX_SHA = /^[0-9a-f]{3,64}$/i;
const MAX_TITLE_LEN = 1000;
const MAX_TEXT_LEN = 32768;
const MAX_ARRAY_LEN = 1000;
const TEXT_FIELDS = ['text', 'note', 'intent', 'doing', 'task', 'summary', 'cmd'];

export function makeEvent(state, type, by, payload = {}, now = Date.now(), rand = Math.random) {
  const e = { id: eventId(now, rand), ts: Math.floor(now), by: by || HUMAN, type, ...payload };
  if (type === 'item.add' && e.item && !e.item.id) {
    const prefix = KIND_PREFIX[e.item.kind] || 'T';
    let n = 0;
    if (state.nextId) {
      n = state.nextId[prefix] || 0;
    } else {
      const re = new RegExp(`^${prefix}(\\d+)$`);
      for (const id of [...Object.keys(state.items || {}), ...(state.deleted || [])]) {
        const m = re.exec(id);
        const num = m ? Number(m[1]) : 0;
        if (Number.isSafeInteger(num) && num < Number.MAX_SAFE_INTEGER) n = Math.max(n, num);
      }
    }
    e.item = { ...e.item, id: `${prefix}${n + 1}` };
  }
  // A touch names the block each file was in when it happened (B32).
  if (type === 'touch' && Array.isArray(e.files) && e.files.length && !e.blocks && state.index) {
    e.blocks = e.files.map((f) => blockForPath(state.index, normalizePath(String(f))) || UNMAPPED);
  }
  return e;
}

// Returns null when the event may be appended, or a sentence saying why not and what to do.
export function checkEvent(state, e, now = Date.now()) {
  const bad = checkShape(e, now);
  if (bad) return bad;
  const actor = e.by || HUMAN;
  const who = typeof e.agent === 'string' ? e.agent : actor;
  const priv = privileged(actor);
  if (who !== actor && !priv) return `Only the human acts for another agent; ${agentName(state, actor)} can act only for itself.`;
  if (e.force && !priv) return `Only the human can force a reservation. Ask them to move the block to you, or wait: a reservation unseen for ${Math.round(state.staleMs / 60_000)} min can be taken over.`;
  switch (e.type) {
    case 'note':
      if (e.applied === undefined) return null;
      if (!priv) return 'Only the board records an Auto-Apply.';
      if (!e.applied || typeof e.applied !== 'object' || !validId(e.applied.suggestion) || !Array.isArray(e.applied.prev) || e.applied.prev.length > 40 || !Array.isArray(e.applied.reserved) || e.applied.reserved.length > 40) return 'An Auto-Apply note names its suggestion and what it changed.';
      if (e.applied.prev.some((x) => !x || !validId(x.item) || (x.assignee !== null && !validId(x.assignee)))) return 'An Auto-Apply note names items and their earlier assignees.';
      if (e.applied.reserved.some((x) => !x || !validId(x.block) || !validId(x.agent))) return 'An Auto-Apply note names the blocks it reserved.';
      return null;
    case 'agent.finish':
      if (!priv) return 'Only the person asks an agent to finish and stop, or resumes it.';
      if (typeof e.agent !== 'string' || !state.agents[e.agent] || e.agent === HUMAN) return 'Name the agent to finish.';
      return null;
    case 'block.reserve': {
      const b = state.blocks[e.block];
      if (!b) return `No block named "${e.block}".`;
      if (e.block === UNMAPPED) {
        const ids = Array.isArray(e.take) ? e.take : b.queued?.items || [];
        return !e.mode && ids.length ? null : 'Unmapped files are no block anyone can reserve; give one of its queued items instead.';
      }
      if (e.mode === 'watch') return null;
      const name = blockMeta(state, e.block).name;
      if (b.frozen && !priv) {
        return `${name} is frozen${b.frozen.note ? ` (${b.frozen.note})` : ''}. Ask the human to unfreeze it, or pick other work.`;
      }
      if (b.holder && b.holder !== who && !priv) {
        const h = state.agents[b.holder];
        if (b.holder === HUMAN) {
          return `${name} is reserved by ${h.name} (the human)${b.intent ? `: ${b.intent}` : ''}. Pick other work or ask them.`;
        }
        if (!isStale(state, b.holder, now)) {
          return `${name} is reserved by ${h.name} since ${clock(b.since)}${b.intent ? ` for "${b.intent}"` : ''}. Message them with \`qb note\`, pick other work, or wait: a reservation unseen for ${Math.round(state.staleMs / 60_000)} min can be taken over.`;
        }
      }
      return null;
    }
    case 'block.release': {
      const b = state.blocks[e.block];
      if (!b) return `No block named "${e.block}".`;
      if (b.watchers[who]) return null;
      if (!b.holder) return `${blockMeta(state, e.block).name} isn't reserved by anyone.`;
      if (b.holder !== who && !priv) return `${blockMeta(state, e.block).name} is reserved by ${agentName(state, b.holder)}, not you.`;
      return null;
    }
    case 'block.queue':
    case 'block.unqueue': {
      if (!e.block) {
        if (!e.item) return 'Name a block, or an item with no block.';
        const it = state.items[e.item];
        if (!it) return `No item ${e.item}.`;
        if (it.block) return `${e.item} belongs to ${it.block}; queue it with its block.`;
        if (e.type === 'block.queue' && (it.status === 'done' || it.status === 'wontfix')) return `${e.item} is ${it.status}.`;
        return null;
      }
      if (!state.blocks[e.block]) return `No block named "${e.block}".`;
      if (!e.item) return null;
      const it = state.items[e.item];
      if (!it) return `No item ${e.item}.`;
      if (it.block !== e.block) return `${e.item} belongs to ${it.block || 'no block'}, not ${e.block}.`;
      if (e.type === 'block.queue' && (it.status === 'done' || it.status === 'wontfix')) return `${e.item} is ${it.status}.`;
      return null;
    }
    case 'block.freeze':
      return state.blocks[e.block] ? null : `No block named "${e.block}".`;
    case 'item.delete': {
      const it = state.items[e.item];
      if (!it) return `No item ${e.item}.`;
      if (!priv && it.by !== actor) return `${e.item} was filed by ${agentName(state, it.by)}; only they or the person delete it.`;
      return null;
    }
    case 'item.add':
      if (!e.item?.title) return 'An item needs a title.';
      if (e.queue !== undefined && (e.queue !== true || e.item.block || e.item.kind === 'suggestion' || e.item.kind === 'question')) return 'Only a task or bug with no block is filed straight into the queue.';
      if (e.item.block && !state.blocks[e.item.block]) return `No block named "${e.item.block}".`;
      if (given(e.item.assignee) && !priv && e.item.assignee !== actor) return 'Only the human files work for someone else; suggest it with `qb suggest`.';
      if (e.item.kind === 'suggestion') {
        const plan = e.item.plan;
        if (!Array.isArray(plan) || !plan.length || plan.length > 40) return 'A suggestion names who takes what: plan: [{ agent, item }].';
        for (const p of plan) {
          if (!p || !validId(p.agent) || p.agent === HUMAN || !state.agents[p.agent]) return `No agent "${String(p?.agent).slice(0, 40)}" to suggest work for.`;
          const it = validId(p.item) ? state.items[p.item] : null;
          if (!it) return `No item ${String(p.item).slice(0, 40)}.`;
          if (it.status === 'done' || it.status === 'wontfix' || it.kind === 'question' || it.kind === 'suggestion') return `${it.id} isn't work to hand out.`;
        }
      } else if (e.item.plan !== undefined) return 'Only a suggestion carries a plan.';
      return null;
    case 'item.update': {
      const it = state.items[e.item];
      if (!it) return `No item ${e.item}.`;
      if (e.assignee !== undefined && !priv && e.assignee !== actor && !((e.assignee === null || e.assignee === '') && it.assignee === actor)) return `Only the human assigns ${e.item} to someone else; suggest it with \`qb suggest\`.`;
      if (e.assignee !== undefined && !priv && it.assignee && it.assignee !== actor) return `${e.item} is ${agentName(state, it.assignee)}'s; only the human moves it.`;
      if (e.block && !state.blocks[e.block]) return `No block named "${e.block}".`;
      return null;
    }
    case 'merge.ready':
      if (!e.worktree) return 'Name the worktree that is ready.';
      if (e.ahead === 0) return `Nothing to merge: ${e.worktree} has no commits ahead of the base. Commit first, then mark it ready.`;
      return null;
    case 'merge.unready':
    case 'merge.order':
    case 'merge.landed':
      return state.merges[e.worktree] ? null : `${e.worktree} isn't in the merge queue.`;
    case 'board.change': {
      if (!e.change || typeof e.change !== 'object' || typeof e.change.op !== 'string') return 'A board change says what changed.';
      if (e.remap !== undefined && (typeof e.remap !== 'object' || e.remap === null)) return 'A remap is { oldBlock: newBlock }.';
      for (const [from, to] of Object.entries(e.remap || {})) if (!validId(from) || !validId(to) || !state.blocks[to]) return `Can't move items from ${from} to ${to}.`;
      return null;
    }
    case 'msg':
      if (!e.text) return 'A message needs text.';
      if (e.to !== '*' && !state.agents[e.to]) return `No agent "${e.to}".`;
      return null;
    default:
      return null;
  }
}

function checkStr(val, label, max, { nullable = false } = {}) {
  if (val === undefined || (nullable && val === null)) return null;
  if (typeof val !== 'string') return `${label} must be a string.`;
  if (val.length > max) return `${label} is too long (max ${max} characters).`;
  return null;
}

// Types, ids and enums, before any rule: a value from outside reaches state keys, timers and markup.
function checkShape(e, now) {
  if (!e || typeof e !== 'object') return 'An event is an object.';
  if (!EVENT_TYPES.includes(e.type)) return `No event type "${String(e.type).slice(0, 40)}".`;
  if (typeof e.ts !== 'number' || !Number.isFinite(e.ts)) return 'An event needs a time (ts, in milliseconds).';
  if (e.ts > now + FUTURE_MS) return 'That event is dated in the future.';
  if (e.id !== undefined && !validId(e.id)) return 'An event id is a short plain word.';
  const id = (v, what) => (validId(v) ? null : `"${String(v).slice(0, 40)}" isn't a valid ${what} id: up to 80 letters, digits, _, . and -.`);
  const oneOf = (v, list, what) => (!given(v) || list.includes(v) ? null : `${what} are ${list.join(', ')}.`);
  const checks = [
    id(e.by || HUMAN, 'agent'),
    typeof e.agent === 'string' ? id(e.agent, 'agent') : null,
    given(e.block) ? id(e.block, 'block') : null,
    given(e.worktree) ? id(e.worktree, 'worktree') : null,
    given(e.to) && e.to !== '*' ? id(e.to, 'agent') : null,
    given(e.commit) && (typeof e.commit !== 'string' || !HEX_SHA.test(e.commit)) ? 'commit must be a hex SHA.' : null,
    given(e.branch) && !validBranch(e.branch) ? 'branch must be a valid git refname.' : null,
    oneOf(e.mode, ['own', 'watch'], 'Modes'),
    oneOf(e.outcome, OUTCOMES, 'Outcomes'),
    e.type === 'touch' ? oneOf(e.op, TOUCH_OPS, 'Touch ops') : null,
    e.type === 'agent.status' ? oneOf(e.status, AGENT_STATUS, 'Statuses') : null,
    e.type === 'agent.status' && given(e.last) && (typeof e.last !== 'string' || e.last.length > 8000) ? 'An agent\'s last message is text, up to 8000 characters.' : null,
    e.type === 'agent.sub' ? oneOf(e.state, SUB_STATES, 'Subagent states') : null,
    e.type === 'agent.sub' && given(e.sub) ? id(e.sub, 'subagent') : null,
    e.type === 'agent.sub' && given(e.aid) ? id(e.aid, 'subagent') : null,
    e.type === 'agent.sub' && given(e.desc) && (typeof e.desc !== 'string' || e.desc.length > 200) ? 'A subagent description is a short text.' : null,
    e.type === 'agent.sub' && given(e.kind) && (typeof e.kind !== 'string' || e.kind.length > 80) ? 'A subagent kind is a short name.' : null,
    oneOf(e.activity, ACTIVITIES, 'Activities'),
    e.type === 'item.update' ? oneOf(e.status, ITEM_STATUS, 'Statuses') : null,
  ];
  for (const k of TEXT_FIELDS) checks.push(checkStr(e[k], k, MAX_TEXT_LEN, { nullable: true }));
  if (e.type === 'agent.join' && e.agent && typeof e.agent === 'object') {
    if (given(e.agent.id)) checks.push(id(e.agent.id, 'agent'));
    if (given(e.agent.color) && !PALETTE.includes(e.agent.color)) checks.push(`Colors are ${PALETTE.join(', ')}.`);
    if (e.agent.pty !== undefined && !(typeof e.agent.pty === 'string' && e.agent.pty.length < 300 && (e.agent.pty === '' || /\/ptys\/[\w.-]+\.sock$/.test(e.agent.pty)))) checks.push('pty is the path of a qb run socket.');
    if (e.agent.addr !== undefined && e.agent.addr !== null) {
      const a = e.agent.addr;
      const bad = () => checks.push('addr is a claude socket, codex thread, or opencode session address.');
      if (!a || typeof a !== 'object' || Array.isArray(a)) bad();
      else if (a.harness === 'claude') {
        if (typeof a.socket !== 'string' || !a.socket || a.socket.length >= 300 || /[\x00-\x1f\x7f]/.test(a.socket) || !a.socket.endsWith('.sock')) bad();
      } else if (a.harness === 'codex') {
        if (typeof a.thread !== 'string' || !/^[a-zA-Z0-9][\w.-]{0,199}$/.test(a.thread)) bad();
      } else if (a.harness === 'opencode' || a.harness === 'antigravity') {
        if (typeof a.id !== 'string' || !/^[a-zA-Z0-9][\w.-]{0,199}$/.test(a.id)) bad();
      } else bad();
    }
  }
  if (e.type === 'item.update' || e.type === 'item.delete' || ((e.type === 'block.queue' || e.type === 'block.unqueue') && given(e.item))) checks.push(id(e.item, 'item'));
  if (e.type === 'item.update') {
    if (given(e.assignee)) checks.push(id(e.assignee, 'agent'));
    checks.push(checkStr(e.title, 'title', MAX_TITLE_LEN), checkStr(e.detail, 'detail', MAX_TEXT_LEN, { nullable: true }), checkStr(e.answer, 'answer', MAX_TEXT_LEN));
  }
  if (e.type === 'item.add') {
    if (!e.item || typeof e.item !== 'object') return 'An item needs a title.';
    checks.push(checkStr(e.item.title, 'title', MAX_TITLE_LEN), checkStr(e.item.detail, 'detail', MAX_TEXT_LEN, { nullable: true }));
    if (given(e.item.id)) checks.push(id(e.item.id, 'item'));
    if (given(e.item.block)) checks.push(id(e.item.block, 'block'));
    if (e.item.assignee !== undefined && e.item.assignee !== null) checks.push(id(e.item.assignee, 'agent'));
    checks.push(oneOf(e.item.kind, ITEM_KINDS, 'Kinds'), oneOf(e.item.status, ITEM_STATUS, 'Statuses'));
  }
  if (e.blocks !== undefined) {
    if (!Array.isArray(e.blocks)) checks.push('blocks is a list of block ids.');
    else if (e.blocks.length > MAX_ARRAY_LEN) checks.push(`blocks has too many entries (max ${MAX_ARRAY_LEN}).`);
    else checks.push(e.blocks.map((b) => id(b, 'block')).find(Boolean) || null);
  }
  if (e.files !== undefined) {
    if (!Array.isArray(e.files) || !e.files.every((f) => typeof f === 'string')) checks.push('files is a list of paths.');
    else if (e.files.length > MAX_ARRAY_LEN) checks.push(`files has too many entries (max ${MAX_ARRAY_LEN}).`);
  }
  if (e.ids !== undefined) {
    if (!Array.isArray(e.ids) || !e.ids.every((x) => typeof x === 'string')) checks.push('ids is a list of event ids.');
    else if (e.ids.length > MAX_ARRAY_LEN) checks.push(`ids has too many entries (max ${MAX_ARRAY_LEN}).`);
  }
  if (e.type === 'merge.order' && !Number.isFinite(e.pos)) checks.push('A position is a number.');
  if (given(e.ahead) && !(Number.isInteger(e.ahead) && e.ahead >= 0)) checks.push('ahead is a count of commits.');
  return checks.find(Boolean) || null;
}
