// Entry point for QueueBox's page: Preact with htm templates, plain ES modules served as written (no build step).

import { render } from './vendor/preact.js';
import { initTheme } from './theme/index.js';
import { startTimers } from './lib/dom.js';
import { startFavicon } from './lib/favicon.js';
import { bootStore, store } from './store.js';
import { App } from './components/App.js';
import { html } from './lib/html.js';

initTheme({
  slotRoles: [
    { slot: 'gold', label: 'Needs you' },
    { slot: 'vermilion', label: 'Conflicts, failures' },
    { slot: 'green', label: 'Working, passing' },
    { slot: 'amber', label: 'Heat' },
    { slot: 'sky', label: 'First agent' },
    { slot: 'violet', label: 'Second agent' },
    { slot: 'pink', label: 'Third agent' },
    { slot: 'blue', label: 'Fourth agent' },
    { slot: 'purple', label: 'Fifth agent' },
    { slot: 'gray', label: 'You' },
  ],
  isMobile: () => matchMedia('(max-width: 860px)').matches,
});

// Mount Preact cleanly into a single root container (replacing the static skeleton in ui/index.html).
const existingApp = document.getElementById('app');
const existingScrim = document.getElementById('scrim');
const existingTethers = document.getElementById('tethers');
existingScrim?.remove();
existingTethers?.remove();

const mount = document.createElement('div');
mount.id = 'root';
mount.style.display = 'contents';
if (existingApp) existingApp.replaceWith(mount);
else document.body.append(mount);

render(html`<${App} />`, mount);

startFavicon();
startTimers(() => (store.viewNow && store.replayTs ? store.replayTs : Date.now()));
bootStore();

// Exposed for Playwright smoke checks and user scripts.
window.queuebox = store;
