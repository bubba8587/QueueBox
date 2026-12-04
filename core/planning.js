// Queue assignment planning, context scoring, and suggestion Auto-Apply / Undo.
// Pure ES module, zero dependencies: runs in Node and the browser.

import { HUMAN, itemsFor } from './schema.js';
import { blockMeta, agentName, queueEntries } from './queries.js';

const CONTEXT_HALF_LIFE = 2 * 60 * 60_000;
const fade = (pts, age) => Math.round(pts * 0.5 ** (Math.max(0, age) / CONTEXT_HALF_LIFE));

export function contextFor(state, agentId, blockId, now, branches) {
  const b = state.blocks[blockId];
  const out = { points: 0, edits: 0, reserved: 0, items: 0, branch: false };
  if (!b) return out;
  for (const t of b.touches) {
    if (t.agent !== agentId || t.op !== 'edit') continue;
    out.edits++;
    out.points += fade(10, now - t.ts);
  }
  for (const r of b.history) {
    if (r.agent !== agentId) continue;
    out.reserved++;
    out.points += fade(20, now - r.to);
  }
  if (b.holder === agentId) {
    out.reserved++;
    out.points += 20;
  }
  for (const it of itemsFor(state, state.itemsByBlock, blockId)) {
    if (it.block !== blockId) continue;
    const finished = it.history.some((x) => x.by === agentId && x.status === 'done');
    if (it.by === agentId || finished) {
      out.items++;
      out.points += 5;
    }
  }
  if (branches?.get(agentId)?.has(blockId)) {
    out.branch = true;
    out.points += 15;
  }
  return out;
}

const times = (n, word) => (n === 1 ? `${word} once` : `${word} ${n}x`);

export function contextWhy(state, ctx, blockId) {
  const name = blockMeta(state, blockId)?.name || blockId;
  const parts = [];
  if (ctx.edits) parts.push(`${times(ctx.edits, `edited ${name}`)}`);
  if (ctx.reserved) parts.push(times(ctx.reserved, 'reserved it'));
  if (ctx.items) parts.push(`filed or finished ${ctx.items} item${ctx.items === 1 ? '' : 's'} there`);
  if (ctx.branch) parts.push('its branch changes it');
  return parts.join(', ');
}

export const WAIT_MARGIN = 20;

export function queuePlan(state, free, now, { branches = null, waitMin = 0 } = {}) {
  const left = new Set(free.filter((id) => state.agents[id] && !state.agents[id].leftAt && !state.agents[id].finishing));
  const idleSince = (id) => state.agents[id].statusSince || state.agents[id].joinedAt || 0;
  const plan = [];
  Object.defineProperty(plan, 'waiting', { value: [], enumerable: false });
  const promised = new Set();
  const freeSet = new Set(free);
  const busy = waitMin > 0 ? Object.values(state.agents).filter((a) => a.id !== HUMAN && !a.leftAt && !a.finishing && !freeSet.has(a.id)).map((a) => a.id) : [];
  for (const q of queueEntries(state)) {
    if (!left.size) break;
    const b = q.block ? state.blocks[q.block] : null;
    if (q.block && (!b || b.frozen || promised.has(q.block))) continue;
    const pool = b?.holder ? [...left].filter((id) => id === b.holder) : [...left];
    if (!pool.length) continue;
    const scored = pool.map((id) => ({ id, ctx: contextFor(state, id, q.block, now, branches) }));
    scored.sort((x, y) => y.ctx.points - x.ctx.points || idleSince(x.id) - idleSince(y.id) || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
    const best = scored[0];
    const key = q.kind === 'item' ? q.item : `block:${q.block}`;
    if (busy.length && b && !b.holder) {
      const queuedAt = q.kind === 'item' ? state.items[q.item]?.queued?.ts : b.whole?.ts;
      const rival = busy.map((id) => ({ id, ctx: contextFor(state, id, q.block, now, branches) })).sort((x, y) => y.ctx.points - x.ctx.points || (x.id < y.id ? -1 : 1))[0];
      if (rival && now - (queuedAt || 0) < waitMin * 60_000 && rival.ctx.points >= Math.max(WAIT_MARGIN, 2 * best.ctx.points)) {
        promised.add(q.block);
        plan.waiting.push({ entry: { ...q, key }, agent: rival.id, points: rival.ctx.points, why: contextWhy(state, rival.ctx, q.block) });
        continue;
      }
    }
    left.delete(best.id);
    if (q.block) promised.add(q.block);
    plan.push({ entry: { ...q, key }, agent: best.id, points: best.ctx.points, why: best.ctx.points > 0 ? contextWhy(state, best.ctx, q.block) : 'idle longest, nobody has context there' });
  }
  return plan;
}

export function suggestionPlan(state, id, { guard = false, now = Date.now() } = {}) {
  const sug = state.items[id];
  const out = { events: [], given: [], left: [], prev: [] };
  if (!sug || sug.kind !== 'suggestion' || sug.status !== 'open') return out;
  const taken = {};
  const got = new Map();
  for (const p of sug.plan || []) {
    const it = state.items[p.item];
    if (!it || it.status === 'done' || it.status === 'wontfix' || !state.agents[p.agent]) continue;
    const b = it.block ? state.blocks[it.block] : null;
    if (guard) {
      const other = (x) => x && x !== p.agent && x !== HUMAN;
      let why = '';
      if (it.status === 'doing' && other(it.assignee)) why = `${agentName(state, it.assignee)} is doing it`;
      else if (b && other(b.holder) && b.touches.some((t) => t.agent === b.holder && now - t.ts < 20 * 60_000)) why = `${agentName(state, b.holder)} is working in ${blockMeta(state, b.id)?.name || b.id}`;
      else if (it.assignee && it.assignee !== p.agent && /^from S\d+$/.test(it.history.at(-1)?.note || '') && it.history.at(-1).note !== `from ${id}`) why = 'another suggestion moved it first';
      if (why) {
        out.left.push({ item: it.id, agent: p.agent, why });
        continue;
      }
    }
    out.prev.push({ item: it.id, assignee: it.assignee || null, block: it.block || null });
    out.events.push({ type: 'item.update', item: it.id, assignee: p.agent, note: `from ${id}` });
    const holder = b ? (taken[it.block] ?? b.holder) : null;
    if (p.agent !== HUMAN && b && !b.frozen && !holder) {
      out.events.push({ type: 'block.reserve', agent: p.agent, block: it.block, intent: it.title });
      taken[it.block] = p.agent;
    }
    out.given.push({ item: it.id, agent: p.agent });
    if (!got.has(p.agent)) got.set(p.agent, []);
    got.get(p.agent).push(`${it.id} (${it.title})`);
  }
  const who = agentName(state, HUMAN);
  for (const [agent, what] of got) out.events.push({ type: 'msg', auto: true, to: agent, text: `${who} gave you ${what.join(', ')}, from ${agentName(state, sug.by)}'s suggestion ${id}. \`qb show <block>\` has the details.` });
  if (!guard) out.events.push({ type: 'item.update', item: id, status: 'done', note: 'applied' });
  else if (!out.left.length) out.events.push({ type: 'item.update', item: id, status: 'done', note: 'auto-applied' });
  else out.events.push({ type: 'item.update', item: id, note: `auto-applied ${out.given.map((g) => g.item).join(', ') || 'nothing'}; left ${out.left.map((l) => `${l.item} (${l.why})`).join(', ')}` });
  return out;
}

export function autoApplyEvents(state, id, now = Date.now()) {
  const sug = state.items[id];
  if (!sug || sug.kind !== 'suggestion' || sug.status !== 'open' || autoApplied(sug)) return null;
  const plan = suggestionPlan(state, id, { guard: true, now });
  if (!plan.given.length && !plan.left.length) return null;
  const said = plan.given.map((g) => `${g.item} to ${agentName(state, g.agent)}`).join(', ');
  const left = plan.left.map((l) => `${l.item} (${l.why})`).join(', ');
  const text = `Applied ${agentName(state, sug.by)}'s ${id}: ${said || 'nothing'}${left ? `. Left for you: ${left}` : ''}.`;
  const reserved = plan.events.filter((e) => e.type === 'block.reserve').map((e) => ({ block: e.block, agent: e.agent }));
  return [...plan.events, { type: 'note', text, applied: { suggestion: id, prev: plan.prev.map(({ item, assignee }) => ({ item, assignee })), reserved } }];
}

export function undoApplyEvents(state, note) {
  const a = note?.applied;
  if (!a) return [];
  const out = [];
  const told = new Map();
  for (const p of a.prev) {
    const it = state.items[p.item];
    if (!it) continue;
    if (it.assignee && it.assignee !== p.assignee) {
      if (!told.has(it.assignee)) told.set(it.assignee, []);
      told.get(it.assignee).push(it.id);
    }
    out.push({ type: 'item.update', item: it.id, assignee: p.assignee, note: `undid ${a.suggestion}` });
  }
  for (const r of a.reserved) if (state.blocks[r.block]?.holder === r.agent) out.push({ type: 'block.release', agent: r.agent, block: r.block, outcome: 'dropped', note: `undid ${a.suggestion}` });
  for (const [agent, ids] of told) out.push({ type: 'msg', auto: true, to: agent, text: `${agentName(state, HUMAN)} undid ${a.suggestion}: drop ${ids.join(', ')}.` });
  if (state.items[a.suggestion]) out.push({ type: 'item.update', item: a.suggestion, status: 'open', note: 'auto-applied, then undone' });
  return out;
}

export function autoApplied(sug) {
  return !!sug?.history?.some((x) => /^auto-applied/.test(x.note || ''));
}
