// Resizable timeline dock: swimlanes per agent, play/pause replay, range switcher, and pointer scrubbing.

import { useEffect, useRef, useState } from '../vendor/preact-hooks.js';
import { HUMAN, blockMeta, clock, agentName } from '../../core/model.js';
import { colorOf, esc, storageGet, storageSet } from '../lib/dom.js';
import { useStore } from '../store.js';
import { Icon } from './Primitives.js';
import { html } from '../lib/html.js';

const RANGES = [
  ['1h', 3600_000],
  ['3h', 3 * 3600_000],
  ['12h', 12 * 3600_000],
  ['All', Infinity],
];
const STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720].map((m) => m * 60_000);
const LABEL = 92;
const AXIS = 20;
const ROW = 13;
const PAD_R = 14;

function fitText(text, w) {
  const max = Math.floor((w - 8) / 5.4);
  return text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text;
}

export function Timeline() {
  const store = useStore();
  const [range, setRange] = useState(3 * 3600_000);
  const [playing, setPlaying] = useState(false);
  const [readout, setReadout] = useState('');
  const [resizing, setResizing] = useState(false);

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const svgRef = useRef(null);
  const geomRef = useRef(null);
  const playRafRef = useRef(null);
  const draggingRef = useRef(false);
  const cacheKeyRef = useRef('');

  const folded = store.timelineFolded;

  // Restore saved height on mount.
  useEffect(() => {
    const saved = storageGet('queuebox.timelineH', null);
    if (Number.isFinite(saved) && rootRef.current) {
      applyHeight(saved, false);
    }
  }, []);

  function applyHeight(px, save = true) {
    const root = rootRef.current;
    if (!root) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const lo = 3.5 * rem;
    const hi = Math.round(innerHeight / 2);
    if (px == null) root.style.removeProperty('--tl-h');
    else root.style.setProperty('--tl-h', `${Math.round(Math.min(hi, Math.max(lo, px)))}px`);
    if (save) storageSet('queuebox.timelineH', px == null ? null : parseFloat(root.style.getPropertyValue('--tl-h')));
    store.mapApi?.refit?.();
  }

  function stopPlay() {
    if (playRafRef.current) cancelAnimationFrame(playRafRef.current);
    playRafRef.current = null;
    setPlaying(false);
  }

  function startPlay(fromTs = null) {
    const g = geomRef.current;
    if (!g) return;
    let t = fromTs ?? store.replayTs ?? g.t0;
    if (t >= g.t1 - 1000) t = g.t0;
    const speed = (g.t1 - g.t0) / 22_000;
    let last = performance.now();
    setPlaying(true);
    const times = store.events.map((e) => e.ts);
    const tick = (nowPerf) => {
      t += (nowPerf - last) * speed;
      last = nowPerf;
      const next = times.find((x) => x > t);
      if (next && next - t > speed * 1500) t = next - speed * 300;
      if (t >= g.t1) {
        stopPlay();
        store.replay(null);
        return;
      }
      store.replay(t);
      playRafRef.current = requestAnimationFrame(tick);
    };
    playRafRef.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    store.timelineApi = {
      stop: stopPlay,
      playFrom(ts) {
        stopPlay();
        store.replay(ts);
        startPlay(ts);
      },
    };
    return () => {
      stopPlay();
      store.timelineApi = null;
    };
  }, []);

  // Draw SVG swimlanes when data/range/fold/size changes.
  useEffect(() => {
    const st = store.live;
    const svg = svgRef.current;
    const body = bodyRef.current;
    if (!st || !svg || !body || folded) return;

    const events = store.events;
    const liveNow = store.liveNow();
    const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
    const W = Math.max(640, Math.round((body.clientWidth || 900) / scale));
    const firstTs = events.length ? events[0].ts : liveNow - 3600_000;
    const t1 = liveNow;
    const t0 = Math.max(t1 - range, firstTs - Math.max(20_000, (t1 - firstTs) * 0.06));
    const viewTs = store.replayTs ?? t1;

    const key = `${events.length}|${W}|${Math.floor(t1 / 15_000)}|${range}|${document.documentElement.dataset.theme || ''}`;
    if (key !== cacheKeyRef.current) {
      cacheKeyRef.current = key;
      const x = (t) => LABEL + ((t - t0) / (t1 - t0)) * (W - LABEL - PAD_R);
      const holds = [];
      for (const b of Object.values(st.blocks)) {
        for (const hst of b.history) if (hst.to >= t0) holds.push({ block: b.id, agent: hst.agent, from: hst.from, to: hst.to });
        if (b.holder) holds.push({ block: b.id, agent: b.holder, from: b.since, to: null });
      }
      const first = new Map();
      for (const e of events) {
        if (e.ts < t0) continue;
        const who = typeof e.agent === 'string' ? e.agent : e.by;
        if (who && who !== HUMAN && !first.has(who)) first.set(who, e.ts);
      }
      for (const hd of holds) if (!first.has(hd.agent)) first.set(hd.agent, hd.from);
      const liveRank = (id) => (st.agents[id].held.length && !st.agents[id].leftAt ? 1 : 0);
      const lanes = [...first.keys()]
        .filter((id) => st.agents[id] && id !== HUMAN)
        .sort((a, b) => liveRank(b) - liveRank(a) || first.get(a) - first.get(b));
      if (first.has(HUMAN)) lanes.push(HUMAN);

      const rowsOf = new Map();
      for (const id of lanes) {
        const mine = holds.filter((hd) => hd.agent === id).sort((a, b) => a.from - b.from);
        const ends = [];
        for (const hd of mine) {
          let r = ends.findIndex((end) => end <= hd.from);
          if (r < 0) r = ends.length;
          ends[r] = hd.to ?? Infinity;
          hd.row = r;
        }
        rowsOf.set(id, Math.max(1, ends.length));
      }
      const laneY = new Map();
      let y = AXIS;
      for (const id of lanes) {
        laneY.set(id, y);
        y += 6 + rowsOf.get(id) * ROW;
      }
      const H = y + 4;
      geomRef.current = { W, H, t0, t1, x };
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.style.height = `${H * scale}px`;

      const parts = [];
      const defs = lanes.map((id, i) => {
        const c = colorOf(st, id);
        return `<pattern id="tl-live-${i}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" style="fill:color-mix(in srgb, ${c} 34%, var(--surface))"/><rect width="3" height="7" style="fill:color-mix(in srgb, ${c} 58%, var(--surface))"/></pattern>`;
      });
      parts.push(`<defs>${defs.join('')}</defs>`);
      const laneIndex = new Map(lanes.map((id, i) => [id, i]));
      lanes.forEach((id, i) => {
        const ly = laneY.get(id);
        const lh = 6 + rowsOf.get(id) * ROW;
        if (i % 2 === 0) parts.push(`<rect class="lane" x="0" y="${ly}" width="${W}" height="${lh}"/>`);
        parts.push(`<circle cx="10" cy="${ly + 3 + ROW / 2}" r="4" fill="${colorOf(st, id)}"/><text class="lane-label" x="20" y="${ly + 3 + ROW / 2 + 4}">${esc(st.agents[id].name.slice(0, 11))}</text>`);
      });
      const span = t1 - t0;
      const step = STEPS.find((sv) => span / sv <= 8) || STEPS[STEPS.length - 1];
      for (let t = Math.ceil(t0 / step) * step; t <= t1; t += step) {
        const tx = x(t);
        const label = tx < W - PAD_R - 34 ? `<text class="tick-label" x="${tx + 3}" y="${AXIS - 7}">${clock(t)}</text>` : '';
        parts.push(`<line class="tick" x1="${tx}" x2="${tx}" y1="${AXIS - 4}" y2="${H}"/>${label}`);
      }
      for (const hd of holds) {
        const ly = laneY.get(hd.agent);
        if (ly === undefined) continue;
        const by = ly + 4 + hd.row * ROW;
        const x0 = Math.max(LABEL, x(hd.from));
        const w = Math.max(2, x(hd.to ?? t1) - x0);
        const name = blockMeta(st, hd.block)?.name || hd.block;
        const fill = hd.to ? `color-mix(in srgb, ${colorOf(st, hd.agent)} 26%, var(--surface))` : `url(#tl-live-${laneIndex.get(hd.agent)})`;
        parts.push(
          `<g class="hold${hd.to ? '' : ' live'}"><rect x="${x0}" y="${by}" width="${w}" height="${ROW - 2}" rx="2" style="fill:${fill}" data-tip="${esc(`${agentName(st, hd.agent)} in ${name}, ${clock(hd.from)} to ${hd.to ? clock(hd.to) : 'now'}`)}"></rect>${w > 40 ? `<text x="${x0 + 4}" y="${by + ROW / 2 + 2}">${esc(fitText(name, w))}</text>` : ''}</g>`,
        );
      }
      for (const e of events) {
        if (e.ts < t0) continue;
        const who = typeof e.agent === 'string' ? e.agent : e.by;
        const ly = laneY.get(who);
        if (ly === undefined) continue;
        const ex = x(e.ts);
        if (e.type === 'test' && !e.ok) {
          parts.push(`<path class="mk-fail" d="M${ex - 2.6} ${ly - 0.6} l5.2 5.2 m0 -5.2 l-5.2 5.2" data-tip="${esc(`Tests failed, ${clock(e.ts)}: ${e.summary || ''}`)}"></path>`);
        } else if (e.type === 'item.add' && e.item?.kind === 'question') {
          parts.push(`<path class="mk-ask" d="M${ex} ${ly - 1} l3 3 -3 3 -3 -3Z" data-tip="${esc(`Asked, ${clock(e.ts)}: ${e.item.title}`)}"></path>`);
        }
      }
      parts.push(`<line class="now-line" x1="${x(t1)}" x2="${x(t1)}" y1="${AXIS - 4}" y2="${H}"/>`);
      parts.push(`<rect class="past" id="tl-future" x="0" y="${AXIS - 4}" width="0" height="${H}"/>`);
      parts.push(`<g id="tl-head"><line class="head-line" x1="0" x2="0" y1="${AXIS - 6}" y2="${H}"/><circle class="head-knob" cx="0" cy="${AXIS - 6}" r="4"/></g>`);
      svg.innerHTML = parts.join('');
    }

    const g = geomRef.current;
    if (g?.x) {
      const hx = g.x(Math.min(viewTs, g.t1));
      const head = svg.querySelector('#tl-head');
      const fut = svg.querySelector('#tl-future');
      if (head) head.setAttribute('transform', `translate(${hx} 0)`);
      if (fut) {
        fut.setAttribute('x', String(hx));
        fut.setAttribute('width', String(store.replayTs ? Math.max(0, g.x(g.t1) - hx) : 0));
      }
    }
  });

  const scrub = (e) => {
    const g = geomRef.current;
    const svg = svgRef.current;
    if (!g || !svg) return;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * g.W;
    const t = g.t0 + ((x - LABEL) / (g.W - LABEL - PAD_R)) * (g.t1 - g.t0);
    if (t >= g.t1 - (g.t1 - g.t0) * 0.012) store.replay(null);
    else store.replay(Math.max(g.t0, t));
  };

  const onGripDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const grip = e.currentTarget;
    try {
      grip.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors.
    }
    const y0 = e.clientY;
    const h0 = bodyRef.current?.offsetHeight || 0;
    setResizing(true);
    const onMove = (ev) => applyHeight(h0 + (y0 - ev.clientY), false);
    const onUp = () => {
      setResizing(false);
      applyHeight(bodyRef.current?.offsetHeight || 0, true);
      grip.removeEventListener('pointermove', onMove);
      grip.removeEventListener('pointerup', onUp);
      grip.removeEventListener('pointercancel', onUp);
    };
    grip.addEventListener('pointermove', onMove);
    grip.addEventListener('pointerup', onUp);
    grip.addEventListener('pointercancel', onUp);
  };

  return (
    html`<section
      class=${`timeline${folded ? ' folded' : ''}${resizing ? ' resizing' : ''}`}
      id="timeline"
      aria-label="Timeline"
      ref=${rootRef}
    >
      <div
        class="tl-grip"
        role="separator"
        tabIndex=${0}
        aria-orientation="horizontal"
        aria-label="Timeline height"
        title="Timeline height"
        onPointerDown=${onGripDown}
        onDblClick=${() => applyHeight(null, true)}
        onKeyDown=${(e) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          applyHeight((bodyRef.current?.offsetHeight || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 64 : 16), true);
        }}
      />
      <div class="tl-head">
        <button
          class="icon-btn"
          type="button"
          aria-label=${playing ? 'Pause' : 'Replay'}
          onClick=${() => (playing ? stopPlay() : startPlay())}
        >
          <${Icon} name=${playing ? 'pause' : 'play'} />
        </button>
        <div class="seg" role="group" aria-label="Time range">
          ${RANGES.map(([label, ms]) => (
            html`<button
              key=${label}
              type="button"
              aria-pressed=${String(ms === range)}
              onClick=${() => {
                cacheKeyRef.current = '';
                setRange(ms);
              }}
            >
              ${label}
            </button>`
          ))}
        </div>
        <span class="tl-time" hidden=${!store.replayTs}>
          ${store.replayTs ? clock(store.replayTs) : ''}
        </span>
        <button
          class="btn sm"
          type="button"
          hidden=${!store.replayTs}
          onClick=${() => {
            stopPlay();
            store.replay(null);
          }}
        >
          Live
        </button>
        <span class="tl-readout" aria-live="polite">
          ${readout}
        </span>
        <button
          class="icon-btn tl-fold"
          type="button"
          aria-label=${folded ? 'Show the timeline' : 'Hide the timeline'}
          aria-expanded=${String(!folded)}
          onClick=${() => {
            cacheKeyRef.current = '';
            store.setTimelineFolded(!folded);
          }}
        >
          <${Icon} name="chev" />
        </button>
      </div>
      <div
        class="tl-body"
        ref=${bodyRef}
        hidden=${folded}
        onPointerMove=${(e) => {
          const tip = e.target.closest?.('[data-tip]')?.getAttribute('data-tip') || '';
          if (tip !== readout) setReadout(tip);
        }}
        onPointerLeave=${() => setReadout('')}
      >
        <svg
          class="tl-svg"
          ref=${svgRef}
          onPointerDown=${(e) => {
            if (!geomRef.current) return;
            stopPlay();
            draggingRef.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore capture error.
            }
            scrub(e);
          }}
          onPointerMove=${(e) => draggingRef.current && scrub(e)}
          onPointerUp=${() => {
            draggingRef.current = false;
          }}
          onPointerCancel=${() => {
            draggingRef.current = false;
          }}
        />
      </div>
    </section>`
  );
}
