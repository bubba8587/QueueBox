// MapCanvas: districts, slots/sockets/tiles, shelf-packing DP, free-layout district drag + undo/redo,
// pan/zoom/pinch camera, minimap, zoom controls, block/district context menu, and idle card.

import { useEffect, useLayoutEffect, useRef, useState } from '../vendor/preact-hooks.js';
import {
  HUMAN,
  UNMAPPED,
  blockMeta,
  heat,
  isIdleFree,
  itemCounts,
  presence,
  recentToucher,
} from '../../core/model.js';
import { agentsInBlock } from '../../core/merges.js';
import {
  ESC,
  colorOf,
  cssLen,
  escapeLayer,
  inkOf,
  storageGet,
  storageSet,
  toast,
  uiScale,
} from '../lib/dom.js';
import { store, useStore } from '../store.js';
import { BlockSocket, BlockTile, isBlockActive } from './BlockTile.js';
import { openHelp } from './Popover.js';
import { AgentFace, Icon } from './Primitives.js';
import { Toasts } from './Toasts.js';
import { WorktreeBar } from './WorktreeBar.js';
import { html } from '../lib/html.js';

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 2.5;
const ZOOM_SNAP = 0.1;
const ZOOM_STEP = 1.4;
const SEPARATE_GAP = 12;
const HOUR = 3600_000;
const NOT_CANVAS = '.wt-bar, .map-ctrl, .map-mini, .district-label, button, input, select, textarea, a, [contenteditable]';

const boundZoom = (z) => (Number.isFinite(z) ? Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z)) : 1);
const snapZoom = (z) => boundZoom(Math.round(boundZoom(z) / ZOOM_SNAP + 1e-9) * ZOOM_SNAP);
const isPhone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 860px)').matches;

function wheelZoomDelta(e) {
  const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
  return Math.max(-0.24, Math.min(0.24, -px * 0.0028));
}

export function separate(boxes, gap = SEPARATE_GAP) {
  const order = [...boxes].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0) || a.x + a.y - (b.x + b.y));
  const placed = [];
  for (const b of order) {
    for (let guard = 0; guard < 1000; guard++) {
      let worst = null;
      let most = 0;
      for (const o of placed) {
        const ox = Math.min(b.x + b.w + gap, o.x + o.w + gap) - Math.max(b.x, o.x);
        const oy = Math.min(b.y + b.h + gap, o.y + o.h + gap) - Math.max(b.y, o.y);
        if (ox > 0 && oy > 0 && ox * oy > most) {
          most = ox * oy;
          worst = o;
        }
      }
      if (!worst) break;
      const right = worst.x + worst.w + gap - b.x;
      const down = worst.y + worst.h + gap - b.y;
      if (right <= down) b.x += right;
      else b.y += down;
    }
    placed.push(b);
  }
  return boxes;
}

function buildDistrictTree(board) {
  if (!board) return { list: [], roots: [] };
  const raw = [...(board.districts || [])];
  if (!raw.some((d) => d.id === '_unmapped') && board.blocks?.some((b) => b.id === UNMAPPED)) {
    raw.push({ id: '_unmapped', name: 'Unmapped files' });
  }
  const byId = new Map();
  const list = raw.map((d) => {
    const node = { ...d, own: [], blocks: [], kids: [], up: null, depth: 0 };
    byId.set(d.id, node);
    return node;
  });
  for (const d of list) {
    if (d.parent && byId.has(d.parent)) {
      d.up = byId.get(d.parent);
      d.up.kids.push(d);
    }
  }
  for (const d of list) {
    for (let p = d.up; p; p = p.up) d.depth++;
  }
  for (const b of board.blocks || []) {
    const target = byId.get(b.district) || byId.get('_unmapped') || list[0];
    if (!target) continue;
    target.own.push(b.id);
    for (let p = target; p; p = p.up) p.blocks.push(b.id);
  }
  const roots = list.filter((d) => !d.up);
  return { list, roots, byId };
}

export function MapCanvas({ onRegisterTileMenu }) {
  const s = useStore();
  const wrapRef = useRef(null);
  const rootRef = useRef(null);
  const miniRef = useRef(null);
  const menuRef = useRef(null);

  const [collapsed, setCollapsed] = useState(() => new Set(storageGet('queuebox.collapsed', [])));
  const [menu, setMenu] = useState(null); // { x, y, items, returnTo }
  const [layoutVersion, setLayoutVersion] = useState(0);

  // Camera & layout refs (imperative for 60fps pan/zoom/pinch without React re-renders)
  const savedPan = useRef(storageGet('queuebox.pan', {}));
  const camRef = useRef({
    x: Number(savedPan.current.x) || 0,
    y: Number(savedPan.current.y) || 0,
    zoom: Number.isFinite(Number(savedPan.current.zoom)) ? boundZoom(Number(savedPan.current.zoom)) : NaN,
    fitted: savedPan.current.fitted !== false,
    rawZoom: NaN,
    lastZoom: NaN,
  });
  const pendingLayoutRef = useRef(null);
  const holdStillRef = useRef(null);
  const undoneRef = useRef([]);
  const redoneRef = useRef([]);
  const miniMapRef = useRef({ scale: 1, ox: 0, oy: 0 });
  const fitKeyRef = useRef('');
  const saveTimerRef = useRef(0);

  const st = s.view;
  const now = s.viewNow;
  const board = s.board;
  const { list: districts, roots } = buildDistrictTree(board);

  // Compute block visibility (Active Only) and district collapsed summaries
  const slotHidden = new Map();
  if (st) {
    for (const b of board?.blocks || []) {
      const stateB = st.blocks[b.id];
      const inTray = !!(stateB?.holder || stateB?.queued?.whole);
      const wtEntry = s.wtIndex?.byBlock?.get(b.id);
      slotHidden.set(b.id, !!s.activeOnly && !isBlockActive(st, b.id, now, s.selected, wtEntry) && !inTray);
    }
  }

  const toggleCollapse = (id) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      storageSet('queuebox.collapsed', [...next]);
      fitKeyRef.current = '';
      return next;
    });
  };

  // Layout undo/redo helpers
  const copyLayout = (l) => (l ? JSON.parse(JSON.stringify(l)) : null);
  const currentLayout = () => pendingLayoutRef.current || board?.layout?.districts || null;

  const rememberLayout = (prev) => {
    undoneRef.current.push(prev);
    if (undoneRef.current.length > 20) undoneRef.current.shift();
    redoneRef.current.length = 0;
  };

  const putLayout = async (next, said) => {
    pendingLayoutRef.current = null;
    const ok = await store.boardOp({ op: 'layout', districts: next });
    if (!ok) return false;
    fitKeyRef.current = '';
    setLayoutVersion((v) => v + 1);
    if (said) toast(said);
    return true;
  };

  const undoLayout = async () => {
    if (!undoneRef.current.length) return;
    const prev = undoneRef.current.pop();
    redoneRef.current.push(copyLayout(currentLayout()));
    if (!(await putLayout(prev, 'Undone.'))) redoneRef.current.pop();
  };

  const redoLayout = async () => {
    if (!redoneRef.current.length) return;
    const next = redoneRef.current.pop();
    undoneRef.current.push(copyLayout(currentLayout()));
    if (!(await putLayout(next, 'Redone.'))) undoneRef.current.pop();
  };

  const tidy = async () => {
    const prev = copyLayout(currentLayout());
    if (!prev || !Object.keys(prev).length) {
      home();
      return;
    }
    rememberLayout(prev);
    const ok = await putLayout(null);
    if (ok) {
      home();
      toast('Tidied the map.', 'info', { action: { label: 'Undo', run: () => undoLayout() } });
    }
  };

  const saveView = () => {
    const c = camRef.current;
    storageSet('queuebox.pan', { x: Math.round(c.x), y: Math.round(c.y), zoom: c.zoom, fitted: c.fitted });
  };

  const paintMini = () => {
    const mini = miniRef.current;
    const wrap = wrapRef.current;
    const root = rootRef.current;
    const c = camRef.current;
    if (!mini || !wrap || !root || isPhone() || !Number.isFinite(c.zoom) || c.zoom <= 0) {
      if (mini) mini.hidden = true;
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const dEls = [...root.querySelectorAll('.district:not([hidden])')].filter((el) => el.offsetParent);
    if (!dEls.length) {
      mini.hidden = true;
      return;
    }
    const mapBox = (el) => {
      const r = el.getBoundingClientRect();
      return { x: (r.left - rootRect.left) / c.zoom, y: (r.top - rootRect.top) / c.zoom, w: r.width / c.zoom, h: r.height / c.zoom };
    };
    const boxes = dEls.map((el) => ({ el, id: el.dataset.district, ...mapBox(el) }));
    const pad = 12 * uiScale();
    const w = Math.max(...boxes.map((b) => b.x + b.w)) + pad;
    const hh = Math.max(...boxes.map((b) => b.y + b.h)) + pad;
    const barH = wrap.querySelector('.wt-bar:not([hidden])')?.offsetHeight || 0;
    const W = wrap.clientWidth;
    const H = wrap.clientHeight - barH;
    const inView = c.x >= -1 && c.y >= -1 && c.x + w * c.zoom <= W + 1 && c.y + hh * c.zoom <= H + 1;
    mini.hidden = inView;
    if (inView) return;

    const view = { x: -c.x / c.zoom, y: -c.y / c.zoom, w: W / c.zoom, h: H / c.zoom };
    const x0 = Math.min(0, view.x);
    const y0 = Math.min(0, view.y);
    const x1 = Math.max(w, view.x + view.w);
    const y1 = Math.max(hh, view.y + view.h);
    const MW = 168 * uiScale();
    const MH = 104 * uiScale();
    const scale = Math.min(MW / (x1 - x0), MH / (y1 - y0));
    const ox = (MW - (x1 - x0) * scale) / 2 - x0 * scale;
    const oy = (MH - (y1 - y0) * scale) / 2 - y0 * scale;
    miniMapRef.current = { scale, ox, oy };
    mini.style.width = `${Math.round(MW)}px`;
    mini.style.height = `${Math.round(MH)}px`;
    const at = (b) =>
      `left:${(ox + b.x * scale).toFixed(1)}px;top:${(oy + b.y * scale).toFixed(1)}px;width:${Math.max(1, b.w * scale).toFixed(1)}px;height:${Math.max(1, b.h * scale).toFixed(1)}px`;
    const parts = [];
    for (const b of boxes) {
      parts.push(`<i class="mm-d" style="${at(b)}"></i>`);
      if (b.el.classList.contains('collapsed')) continue;
      for (const slot of b.el.querySelectorAll(':scope > .district-grid > .slot:not([hidden])')) {
        if (!slot.offsetParent) continue;
        const bid = slot.dataset.slot;
        const holder = store.view?.blocks?.[bid]?.holder;
        const color = holder ? colorOf(store.view, holder) : '';
        parts.push(`<i class="mm-t${holder ? ' held' : ''}" style="${at(mapBox(slot))}${color ? `;--mc:${color}` : ''}"></i>`);
      }
    }
    parts.push(
      `<div class="mm-view" style="left:${ox + view.x * scale}px;top:${oy + view.y * scale}px;width:${view.w * scale}px;height:${view.h * scale}px"></div>`,
    );
    mini.innerHTML = parts.join('');
  };

  const placeCamera = () => {
    const root = rootRef.current;
    const wrap = wrapRef.current;
    if (!root || !wrap || isPhone()) return;
    const c = camRef.current;
    const barH = wrap.querySelector('.wt-bar:not([hidden])')?.offsetHeight || 0;
    root.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.zoom})`;
    const step = 24 * uiScale() * c.zoom;
    wrap.style.backgroundSize = `${step}px ${step}px`;
    wrap.style.backgroundPosition = `${c.x}px ${barH + c.y}px`;
    wrap.dispatchEvent(new CustomEvent('map:pan'));
    paintMini();
  };

  const contentSize = () => {
    const root = rootRef.current;
    if (!root) return { w: 100, h: 100 };
    let w = 0;
    let hh = 0;
    for (const el of root.querySelectorAll(':scope > .shelf > .district:not([hidden]), :scope > .district:not([hidden])')) {
      w = Math.max(w, el.offsetLeft + el.offsetWidth);
      hh = Math.max(hh, el.offsetTop + el.offsetHeight);
    }
    const pad = 12 * uiScale();
    return { w: Math.max(60, w + pad), h: Math.max(60, hh + pad) };
  };

  const frame = () => {
    const wrap = wrapRef.current;
    if (!wrap || isPhone()) return;
    const { w, h: hh } = contentSize();
    const barH = wrap.querySelector('.wt-bar:not([hidden])')?.offsetHeight || 0;
    const W = Math.max(60, wrap.clientWidth);
    const H = Math.max(60, wrap.clientHeight - barH);
    const c = camRef.current;
    c.zoom = boundZoom(Math.min(W / w, H / hh, 1.5) * 0.97);
    c.fitted = true;
    c.x = (W - w * c.zoom) / 2;
    c.y = (H - hh * c.zoom) / 2;
    placeCamera();
    saveView();
  };

  const zoomAt = (nextZoom, cx, cy) => {
    const root = rootRef.current;
    if (!root || isPhone()) return;
    const c = camRef.current;
    const z = boundZoom(nextZoom);
    if (!Number.isFinite(c.zoom) || Math.abs(z - c.zoom) < 1e-4) return;
    const r = root.getBoundingClientRect();
    const rx = (cx - r.left) / c.zoom;
    const ry = (cy - r.top) / c.zoom;
    c.x += rx * (c.zoom - z);
    c.y += ry * (c.zoom - z);
    c.zoom = z;
    c.fitted = false;
    placeCamera();
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(saveView, 250);
  };

  const zoomBy = (factor) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    const barH = wrap.querySelector('.wt-bar:not([hidden])')?.offsetHeight || 0;
    zoomAt((camRef.current.zoom || 1) * factor, r.left + r.width / 2, r.top + barH + (r.height - barH) / 2);
  };

  const home = () => {
    fitKeyRef.current = '';
    runFit();
    frame();
  };

  // Shelf-packing DP + free layout pass on DOM after render
  const runFit = () => {
    const wrap = wrapRef.current;
    const root = rootRef.current;
    if (!wrap || !root || !board) return;
    const barH = wrap.querySelector('.wt-bar:not([hidden])')?.offsetHeight || 0;
    const dEls = new Map();
    for (const el of root.querySelectorAll('.district[data-district]')) {
      dEls.set(el.dataset.district, el);
    }
    const visibleCount = (d) => {
      const n = d.blocks.filter((bid) => !slotHidden.get(bid)).length;
      return collapsed.has(d.id) ? Math.min(1, n) : n;
    };
    const placed = currentLayout();
    const visCounts = districts.map(visibleCount);
    const key = `${wrap.clientWidth}x${wrap.clientHeight}x${barH}x${visCounts.join(',')}x${[...collapsed].join(',')}x${placed ? JSON.stringify(placed) : ''}`;
    if (key === fitKeyRef.current) return;
    fitKeyRef.current = key;

    const shown = roots.filter((d) => visibleCount(d) > 0);
    root.classList.remove('free');
    root.style.width = '';
    root.style.height = '';
    for (const el of dEls.values()) {
      el.style.left = '';
      el.style.top = '';
    }

    const setCols = (d, cols) => {
      const el = dEls.get(d.id);
      const grid = el?.querySelector(':scope > .district-grid');
      if (grid) grid.style.setProperty('--cols', String(cols));
    };

    const inheritNested = () => {
      for (const d of [...districts].sort((a, b) => a.depth - b.depth)) {
        if (!d.up) continue;
        const pGrid = dEls.get(d.up.id)?.querySelector(':scope > .district-grid');
        setCols(d, pGrid?.style.getPropertyValue('--cols') || '3');
      }
    };

    if (isPhone()) {
      for (const d of districts) setCols(d, 2);
      root.style.transform = '';
      wrap.style.backgroundSize = '';
      wrap.style.backgroundPosition = '';
      return;
    }

    const css = getComputedStyle(document.documentElement);
    const sc = uiScale();
    const uw = cssLen(css, '--unit-w', 128);
    const uh = cssLen(css, '--unit-h', 44);
    const gap = cssLen(css, '--gap', 6);
    const PAD_X = 18 * sc;
    const PAD_Y = 34 * sc;
    const BETWEEN = 12 * sc;
    const W = Math.max(120, wrap.clientWidth - 2 * 12 * sc);
    const ns = shown.map(visibleCount);
    const m = ns.length;
    const widthOf = (n, R) => {
      const cols = Math.ceil(n / R);
      return cols * uw + (cols - 1) * gap + PAD_X;
    };
    const shelfH = (R) => R * uh + (R - 1) * gap + PAD_Y;
    const Rmax = Math.min(12, Math.max(1, ...ns));

    const best = new Array(m + 1).fill(null);
    best[m] = { h: 0 };
    for (let i = m - 1; i >= 0; i--) {
      for (let R = 1; R <= Rmax; R++) {
        let w = -BETWEEN;
        for (let j = i; j < m; j++) {
          w += BETWEEN + widthOf(ns[j], R);
          if (w > W && (j > i || Math.ceil(ns[j] / R) > 1)) break;
          const rows = Math.max(...ns.slice(i, j + 1).map((n) => Math.ceil(n / Math.ceil(n / R))));
          const h = shelfH(rows) + (j + 1 < m ? BETWEEN : 0) + best[j + 1].h;
          if (!best[i] || h < best[i].h - 0.5) best[i] = { h, end: j, R };
        }
      }
      if (!best[i]) {
        const rows = Math.max(1, ns[i]);
        best[i] = { h: shelfH(rows) + (i + 1 < m ? BETWEEN : 0) + best[i + 1].h, end: i, R: rows };
      }
    }

    // Apply shelf grouping via CSS flex-break/order or shelf containers?
    // Set --cols per district and group shelves by flex row break using order + shelf grouping!
    const shelves = [];
    for (let i = 0; i < m; ) {
      const { end, R } = best[i];
      const group = shown.slice(i, end + 1);
      group.forEach((d, k) => setCols(d, Math.max(1, Math.ceil(ns[i + k] / R))));
      shelves.push(group);
      i = end + 1;
    }
    for (const d of shown) {
      if (placed?.[d.id]?.cols) setCols(d, placed[d.id].cols);
    }
    inheritNested();

    // Position top-level districts into shelf rows using coordinates when free or via .shelf wrappers.
    // To keep Preact DOM ownership clean AND support exact shelf rows without reparenting nodes,
    // we compute exact shelf coordinates (or free coordinates) on .map.free!
    // Wait: let's check if .shelf is needed by styles.css or smoke.js.
    if (placed && Object.keys(placed).length) {
      // First lay out on shelves temporarily to read natural offsetLeft/offsetTop for unplaced districts
      let curY = 0;
      const shelfPos = new Map();
      for (const group of shelves) {
        let curX = 0;
        let rowH = 0;
        for (const d of group) {
          const el = dEls.get(d.id);
          if (!el) continue;
          shelfPos.set(d.id, { x: curX, y: curY });
          curX += el.offsetWidth + BETWEEN;
          rowH = Math.max(rowH, el.offsetHeight);
        }
        curY += rowH + BETWEEN;
      }
      const boxes = shown
        .map((d) => {
          const el = dEls.get(d.id);
          if (!el) return null;
          const p = placed[d.id];
          const sp = shelfPos.get(d.id) || { x: 0, y: 0 };
          return {
            d,
            el,
            x: p ? p.x * sc : sp.x,
            y: p ? p.y * sc : sp.y,
            w: el.offsetWidth,
            h: el.offsetHeight,
            rank: d.id === holdStillRef.current ? 0 : p ? 1 : 2,
          };
        })
        .filter(Boolean);
      separate(boxes, SEPARATE_GAP * sc);
      root.classList.add('free');
      let right = 0;
      let bottom = 0;
      for (const b of boxes) {
        b.el.style.left = `${b.x}px`;
        b.el.style.top = `${b.y}px`;
        right = Math.max(right, b.x + b.w);
        bottom = Math.max(bottom, b.y + b.h);
      }
      root.style.width = `${right + 12 * sc}px`;
      root.style.height = `${bottom + 12 * sc}px`;
    } else {
      // Exact shelf placement via absolute coordinates inside .map.free so Preact owns the DOM cleanly!
      root.classList.add('free');
      let curY = 12 * sc;
      let right = 0;
      for (const group of shelves) {
        let curX = 12 * sc;
        let rowH = 0;
        for (const d of group) {
          const el = dEls.get(d.id);
          if (!el) continue;
          el.style.left = `${curX}px`;
          el.style.top = `${curY}px`;
          curX += el.offsetWidth + BETWEEN;
          rowH = Math.max(rowH, el.offsetHeight);
        }
        right = Math.max(right, curX - BETWEEN);
        curY += rowH + BETWEEN;
      }
      root.style.width = `${right + 12 * sc}px`;
      root.style.height = `${Math.max(0, curY - BETWEEN) + 12 * sc}px`;
    }

    const c = camRef.current;
    if (Number.isFinite(c.zoom) && !c.fitted) placeCamera();
    else frame();
  };

  useLayoutEffect(() => {
    runFit();
  });

  // Expose mapApi to store
  useEffect(() => {
    store.mapApi = {
      refit() {
        fitKeyRef.current = '';
        requestAnimationFrame(() => runFit());
      },
      fitCamera: home,
      zoomBy,
      tidy,
      undo: undoLayout,
      redo: redoLayout,
      get zoom() {
        return isPhone() || !Number.isFinite(camRef.current.zoom) ? 1 : camRef.current.zoom;
      },
    };
    const onResize = () => {
      fitKeyRef.current = '';
      runFit();
    };
    window.addEventListener('resize', onResize);
    return () => {
      store.mapApi = null;
      window.removeEventListener('resize', onResize);
    };
  }, [board, collapsed, s.activeOnly]);

  // Context menu helpers
  const closeMenu = (restore = false) => {
    setMenu((prev) => {
      if (restore && prev?.returnTo) prev.returnTo.focus?.();
      return null;
    });
  };

  const openBlockMenu = (id, x, y, returnTo) => {
    if (!st?.blocks?.[id]) return;
    const b = st.blocks[id];
    const items = [
      { label: 'Details', run: () => store.select(id) },
    ];
    if (!s.replayTs && id !== UNMAPPED) {
      if (b.holder) items.push({ label: 'Release', run: () => store.act.release(id) });
      if (b.queued) items.push({ label: 'Unqueue', run: () => store.act.unqueue(id) });
      else items.push({ label: 'Queue', run: () => store.act.queue(id) });
      items.push({ label: b.frozen ? 'Unfreeze' : 'Freeze', run: () => store.act.freeze(id, !b.frozen) });
      items.push({ sep: true });
      items.push({
        label: 'Split Block…',
        run: () =>
          store.openPopover({
            key: `split:${id}`,
            anchor: returnTo,
            title: `Split ${store.nameOf(id)}`,
            body: 'Name the new block (paths can be adjusted in board.json).',
            field: true,
            rows: 1,
            placeholder: 'New block name',
            actions: [
              {
                label: 'Split',
                cls: 'confirm',
                run: (val) =>
                  val.trim() ? store.boardOp({ op: 'split', block: id, name: val.trim() }, `Split ${store.nameOf(id)}.`) : false,
              },
            ],
          }),
      });
      items.push({
        label: 'Dissolve Block',
        run: () =>
          store.openPopover({
            key: `dissolve:${id}`,
            anchor: returnTo,
            title: `Dissolve ${store.nameOf(id)}?`,
            body: 'Remove this block from the board? Its files become unmapped.',
            actions: [
              {
                label: 'Dissolve',
                cls: 'danger',
                run: () => store.boardOp({ op: 'dissolve', block: id }, `Dissolved ${store.nameOf(id)}.`),
              },
            ],
          }),
      });
    }
    setMenu({ x, y, items, returnTo });
  };

  useEffect(() => {
    onRegisterTileMenu?.(openBlockMenu);
  });

  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (e) => {
      if (!menuRef.current?.contains(e.target)) closeMenu(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    const unesc = escapeLayer(ESC.menu, () => !!menu, () => closeMenu(true));
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      unesc();
    };
  }, [menu]);

  // Undo/Redo keyboard shortcuts + Space pan + wheel zoom + drag pan + pinch
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let grab = null;
    let spaceDown = false;
    let swallowClick = false;
    const touches = new Map();
    let pinch = null;
    let pinchEnded = 0;

    const midDist = () => {
      const [a, b] = [...touches.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };

    const onKeyDown = (e) => {
      if (e.code === 'Space' && !isPhone() && !e.target.closest?.('input, textarea, select, button, a, [contenteditable], [role="button"], [role="menuitem"]')) {
        e.preventDefault();
        spaceDown = true;
        return;
      }
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isPhone()) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey && undoneRef.current.length) {
        e.preventDefault();
        undoLayout();
      } else if (((k === 'z' && e.shiftKey) || k === 'y') && redoneRef.current.length) {
        e.preventDefault();
        redoLayout();
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') spaceDown = false;
    };
    const onBlur = () => {
      spaceDown = false;
    };

    const onPointerDownCapture = (e) => {
      if (e.pointerType === 'touch' && !isPhone()) {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2 && Number.isFinite(camRef.current.zoom)) {
          grab = null;
          wrap.classList.remove('panning');
          document.dispatchEvent(new PointerEvent('pointercancel'));
          const m = midDist();
          const r = rootRef.current.getBoundingClientRect();
          const c = camRef.current;
          pinch = { z0: c.zoom, m0: m, left: r.left - c.x, top: r.top - c.y, ox: m.x - r.left, oy: m.y - r.top };
          closeMenu(false);
        }
        return;
      }
      if (spaceDown && !isPhone() && !grab && e.button === 0 && !e.target.closest('.wt-bar, .map-ctrl')) {
        e.stopPropagation();
        e.preventDefault();
        const c = camRef.current;
        grab = { id: e.pointerId, x: e.clientX, y: e.clientY, px: c.x, py: c.y, panning: false, slop: 4 };
      }
    };

    const onPointerDown = (e) => {
      if (isPhone() || grab || e.target.closest(NOT_CANVAS)) return;
      const onTile = !!e.target.closest('.tile');
      if (e.pointerType === 'mouse' ? !(e.button === 1 || (e.button === 0 && !onTile)) : !e.isPrimary) return;
      const c = camRef.current;
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, px: c.x, py: c.y, panning: false, slop: e.pointerType === 'mouse' ? 4 : 9 };
    };

    const onPointerMove = (e) => {
      if (touches.has(e.pointerId)) {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && touches.size === 2) {
          const m = midDist();
          const z = boundZoom(pinch.z0 * (m.d / pinch.m0.d));
          const c = camRef.current;
          c.x = m.x - pinch.left - pinch.ox * (z / pinch.z0);
          c.y = m.y - pinch.top - pinch.oy * (z / pinch.z0);
          c.zoom = z;
          c.fitted = false;
          placeCamera();
          return;
        }
      }
      if (!grab || e.pointerId !== grab.id || pinch) return;
      if (store.dnd?.active) return endPan();
      const dx = e.clientX - grab.x;
      const dy = e.clientY - grab.y;
      if (!grab.panning) {
        if (Math.hypot(dx, dy) < grab.slop) return;
        grab.panning = true;
        closeMenu(false);
        wrap.classList.add('panning');
        try {
          wrap.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors.
        }
      }
      const c = camRef.current;
      c.fitted = false;
      c.x = grab.px + dx;
      c.y = grab.py + dy;
      placeCamera();
    };

    const endPan = (e) => {
      if (e && touches.delete(e.pointerId) && pinch) {
        pinch = null;
        pinchEnded = Date.now();
        saveView();
      }
      if (!grab || (e && e.pointerId !== grab.id)) return;
      if (grab.panning) {
        swallowClick = true;
        setTimeout(() => (swallowClick = false), 0);
        saveView();
      }
      wrap.classList.remove('panning');
      grab = null;
    };

    const onClickCapture = (e) => {
      if (Date.now() - pinchEnded <= 400 || swallowClick) {
        swallowClick = false;
        e.stopPropagation();
        e.preventDefault();
      }
    };

    const onMouseDown = (e) => {
      if (e.button === 1 && !isPhone()) e.preventDefault();
    };

    const onWheel = (e) => {
      if (isPhone() || e.target.closest('.wt-bar')) return;
      e.preventDefault();
      const c = camRef.current;
      if (!Number.isFinite(c.zoom)) return;
      if (c.zoom !== c.lastZoom) c.rawZoom = c.zoom;
      c.rawZoom = boundZoom(c.rawZoom * (1 + wheelZoomDelta(e)));
      c.lastZoom = snapZoom(c.rawZoom);
      zoomAt(c.lastZoom, e.clientX, e.clientY);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    wrap.addEventListener('pointerdown', onPointerDownCapture, true);
    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', endPan);
    wrap.addEventListener('pointercancel', endPan);
    wrap.addEventListener('lostpointercapture', endPan);
    wrap.addEventListener('click', onClickCapture, true);
    wrap.addEventListener('mousedown', onMouseDown);
    wrap.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      wrap.removeEventListener('pointerdown', onPointerDownCapture, true);
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerup', endPan);
      wrap.removeEventListener('pointercancel', endPan);
      wrap.removeEventListener('lostpointercapture', endPan);
      wrap.removeEventListener('click', onClickCapture, true);
      wrap.removeEventListener('mousedown', onMouseDown);
      wrap.removeEventListener('wheel', onWheel);
    };
  }, []);

  // District drag-to-place (free layout)
  const startDistrictDrag = (d, e) => {
    if (isPhone() || e.button !== 0 || s.replayTs || d.up || d.id.startsWith('_')) return;
    const root = rootRef.current;
    const el = e.currentTarget.closest('.district');
    if (!root || !el) return;
    e.stopPropagation();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const startLeft = el.offsetLeft;
    const startTop = el.offsetTop;
    let moved = false;
    const prevLayout = copyLayout(currentLayout());

    const snapshotDom = () => {
      const out = { ...(currentLayout() || {}) };
      const sc = uiScale();
      for (const node of root.querySelectorAll(':scope > .district:not([hidden])')) {
        const id = node.dataset.district;
        const grid = node.querySelector(':scope > .district-grid');
        out[id] = {
          x: Math.round(node.offsetLeft / sc),
          y: Math.round(node.offsetTop / sc),
          cols: Number(grid?.style.getPropertyValue('--cols')) || 1,
        };
      }
      return out;
    };

    const onMove = (ev) => {
      const z = camRef.current.zoom || 1;
      const dx = (ev.clientX - x0) / z;
      const dy = (ev.clientY - y0) / z;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      el.classList.add('lifting');
      el.style.left = `${Math.max(0, startLeft + dx)}px`;
      el.style.top = `${Math.max(0, startTop + dy)}px`;
    };

    const onUp = async () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      el.classList.remove('lifting');
      if (!moved) return;
      holdStillRef.current = d.id;
      const next = snapshotDom();
      pendingLayoutRef.current = next;
      rememberLayout(prevLayout);
      await putLayout(next);
      holdStillRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Minimap click/drag
  const miniGo = (e) => {
    const mini = miniRef.current;
    const wrap = wrapRef.current;
    if (!mini || !wrap) return;
    const r = mini.getBoundingClientRect();
    const { ox, oy, scale } = miniMapRef.current;
    const mx = (e.clientX - r.left - ox) / scale;
    const my = (e.clientY - r.top - oy) / scale;
    const barH = wrap.querySelector('.wt-bar:not([hidden])')?.offsetHeight || 0;
    const c = camRef.current;
    c.x = wrap.clientWidth / 2 - mx * c.zoom;
    c.y = (wrap.clientHeight - barH) / 2 - my * c.zoom;
    c.fitted = false;
    placeCamera();
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(saveView, 250);
  };

  // Idle card calculation
  const idleCardInfo = (() => {
    if (!st || s.mode !== 'live' || s.replayTs) return null;
    const agents = Object.values(st.agents).filter(
      (a) => a.id !== HUMAN && !a.leftAt && presence(st, a.id, now) !== 'stale',
    );
    const idle = agents.every((a) => isIdleFree(st, a.id, now));
    if (!idle) {
      if (store.idleHidden) store.idleHidden = false;
      return null;
    }
    if (s.idleHidden) return null;
    const fresh = !agents.length && !s.events.some((e) => e.type === 'agent.join');
    const words = fresh
      ? 'Welcome to QueueBox. Start an agent, file a first item, or open Help to see how the board works.'
      : agents.length
        ? 'All agents are idle! Want to get something done?'
        : 'No agents on the board yet. Want to start one?';
    return { fresh, hasAgents: agents.length > 0, words };
  })();

  const renderDistrict = (d) => {
    const isCollapsed = collapsed.has(d.id);
    const visibleBlocks = d.blocks.filter((bid) => !slotHidden.get(bid));
    const isHidden = visibleBlocks.length === 0;

    // Aggregate summary for collapsed district
    let sum = null;
    if (isCollapsed && st) {
      sum = { n: 0, conflict: 0, fail: 0, bug: 0, calls: 0, task: 0, frozen: 0, queued: 0, holders: new Set(), match: false, any: false, selected: false, lv: 0, lc: '' };
      const trespass = new Set((s.alertList || []).filter((a) => a.kind === 'trespass' || a.kind === 'frozen').map((a) => a.block));
      const focusBlocks = s.focusWt ? s.wtIndex?.byTree?.get(s.focusWt) : null;
      const focusTree = s.focusWt ? s.worktrees?.list.find((w) => w.name === s.focusWt) : null;
      for (const bid of d.blocks) {
        const b = st.blocks[bid];
        if (!b) continue;
        const c = itemCounts(st, bid);
        const wtEntry = s.wtIndex?.byBlock?.get(bid);
        const clash = wtEntry && (wtEntry.conflict || wtEntry.clash);
        sum.n++;
        if (trespass.has(bid) || clash) sum.conflict++;
        if (b.test && !b.test.ok && now - b.test.ts < 6 * HOUR) sum.fail++;
        sum.bug += c.bug;
        sum.calls += c.decision + c.question;
        sum.task += c.task;
        if (b.frozen) sum.frozen++;
        if (b.queued && !b.holder) sum.queued++;
        if (b.holder) sum.holders.add(b.holder);
        const matched = s.search ? s.search.matches.has(bid) : false;
        const inFocus = focusBlocks ? focusBlocks.has(bid) : true;
        if (s.search && matched) sum.match = true;
        if (!((!!s.search && !matched) || !inFocus)) sum.any = true;
        if (s.selected === bid) sum.selected = true;
        const toucher = recentToucher(b, now, HOUR);
        let lv = 0;
        let lc = '';
        if (s.lens === 'heat' && toucher) {
          const hv = heat(b, now);
          lv = hv >= 2 ? 36 : hv >= 0.8 ? 26 : hv > 0.15 ? 16 : 0;
          lc = colorOf(st, toucher);
        }
        if (focusBlocks?.has(bid) && focusTree?.agents?.length) {
          const who = agentsInBlock(st, focusTree, bid);
          lc = who.length === 1 ? colorOf(st, who[0]) : 'var(--text-dim)';
          lv = 26;
        }
        if (lv > sum.lv) {
          sum.lv = lv;
          sum.lc = lc;
        }
      }
    }

    return (
      html`<section
        key=${d.id}
        class=${`district${d.up ? ' nested' : ''}${isCollapsed ? ' collapsed' : ''}`}
        data-district=${d.id}
        hidden=${isHidden}
      >
        <div
          class="district-head"
          onContextMenu=${(e) => {
            e.preventDefault();
            setMenu({
              x: e.clientX,
              y: e.clientY,
              returnTo: e.currentTarget,
              items: [
                { label: isCollapsed ? 'Expand District' : 'Collapse District', run: () => toggleCollapse(d.id) },
              ],
            });
          }}
        >
          <span
            class="district-label"
            onPointerDown=${(e) => startDistrictDrag(d, e)}
          >
            ${d.name}
          </span>
          <button
            class="icon-btn district-fold"
            type="button"
            aria-expanded=${String(!isCollapsed)}
            aria-label=${`${isCollapsed ? 'Expand' : 'Collapse'} ${d.name}`}
            title=${isCollapsed ? 'Expand' : 'Collapse to one card'}
            onClick=${() => toggleCollapse(d.id)}
          >
            <${Icon} name="chev" />
          </button>
        </div>
        ${isCollapsed && sum && (
          html`<div
            class=${`dsum${sum.conflict ? ' conflict' : ''}${sum.selected ? ' selected' : ''}${!sum.any ? ' dim' : ''}${sum.match ? ' match' : ''}`}
            style=${{ '--lv': `${Math.round(sum.lv)}%`, '--lc': sum.lc || 'var(--surface)' }}
            title="Collapsed district"
            onClick=${() => toggleCollapse(d.id)}
          >
            <div class="tile-name">${d.name}</div>
            <div class="tile-badges">
              <span class="badge">${sum.n} blocks</span>
              ${sum.conflict > 0 && (
                html`<span class="badge danger" title="Conflicts">
                  <${Icon} name="conflict" />
                  ${sum.conflict}
                </span>`
              )}
              ${sum.fail > 0 && (
                html`<span class="badge danger" title="Failing tests">
                  <${Icon} name="cross" />
                  ${sum.fail}
                </span>`
              )}
              ${sum.bug > 0 && (
                html`<span class="badge danger" title="Open bugs">
                  <${Icon} name="bug" />
                  ${sum.bug}
                </span>`
              )}
              ${sum.calls > 0 && (
                html`<span class="badge you" title="Your call">
                  <${Icon} name="decision" />
                  ${sum.calls}
                </span>`
              )}
              ${sum.task > 0 && (
                html`<span class="badge" title="Open tasks">
                  <${Icon} name="task" />
                  ${sum.task}
                </span>`
              )}
              ${sum.queued > 0 && (
                html`<span class="badge" title="Up next">
                  <${Icon} name="queue" />
                  ${sum.queued}
                </span>`
              )}
              ${sum.frozen > 0 && (
                html`<span class="badge" title="Frozen">
                  <${Icon} name="lock" />
                  ${sum.frozen}
                </span>`
              )}
            </div>
            <div class="feet">
              ${[...sum.holders].slice(0, 4).map((a) => (
                html`<i key=${a} style=${{ '--fc': colorOf(st, a), '--fci': inkOf(st, a) }} title="Reserves a block here">
                  <${AgentFace} agent=${st.agents[a]} />
                </i>`
              ))}
            </div>
          </div>`
        )}
        <div class="district-grid" hidden=${isCollapsed}>
          ${d.own.map((bid) => {
            const b = st?.blocks?.[bid];
            const away = !!(b?.holder || b?.queued?.whole);
            return (
              html`<div class="slot" key=${bid} data-slot=${bid} hidden=${!!slotHidden.get(bid)}>
                <${BlockSocket} id=${bid} />
                ${!away && html`<${BlockTile} id=${bid} inTray=${false} onContextMenu=${openBlockMenu} />`}
              </div>`
            );
          })}
          ${d.kids.map(renderDistrict)}
        </div>
      </section>`
    );
  };

  return (
    html`<main class="map-wrap" id="map-wrap" data-drop="map" aria-label="Blocks" ref=${wrapRef}>
      <${WorktreeBar} />
      <div class="map" id="map" ref=${rootRef} data-lv=${layoutVersion}>
        ${s.bootError ? (
          html`<p class="boot">The board didn't load: ${s.bootError}</p>`
        ) : !board || !st ? (
          html`<p class="boot">Loading</p>`
        ) : (
          roots.map(renderDistrict)
        )}
      </div>
      ${idleCardInfo && (
        html`<div class="idle-card" role="status">
          <p>${idleCardInfo.words}</p>
          <div class="idle-acts">
            ${idleCardInfo.fresh && (
              html`<button
                class="btn sm"
                type="button"
                onClick=${(e) => openHelp(document.querySelector('button[aria-label="Help"]') || e.currentTarget)}
              >
                Help
              </button>`
            )}
            ${(idleCardInfo.hasAgents || idleCardInfo.fresh) && (
              html`<button
                class="btn sm"
                type="button"
                onClick=${() => store.openNewItem(document.getElementById('new-item'))}
              >
                New Item
              </button>`
            )}
            <button
              class="btn sm confirm"
              type="button"
              title="Start a Claude Code session in the main checkout that takes the next queued work"
              onClick=${() => store.startAgent('')}
            >
              Start an Agent
            </button>
            <button
              class="icon-btn"
              type="button"
              aria-label="Hide this"
              title="Hide"
              onClick=${() => store.hideIdleCard()}
            >
              <${Icon} name="close" />
            </button>
          </div>
        </div>`
      )}
      <div
        class="map-mini"
        ref=${miniRef}
        hidden
        aria-hidden="true"
        onPointerDown=${(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          const el = e.currentTarget;
          el.setPointerCapture?.(e.pointerId);
          miniGo(e);
          const onMove = (ev) => miniGo(ev);
          const onUp = () => {
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerup', onUp);
            el.removeEventListener('pointercancel', onUp);
          };
          el.addEventListener('pointermove', onMove);
          el.addEventListener('pointerup', onUp);
          el.addEventListener('pointercancel', onUp);
        }}
      />
      <div class="map-ctrl">
        <button
          class="icon-btn map-tidy"
          type="button"
          title="Tidy: pack the districts again (T)"
          aria-label="Tidy the map"
          onClick=${tidy}
        >
          <${Icon} name="tidy" />
        </button>
        <button
          class="icon-btn map-zoom"
          type="button"
          title="Zoom out"
          aria-label="Zoom out"
          onClick=${() => zoomBy(1 / ZOOM_STEP)}
        >
          <svg class="ic" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>
        <button
          class="icon-btn map-zoom"
          type="button"
          title="Zoom in"
          aria-label="Zoom in"
          onClick=${() => zoomBy(ZOOM_STEP)}
        >
          <svg class="ic" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 8h9M8 3.5v9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>
        <button
          class="icon-btn map-fit"
          type="button"
          title="Fit the map"
          aria-label="Fit the map"
          onClick=${home}
        >
          <${Icon} name="fit" />
        </button>
      </div>
      ${menu && (
        html`<div
          ref=${menuRef}
          class="map-menu"
          role="menu"
          style=${{ position: 'fixed', left: `${Math.min(menu.x, innerWidth - 180)}px`, top: `${Math.min(menu.y, innerHeight - 200)}px`, zIndex: 70 }}
        >
          ${menu.items.map((it, i) =>
            it.sep ? (
              html`<div class="menubar-sep" key=${i} />`
            ) : (
              html`<button
                key=${i}
                type="button"
                role="menuitem"
                class="menubar-opt"
                onClick=${() => {
                  closeMenu(false);
                  it.run();
                }}
              >
                <span class="menubar-label">${it.label}</span>
              </button>`
            ),
          )}
        </div>`
      )}
      <${Toasts} inMap=${!isPhone()} />
    </main>`
  );
}
