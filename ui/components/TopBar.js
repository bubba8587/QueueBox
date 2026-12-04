// Top bar: brand, connection pill, lens switcher, Active/Items/New Item tools, search box, and Solenoid appTools.

import { useEffect, useRef } from '../vendor/preact-hooks.js';
import { agentName, clock } from '../../core/model.js';
import { appTools, toolButton, ICONS } from '../theme/index.js';
import { ESC, escapeLayer, icon, toast } from '../lib/dom.js';
import { useStore } from '../store.js';
import { Icon } from './Primitives.js';
import { html } from '../lib/html.js';

const CONN_LABELS = { snapshot: 'Snapshot', offline: 'Reconnecting', connecting: 'Connecting' };

export function TopBar({ onOpenSettings, onOpenHelp }) {
  const store = useStore();
  const headerRef = useRef(null);
  const toolsMountRef = useRef(null);
  const searchRef = useRef(null);

  // Mount Solenoid's vendored appTools widget once.
  useEffect(() => {
    const mount = toolsMountRef.current;
    if (!mount) return;
    const tools = appTools({
      buttons: [
        toolButton({
          title: 'Help',
          icon: icon('question'),
          onClick: (e) => onOpenHelp(e?.currentTarget || document.querySelector('button[aria-label="Help"]')),
        }),
        toolButton({
          title: 'Settings (Ctrl+,)',
          icon: ICONS.settings,
          onClick: () => onOpenSettings(),
        }),
      ],
    });
    mount.replaceWith(tools.el);
    return () => {
      tools.el.remove();
    };
  }, []);

  // Keep --top-h synced for sticky/positioned overlays.
  useEffect(() => {
    const updateTopH = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty('--top-h', `${Math.round(headerRef.current.getBoundingClientRect().bottom)}px`);
      }
    };
    updateTopH();
    window.addEventListener('resize', updateTopH);
    return () => window.removeEventListener('resize', updateTopH);
  }, []);

  // Register search blur on Escape.
  useEffect(() => {
    return escapeLayer(
      ESC.search,
      () => document.activeElement === searchRef.current,
      () => searchRef.current?.blur(),
    );
  }, []);

  const mode = store.replayTs ? 'replay' : store.connState || store.mode;
  const connText = mode === 'replay' ? `Replay ${clock(store.replayTs)}` : CONN_LABELS[mode] || mode;

  const onSearchKeyDown = (e) => {
    if (e.key === 'Enter' && store.search) {
      const [only] = store.search.matches;
      if (store.search.path) {
        if (only) {
          const b = store.live.blocks[only];
          toast(`${store.searchText.trim()} is in ${store.nameOf(only)}${b.holder ? `, reserved by ${agentName(store.live, b.holder)}` : ', free'}.`);
          store.select(only);
        } else {
          toast('No block covers that path yet; it shows under Unmapped files.');
        }
      } else if (store.search.matches.size === 1) {
        store.select(only);
      }
    }
  };

  return (
    html`<header class="topbar" ref=${headerRef}>
      <div class="brand">
        <span class="wordmark">
          <span class="mark" aria-hidden="true">
            <i>[</i>Q<i>]</i>
          </span>
          QueueBox
        </span>
        <span class="board-name" id="board-name">
          ${store.bootError ? 'not connected' : store.board?.name || ''}
        </span>
      </div>
      <span class=${`conn ${mode}`} id="conn" hidden=${mode === 'live'}>
        <i />
        <span>${connText}</span>
      </span>
      <div class="spacer" />
      <div class="seg" id="lens" role="group" aria-label="Map lens">
        ${[
          ['work', 'Work'],
          ['heat', 'Heat'],
          ['changes', 'Changes'],
        ].map(([id, label]) => (
          html`<button
            type="button"
            key=${id}
            data-lens=${id}
            aria-pressed=${String(store.lens === id)}
            onClick=${() => store.setLens(id)}
          >
            ${label}
          </button>`
        ))}
      </div>
      <button
        class="tool"
        id="active-only"
        type="button"
        aria-pressed=${String(!!store.activeOnly)}
        title="Hide blocks with nothing going on"
        onClick=${() => store.setActiveOnly(!store.activeOnly)}
      >
        <span class="box" />
        Active
      </button>
      <button
        class="tool"
        id="items-btn"
        type="button"
        aria-pressed=${String(store.listOpen && !store.selected)}
        title="Every open item on the board"
        onClick=${() => store.toggleList()}
      >
        Items
      </button>
      <button
        class="tool"
        id="new-item"
        type="button"
        aria-haspopup="dialog"
        aria-expanded=${String(!!store.newItemAnchor)}
        title="File a bug or task (N)"
        onClick=${(e) => store.openNewItem(e.currentTarget)}
      >
        New Item
      </button>
      <label class="search">
        <span id="search-ic">
          <${Icon} name="search" />
        </span>
        <input
          ref=${searchRef}
          id="search"
          type="search"
          placeholder="Search"
          aria-label="Find a block or a file path"
          autocomplete="off"
          spellcheck=${false}
          value=${store.searchText}
          onInput=${(e) => store.setSearch(e.currentTarget.value)}
          onKeyDown=${onSearchKeyDown}
        />
        <kbd>/</kbd>
      </label>
      <div id="app-tools" ref=${toolsMountRef} />
    </header>`
  );
}
