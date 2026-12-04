// Hover Bezier tether overlay connecting a hovered agent's window to its held block sockets on the map.

import { useEffect, useRef } from '../vendor/preact-hooks.js';
import { presence } from '../../core/model.js';
import { colorOf } from '../lib/dom.js';
import { store } from '../store.js';
import { html } from '../lib/html.js';

export function Tethers() {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let frame = 0;
    let hot = null;
    let followUntil = 0;
    let followFrame = 0;

    function draw() {
      frame = 0;
      if (!svg || getComputedStyle(svg).display === 'none') return;
      const st = store.view;
      if (!st) return;
      const mapWrap = document.getElementById('map-wrap');
      const side = document.getElementById('side');
      if (!mapWrap || !side) return;
      const now = store.viewNow;
      const mapBox = mapWrap.getBoundingClientRect();
      const sideBox = side.getBoundingClientRect();
      const parts = [];
      for (const b of Object.values(st.blocks)) {
        if (!b.holder || b.holder !== hot) continue;
        const socket = document.querySelector(`.socket[data-socket="${CSS.escape(b.id)}"]`);
        const tile = document.querySelector(`.tray .tile[data-block="${CSS.escape(b.id)}"]`);
        if (!socket || !tile) continue;
        let fold = null;
        for (let el = socket.closest('.district.collapsed'); el; el = el.parentElement?.closest('.district.collapsed')) fold = el;
        const anchor = fold?.querySelector(':scope > .dsum') || socket;
        if (anchor === socket && socket.hidden) continue;
        const s = anchor.getBoundingClientRect();
        const t = tile.getBoundingClientRect();
        if (!s.width || !t.width) continue;
        const sx = s.right - 3;
        const sy = s.top + s.height / 2;
        const ex = sideBox.left - 1;
        const ey = t.top + t.height / 2;
        if (sy < mapBox.top + 4 || sy > mapBox.bottom - 4 || sx > mapBox.right) continue;
        if (ey < sideBox.top + 4 || ey > sideBox.bottom - 4) continue;
        const dx = Math.max(30, (ex - sx) * 0.5);
        const cls = presence(st, b.holder, now) === 'working' ? 'working' : '';
        const color = colorOf(st, b.holder);
        parts.push(`<path class="${cls}" d="M${sx} ${sy} C${sx + dx} ${sy}, ${ex - dx} ${ey}, ${ex} ${ey}" stroke="${color}"/>`);
        parts.push(`<circle cx="${sx}" cy="${sy}" r="2.6" fill="${color}"/>`);
      }
      const markup = parts.join('');
      if (svg.__html !== markup) {
        svg.innerHTML = markup;
        svg.__html = markup;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function follow(ms = 650) {
      followUntil = Math.max(followUntil, performance.now() + ms);
      if (followFrame) return;
      const loop = () => {
        followFrame = 0;
        draw();
        if (performance.now() < followUntil) followFrame = requestAnimationFrame(loop);
      };
      followFrame = requestAnimationFrame(loop);
    }

    const onPointerOver = (e) => {
      const win = e.target.closest?.('.win[data-win]');
      const sock = e.target.closest?.('.socket[data-socket], .tray .tile[data-block]');
      const id = sock?.dataset.socket || sock?.dataset.block;
      const next = win && !sock ? win.dataset.win : id ? store.view?.blocks[id]?.holder || null : null;
      if (next !== hot) {
        hot = next;
        schedule();
      }
    };

    store.tethersApi = { draw: schedule, follow };
    document.addEventListener('pointerover', onPointerOver);
    const mapWrap = document.getElementById('map-wrap');
    const side = document.getElementById('side');
    mapWrap?.addEventListener('scroll', schedule, { passive: true });
    mapWrap?.addEventListener('map:pan', schedule);
    side?.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      store.tethersApi = null;
      if (frame) cancelAnimationFrame(frame);
      if (followFrame) cancelAnimationFrame(followFrame);
      document.removeEventListener('pointerover', onPointerOver);
      mapWrap?.removeEventListener('scroll', schedule);
      mapWrap?.removeEventListener('map:pan', schedule);
      side?.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return html`<svg class="tethers" id="tethers" aria-hidden="true" ref=${svgRef} />`;
}
