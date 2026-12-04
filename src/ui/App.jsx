// Root QueueBox Preact Application: wires global shortcuts, Settings dialog, DnD, and layout regions.

import { useEffect, useRef } from 'preact/hooks';
import { openSettings, switchRow, appThemeStore } from '../../ui/theme/index.js';
import { ESC, escapeLayer } from './lib/dom.js';
import { enableDnd } from './lib/dnd.js';
import { canNotify, notifyOn, setNotify, store, useStore } from './store.js';
import { Alerts } from './components/Alerts.jsx';
import { Inspector } from './components/Inspector.jsx';
import { MapCanvas } from './components/MapCanvas.jsx';
import { MenuBar } from './components/MenuBar.jsx';
import { NewItemPopover, PopoverHost, openHelp } from './components/Popover.jsx';
import { SideColumn } from './components/SideColumn.jsx';
import { Tethers } from './components/Tethers.jsx';
import { Timeline } from './components/Timeline.jsx';
import { TopBar } from './components/TopBar.jsx';

export function App() {
  const s = useStore();
  const tileMenuRef = useRef(null);

  const settingsRows = () => [
    ...(canNotify
      ? [
          switchRow({
            label: 'Desktop notifications',
            help: 'Get a desktop notification when an agent asks you something or needs your permission, or edits a block another agent has reserved. Only while this tab isn’t in front.',
            get: notifyOn,
            set: setNotify,
          }),
        ]
      : []),
    switchRow({
      label: 'Wake idle agents',
      help: 'When an agent is sitting idle and something is waiting for it (your reply, work you gave it, or the next queued task), QueueBox gets it going. Once per idle spell it also asks the agent to look over the board and suggest who should take what. Works for agents started with qb run. When off, idle agents wait until you prompt them. Applies to everyone using this board.',
      get: () => store.board?.nudgeIdle !== false,
      set: (on) =>
        store.boardOp(
          { op: 'settings', nudgeIdle: on },
          on ? 'The board will wake idle agents when work waits for them.' : 'Idle agents stay stopped until their next prompt.',
        ),
    }),
    switchRow({
      label: 'Auto-apply suggestions',
      help: "When an agent suggests who should take what, the board applies it right away, as your Apply would, except for work someone is already doing and items another suggestion moved first; those stay a suggestion for you. Each one shows in Needs you with Undo for 10 minutes. Applies to everyone using this board.",
      get: () => store.board?.autoApply === true,
      set: (on) =>
        store.boardOp(
          { op: 'settings', autoApply: on },
          on ? "The board applies agents' suggestions as they land." : 'Suggestions wait for you again.',
        ),
    }),
    switchRow({
      label: 'Wait for context',
      help: 'Normally the next queued task goes straight to whichever agent is free. When this is on, a task can wait up to 10 minutes for a busy agent who has done far more work in that part of the code than anyone free. Applies to everyone using this board.',
      get: () => (store.board?.waitForContext || 0) > 0,
      set: (on) =>
        store.boardOp(
          { op: 'settings', waitForContext: on ? 10 : 0 },
          on ? 'Queued work waits up to 10 minutes for the agent who knows it.' : 'Queued work goes to a free agent at once.',
        ),
    }),
    switchRow({
      label: 'Active blocks only',
      help: 'Hide the quiet blocks. The map keeps only blocks that are reserved, queued, recently edited, failing a test, or changed on a branch.',
      get: () => !!store.activeOnly,
      set: (on) => store.setActiveOnly(on),
    }),
  ];

  const showSettings = () => {
    openSettings({ sections: [{ title: 'Board', rows: settingsRows() }] });
  };

  // Sync body classes/attributes for lens and replay state
  useEffect(() => {
    document.body.dataset.lens = s.lens;
    document.body.classList.toggle('replaying', !!s.replayTs);
  }, [s.lens, s.replayTs]);

  // Global DnD, Solenoid theme subscription, IME Enter guard, Settings Escape, and hotkeys
  useEffect(() => {
    store.dnd = enableDnd(store);
    const unsubTheme = appThemeStore.subscribe(() => store.render());
    const unescSettings = escapeLayer(
      ESC.menu + 10,
      () => !!document.querySelector('.solenoid-settings'),
      () => document.querySelector('.solenoid-settings__close')?.click(),
    );

    const onImeEnter = (e) => {
      if ((e.isComposing || e.keyCode === 229) && e.key === 'Enter') e.stopImmediatePropagation();
    };
    const onGlobalKey = (e) => {
      if (e.key === ',' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && !document.querySelector('.solenoid-settings')) {
        e.preventDefault();
        showSettings();
        return;
      }
      const typing = e.target.closest?.('input,textarea,select');
      if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        openHelp(document.querySelector('button[aria-label="Help"]'));
        return;
      }
      if (e.key === '/' && !typing) {
        e.preventDefault();
        document.getElementById('search')?.focus();
      } else if ((e.key === 't' || e.key === 'T') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        store.mapApi?.tidy?.();
      } else if ((e.key === 'n' || e.key === 'N') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && store.mode === 'live') {
        e.preventDefault();
        store.openNewItem(document.getElementById('new-item'));
      }
    };

    document.addEventListener('keydown', onImeEnter, true);
    document.addEventListener('keydown', onGlobalKey);
    return () => {
      store.dnd?.destroy?.();
      store.dnd = null;
      unsubTheme?.();
      unescSettings();
      document.removeEventListener('keydown', onImeEnter, true);
      document.removeEventListener('keydown', onGlobalKey);
    };
  }, []);

  return (
    <>
      <div class="app" id="app">
        <MenuBar onOpenSettings={showSettings} onOpenHelp={openHelp} />
        <TopBar onOpenSettings={showSettings} onOpenHelp={openHelp} />
        <Alerts />
        <MapCanvas onRegisterTileMenu={(fn) => (tileMenuRef.current = fn)} />
        <SideColumn onTileMenu={(...args) => tileMenuRef.current?.(...args)} />
        <Inspector />
        <Timeline />
      </div>
      <Tethers />
      <PopoverHost />
      <NewItemPopover />
    </>
  );
}
