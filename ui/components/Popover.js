// Singleton Popover host, NewItemPopover, and Help/ItemView specs.

import { useEffect, useLayoutEffect, useRef, useState } from '../vendor/preact-hooks.js';
import { UNMAPPED, agentName, blockMeta, clock } from '../../core/model.js';
import { ESC, escapeLayer, esc } from '../lib/dom.js';
import { store, useStore } from '../store.js';
import { Icon, SelectWrap } from './Primitives.js';
import { html } from '../lib/html.js';

const drafts = new Map();
const newItemDraft = { kind: 'bug', title: '', detail: '', block: '' };

const KIND_LABELS = { bug: 'Bug', task: 'Task', decision: 'Your call', question: 'Question', note: 'Note', suggestion: 'Suggestion' };

export function itemHtml(st, it) {
  const block = it.block ? blockMeta(st, it.block)?.name || it.block : '';
  const facts = [
    `${KIND_LABELS[it.kind] || it.kind}, ${it.status}`,
    block ? `in ${block}` : 'in no block',
    it.assignee ? `${agentName(st, it.assignee)} has it` : it.queued ? 'in the General Queue' : '',
    it.source === 'import' ? `from the backlog${it.group ? `: ${it.group}` : ''}` : it.by ? `filed by ${agentName(st, it.by)}` : '',
  ].filter(Boolean);
  const history = (it.history || [])
    .slice(-5)
    .reverse()
    .map((x) => `<li><span class="pop-meta">${esc(clock(x.ts))}</span> ${esc(agentName(st, x.by))}: ${esc(x.status)}${x.note ? `, ${esc(x.note)}` : ''}</li>`);
  return [
    `<p class="pop-text pop-title">${esc(it.title)}</p>`,
    `<p class="pop-meta">${facts.map(esc).join(' · ')}</p>`,
    it.detail ? `<p class="pop-text">${esc(it.detail)}</p>` : '',
    it.answer ? `<p class="pop-label">Answer</p><p class="pop-text">${esc(it.answer)}</p>` : '',
    it.ref ? `<p class="pop-meta">${esc(it.ref)}</p>` : '',
    history.length ? `<p class="pop-label">Lately</p><ul class="pop-list">${history.join('')}</ul>` : '',
  ].join('');
}

export const VERSION = '2.0.0';
const REPO = 'https://github.com/bubba8587/QueueBox';
const HELP_PARTS = [
  ['The map', 'Every block of the repository, grouped in districts. A reserved block shows whose it is; its badges count open bugs and tasks, failing tests and conflicts. Right-click a tile or a district for Details, Split or Dissolve; drag a district by its name to place it.'],
  ['Needs you', 'What waits on you: a question to answer, a permission an agent asked for in its terminal, a suggestion to apply, a branch ready to merge. Each row has its own button.'],
  ['Up next', 'The queue. The next free agent takes the top; under each item, who the board would hand it to and why. Start an agent here launches one to take it.'],
  ['Agent windows', 'One per agent: its state, what it is doing this second, Now (what it is on) and Lined up (what it was given). Read opens what it said last, Wake hands an idle agent its work, Message writes to it.'],
  ['Items', 'Every open bug, task and question, across blocks. A block’s details list its own, with a filter and Done.'],
  ['The timeline', 'Who held which block when. Scrub it to replay the board at any moment; Live comes back.'],
];
const HELP_ACTS = [
  'Drag a tile into an agent’s window to give it the block, or into Up next to queue it.',
  'Send an item on from its row: pick where it goes (the General Queue, or one agent) and press Queue.',
  'Escape backs out one step: the menu, the popover, the drawer, the search.',
];
const HELP_KEYS = [
  ['?', 'This help'],
  ['/', 'Find a block or a file path'],
  ['N', 'File a new item'],
  ['T', 'Tidy the map'],
  ['Ctrl+,', 'Settings'],
  ['Shift+F10', 'A tile’s menu, from the keyboard'],
  ['Esc', 'Back out one step'],
];

export function openHelp(anchor) {
  const body = [
    '<p class="pop-text">QueueBox is a live map of who is working where in this repository: agents reserve blocks, you see the whole team at once and direct the work.</p>',
    ...HELP_PARTS.map(([name, text]) => `<p class="pop-text"><b>${esc(name)}.</b> ${esc(text)}</p>`),
    `<p class="pop-meta">What you can do</p>${HELP_ACTS.map((t) => `<p class="pop-text">${esc(t)}</p>`).join('')}`,
    `<p class="pop-meta">Keys</p><p class="pop-text">${HELP_KEYS.map(([k, t]) => `<kbd>${esc(k)}</kbd> ${esc(t)}`).join('<br>')}</p>`,
    `<p class="pop-meta">More</p><p class="pop-text">In the terminal, <code>qb help</code> lists every command and <code>qb doctor</code> checks the setup. The <a href="${REPO}#readme" target="_blank" rel="noopener">README</a> says how it works; questions and bugs go to <a href="${REPO}/issues" target="_blank" rel="noopener">its issues</a>.</p>`,
    `<p class="pop-meta">About</p><p class="pop-text">QueueBox ${esc(VERSION)}, an alpha, under the MIT licence. <a href="${REPO}" target="_blank" rel="noopener">${esc(REPO.replace('https://', ''))}</a>. The font is Allo by Josh Puckett (SIL OFL 1.1).</p>`,
  ].join('');
  store.openPopover({ key: 'help', anchor, title: 'QueueBox help', html: body, actions: [], closeLabel: 'Close' });
}

export function PopoverHost() {
  const s = useStore();
  const spec = s.popover;
  const popRef = useRef(null);
  const fieldRef = useRef(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!spec) return;
    setText(drafts.get(spec.key) ?? spec.value ?? '');
    setBusy(false);
  }, [spec?.key]);

  const place = () => {
    const el = popRef.current;
    if (!el || !spec) return;
    const anchor = spec.trackedKey
      ? document.querySelector(`[data-pop="${CSS.escape(spec.trackedKey)}"]`)
      : spec.anchor;
    if (spec.trackedKey && !anchor) {
      store.closePopover(false);
      return;
    }
    const side = document.getElementById('side');
    const sRect = side?.getBoundingClientRect();
    const w = el.offsetWidth || 340;
    const h = el.offsetHeight || 200;
    let left = 8;
    if (sRect && sRect.width > 0) {
      const onRight = sRect.left > innerWidth / 2;
      left = onRight ? sRect.left - 8 - w : sRect.right + 8;
      if (left < 8 || left + w > innerWidth - 8) {
        left = Math.max(8, Math.min(innerWidth - w - 8, sRect.left));
      }
    }
    const row = anchor?.closest?.('.ib-item, .ib-row') || anchor || side;
    const r = row?.getBoundingClientRect?.();
    const top = Math.max(8, Math.min(innerHeight - h - 8, r ? r.top : 64));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  };

  useLayoutEffect(() => {
    if (!spec) return;
    place();
    if (spec.field) fieldRef.current?.focus();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [spec]);

  useEffect(() => {
    if (!spec) return;
    const onPointerDown = (e) => {
      if (popRef.current?.contains(e.target)) return;
      const anchor = spec.trackedKey
        ? document.querySelector(`[data-pop="${CSS.escape(spec.trackedKey)}"]`)
        : spec.anchor;
      if (anchor?.contains?.(e.target)) return;
      store.closePopover(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    const unesc = escapeLayer(ESC.popover, () => !!store.popover, () => store.closePopover(true));
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      unesc();
    };
  }, [spec]);

  if (!spec) return null;

  const runAction = async (act, overrideText) => {
    if (busy) return;
    setBusy(true);
    try {
      const val = overrideText !== undefined ? overrideText : text;
      const ok = await act.run(val);
      if (ok !== false) {
        drafts.delete(spec.key);
        store.closePopover(true);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    html`<div
      ref=${popRef}
      class="popover"
      role="dialog"
      aria-modal="false"
      aria-label=${spec.title || 'Dialog'}
      style=${{ position: 'fixed', zIndex: 60 }}
    >
      ${spec.title && (
        html`<div class="pop-head">
          <div class="pop-title">${spec.title}</div>
          <button class="icon-btn" type="button" aria-label="Close" onClick=${() => store.closePopover(true)}>
            <${Icon} name="close" />
          </button>
        </div>`
      )}
      <div class="pop-body">
        ${spec.body && html`<p class="pop-text">${spec.body}</p>`}
        ${spec.html && html`<div dangerouslySetInnerHTML=${{ __html: spec.html }} />`}
        ${spec.quick && spec.quick.length > 0 && (
          html`<div class="chips" role="group" aria-label="Quick replies">
            ${spec.quick.map((q) => (
              html`<button
                key=${q}
                type="button"
                class="chip"
                onClick=${() => {
                  setText(q);
                  drafts.set(spec.key, q);
                  if (spec.actions?.[0]) runAction(spec.actions[0], q);
                }}
              >
                ${q}
              </button>`
            ))}
          </div>`
        )}
        ${spec.field && (
          html`<textarea
            ref=${fieldRef}
            class="field"
            rows=${spec.rows || 3}
            placeholder=${spec.placeholder || ''}
            aria-label=${spec.fieldLabel || spec.title || 'Reply'}
            value=${text}
            onInput=${(e) => {
              const v = e.currentTarget.value;
              setText(v);
              drafts.set(spec.key, v);
            }}
            onKeyDown=${(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && spec.actions?.[0]) {
                e.preventDefault();
                runAction(spec.actions[0]);
              }
            }}
          />`
        )}
      </div>
      <div class="pop-foot">
        ${(spec.actions || []).map((a, idx) => (
          html`<button
            key=${idx}
            type="button"
            class=${`btn sm${a.cls ? ` ${a.cls}` : ''}`}
            disabled=${busy}
            onClick=${() => runAction(a)}
          >
            ${a.label}
          </button>`
        ))}
        <button class="btn sm" type="button" onClick=${() => store.closePopover(true)}>
          ${spec.closeLabel || (spec.actions?.length ? 'Cancel' : 'Close')}
        </button>
      </div>
    </div>`
  );
}

function guessBlock(board, title) {
  if (!board || !title) return '';
  const words = title.toLowerCase().split(/[^a-z0-9_-]+/).filter((w) => w.length >= 3);
  if (!words.length) return '';
  let best = null;
  let bestScore = 0;
  let tied = false;
  for (const b of board.blocks || []) {
    if (b.id.startsWith('_')) continue;
    const hay = `${b.id} ${b.name} ${(b.keywords || []).join(' ')}`.toLowerCase();
    let score = 0;
    for (const w of words) if (hay.includes(w)) score++;
    if (score > bestScore) {
      bestScore = score;
      best = b.id;
      tied = false;
    } else if (score > 0 && score === bestScore) {
      tied = true;
    }
  }
  return bestScore > 0 && !tied ? best : '';
}

export function NewItemPopover() {
  const s = useStore();
  const anchor = s.newItemAnchor;
  const formRef = useRef(null);
  const titleRef = useRef(null);

  const [kind, setKind] = useState(newItemDraft.kind);
  const [title, setTitle] = useState(newItemDraft.title);
  const [detail, setDetail] = useState(newItemDraft.detail);
  const [block, setBlock] = useState(newItemDraft.block);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (!anchor) return;
    const initialBlock =
      s.selected && s.selected !== UNMAPPED && !s.selected.startsWith('_')
        ? s.selected
        : newItemDraft.block || s.board?.blocks?.find((b) => !b.id.startsWith('_'))?.id || '';
    setKind(newItemDraft.kind);
    setTitle(newItemDraft.title);
    setDetail(newItemDraft.detail);
    setBlock(initialBlock);
    setPicked(!!s.selected && !s.selected.startsWith('_'));
  }, [anchor]);

  useLayoutEffect(() => {
    if (!anchor || !formRef.current) return;
    const el = formRef.current;
    const r = anchor.getBoundingClientRect();
    const w = el.offsetWidth || 340;
    const left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(r.bottom + 6)}px`;
    titleRef.current?.focus();
  }, [anchor]);

  useEffect(() => {
    if (!anchor) return;
    const onPointerDown = (e) => {
      if (formRef.current?.contains(e.target) || anchor.contains?.(e.target)) return;
      store.closeNewItem(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    const unesc = escapeLayer(ESC.popover, () => !!store.newItemAnchor, () => store.closeNewItem(true));
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      unesc();
    };
  }, [anchor]);

  if (!anchor || !s.board) return null;

  const blocks = (s.board.blocks || []).filter((b) => !b.id.startsWith('_'));

  const submit = async (e) => {
    e?.preventDefault();
    const t = title.trim();
    if (!t) return;
    const ok = await store.act.addItem({
      kind,
      title: t,
      ...(detail.trim() ? { detail: detail.trim() } : {}),
      ...(block ? { block } : {}),
    });
    if (ok) {
      newItemDraft.title = '';
      newItemDraft.detail = '';
      setTitle('');
      setDetail('');
      store.closeNewItem(true);
    }
  };

  return (
    html`<form
      ref=${formRef}
      class="popover new-item"
      role="dialog"
      aria-modal="false"
      aria-label="New Item"
      style=${{ position: 'fixed', zIndex: 60 }}
      onSubmit=${submit}
    >
      <div class="pop-head">
        <div class="pop-title">New item</div>
        <button class="icon-btn" type="button" aria-label="Close" onClick=${() => store.closeNewItem(true)}>
          <${Icon} name="close" />
        </button>
      </div>
      <div class="pop-body">
        <div class="ni-row">
          <${SelectWrap}
            aria-label="Kind"
            value=${kind}
            onChange=${(e) => {
              const v = e.currentTarget.value;
              setKind(v);
              newItemDraft.kind = v;
            }}
          >
            <option value="bug">Bug</option>
            <option value="task">Task</option>
          <//>
          <${SelectWrap}
            aria-label="Block"
            value=${block}
            onChange=${(e) => {
              const v = e.currentTarget.value;
              setBlock(v);
              newItemDraft.block = v;
              setPicked(true);
            }}
          >
            <option value="">No block yet</option>
            ${blocks.map((b) => (
              html`<option key=${b.id} value=${b.id}>
                ${b.name}
              </option>`
            ))}
          <//>
        </div>
        <input
          ref=${titleRef}
          class="field"
          type="text"
          placeholder="What needs fixing or doing?"
          aria-label="Title"
          value=${title}
          onInput=${(e) => {
            const v = e.currentTarget.value;
            setTitle(v);
            newItemDraft.title = v;
            if (!picked) {
              const g = guessBlock(s.board, v);
              if (g) {
                setBlock(g);
                newItemDraft.block = g;
              }
            }
          }}
        />
        <textarea
          class="field"
          rows=${3}
          placeholder="Details (optional)"
          aria-label="Details"
          value=${detail}
          onInput=${(e) => {
            const v = e.currentTarget.value;
            setDetail(v);
            newItemDraft.detail = v;
          }}
          onKeyDown=${(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              submit();
            }
          }}
        />
      </div>
      <div class="pop-foot">
        <button class="btn sm confirm" type="submit" disabled=${!title.trim()}>
          Add
        </button>
        <button class="btn sm" type="button" onClick=${() => store.closeNewItem(true)}>
          Cancel
        </button>
      </div>
    </form>`
  );
}
