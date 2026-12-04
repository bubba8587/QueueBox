// Top menubar (Board, Edit, View, Help), styled after Solenoid's menubar.

import { useEffect, useRef, useState } from '../vendor/preact-hooks.js';
import { ESC, escapeLayer } from '../lib/dom.js';
import { useStore } from '../store.js';
import { html } from '../lib/html.js';

export function MenuBar({ onOpenSettings, onOpenHelp }) {
  const store = useStore();
  const [open, setOpen] = useState(null);
  const barRef = useRef(null);
  const openRef = useRef(null);
  openRef.current = open;

  const menus = [
    {
      label: store.board?.name || 'Board',
      items: [
        { label: 'Start an Agent', run: () => store.startAgent('') },
        { label: 'New Item…', shortcut: 'N', run: () => store.openNewItem(document.getElementById('new-item')) },
        { label: 'Items', checked: () => store.listOpen && !store.selected, run: () => store.toggleList() },
        { sep: true },
        { label: 'Settings…', shortcut: 'Ctrl+,', run: () => onOpenSettings() },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo Layout', shortcut: 'Ctrl+Z', run: () => store.mapApi?.undo?.() },
        { label: 'Redo Layout', shortcut: 'Ctrl+Shift+Z', run: () => store.mapApi?.redo?.() },
        { sep: true },
        { label: 'Find a Block or File', shortcut: '/', run: () => document.getElementById('search')?.focus() },
      ],
    },
    {
      label: 'View',
      items: [
        { label: 'Work', checked: () => store.lens === 'work', run: () => store.setLens('work') },
        { label: 'Heat', checked: () => store.lens === 'heat', run: () => store.setLens('heat') },
        { label: 'Changes', checked: () => store.lens === 'changes', run: () => store.setLens('changes') },
        { sep: true },
        { label: 'Active Blocks Only', checked: () => !!store.activeOnly, run: () => store.setActiveOnly(!store.activeOnly) },
        { label: 'Timeline', checked: () => !store.timelineFolded, run: () => store.setTimelineFolded(!store.timelineFolded) },
        { sep: true },
        { label: 'Fit the Map', run: () => store.mapApi?.fitCamera?.() },
        { label: 'Zoom In', run: () => store.mapApi?.zoomBy?.(1.4) },
        { label: 'Zoom Out', run: () => store.mapApi?.zoomBy?.(1 / 1.4) },
        { label: 'Tidy', shortcut: 'T', run: () => store.mapApi?.tidy?.() },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'QueueBox Help', run: () => onOpenHelp(barRef.current?.querySelector('.menubar-top[data-i="3"]')) },
      ],
    },
  ];

  useEffect(() => {
    const onPointerDown = (e) => {
      if (openRef.current !== null && !barRef.current?.contains(e.target)) setOpen(null);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    const unesc = escapeLayer(
      ESC.menu,
      () => openRef.current !== null,
      () => {
        const i = openRef.current;
        setOpen(null);
        barRef.current?.querySelector(`.menubar-top[data-i="${i}"]`)?.focus();
      },
    );
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      unesc();
    };
  }, []);

  useEffect(() => {
    if (open !== null) {
      barRef.current?.querySelector('.menubar-opt')?.focus();
    }
  }, [open]);

  const onKeyDown = (e) => {
    if (open === null || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    const opts = [...(barRef.current?.querySelectorAll('.menubar-opt') || [])];
    const i = opts.indexOf(document.activeElement);
    opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length]?.focus();
  };

  return (
    html`<nav class="menubar" id="menubar" aria-label="Menus" ref=${barRef} onKeyDown=${onKeyDown}>
      ${menus.map((m, i) => (
        html`<div class="menubar-item" key=${i}>
          <button
            type="button"
            class=${`menubar-top${open === i ? ' open' : ''}`}
            data-i=${i}
            aria-haspopup="menu"
            aria-expanded=${String(open === i)}
            onClick=${() => setOpen(open === i ? null : i)}
            onPointerOver=${() => open !== null && open !== i && setOpen(i)}
          >
            ${m.label}
          </button>
          ${open === i && (
            html`<div class="menubar-drop" role="menu">
              ${m.items.map((it, j) =>
                it.sep ? (
                  html`<div class="menubar-sep" key=${j} />`
                ) : (
                  html`<button
                    type="button"
                    role="menuitem"
                    class="menubar-opt"
                    data-j=${j}
                    key=${j}
                    onClick=${() => {
                      setOpen(null);
                      it.run();
                    }}
                  >
                    <span class="menubar-check">${it.checked?.() ? '✓' : ''}</span>
                    <span class="menubar-label">${it.label}</span>
                    ${it.shortcut && html`<span class="menubar-key">${it.shortcut}</span>`}
                  </button>`
                ),
              )}
            </div>`
          )}
        </div>`
      ))}
    </nav>`
  );
}
