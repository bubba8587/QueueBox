// Dragging tiles and item rows between the map, the agent windows, and Up next.
// Uses pointer events: mouse drags immediately after 5px, touch drags after a 340ms long-press.

import { HUMAN, UNMAPPED } from '../../../core/model.js';

export function enableDnd(store) {
  let press = null;
  let ghost = null;
  let over = null;

  const dist = (e) => Math.hypot(e.clientX - press.x, e.clientY - press.y);

  const onPointerDown = (e) => {
    const tile = e.target.closest('.tile, [data-drag-item]');
    if (!tile || e.button !== 0 || e.target.closest('input,button,select,textarea')) return;
    press = {
      id: tile.dataset.block,
      item: tile.dataset.dragItem || '',
      x: e.clientX,
      y: e.clientY,
      el: tile,
      touch: e.pointerType !== 'mouse',
      armed: e.pointerType === 'mouse',
      dragging: false,
    };
    if (press.touch) {
      press.timer = setTimeout(() => {
        if (!press) return;
        press.armed = true;
        begin(e);
        try {
          navigator.vibrate?.(8);
        } catch {
          // No vibration here.
        }
      }, 340);
    }
  };

  const onPointerMove = (e) => {
    if (!press) return;
    if (!press.dragging) {
      if (press.touch && !press.armed && dist(e) > 9) return cancel();
      if (!press.touch && dist(e) > 5) begin(e);
      return;
    }
    move(e);
  };

  const onTouchMove = (e) => {
    if (press?.dragging) e.preventDefault();
  };

  const onPointerUp = (e) => {
    if (!press) return;
    if (press.dragging) drop(e);
    else if (dist(e) < 8 && !press.item && press.id) store.select(press.id);
    cancel();
  };

  const onPointerCancel = () => {
    if (press) cancel();
  };

  function begin(e) {
    if (store.replayTs) {
      store.toast('You’re looking at the past. Go back to Live to move blocks.');
      return cancel();
    }
    if (press.item) {
      const it = store.view?.items?.[press.item];
      if (!it || ['done', 'wontfix'].includes(it.status)) return cancel();
      return lift(e);
    }
    const st = store.view?.blocks?.[press.id];
    if (!st || (press.id.startsWith('_') && !(press.id === UNMAPPED && st.queued))) return cancel();
    if (st.frozen) {
      store.toast('That block is frozen. Unfreeze it in its details, then try again.');
      return cancel();
    }
    lift(e);
  }

  function lift(e) {
    press.dragging = true;
    document.getSelection()?.removeAllRanges();
    ghost = press.el.cloneNode(true);
    ghost.classList.add('ghost');
    if (press.item) {
      const r = press.el.getBoundingClientRect();
      press.grab = { x: press.x - r.left, y: press.y - r.top };
      ghost.style.width = `${r.width}px`;
      ghost.style.height = `${r.height}px`;
    }
    ghost.classList.remove('selected', 'dim', 'match');
    ghost.removeAttribute('tabindex');
    document.body.append(ghost);
    press.el.classList.add('dragging');
    document.body.classList.add('dragging-tile');
    move(e);
  }

  function move(e) {
    ghost.style.left = `${e.clientX - (press.grab?.x || 0)}px`;
    ghost.style.top = `${e.clientY - (press.grab?.y || 0)}px`;
    const target = targetAt(e.clientX, e.clientY);
    if (target?.el !== over?.el || target?.before !== over?.before) {
      over?.el.classList.remove('drop-ok');
      over?.slot?.classList.remove('drop-before');
      over = target;
      over?.el.classList.add('drop-ok');
      over?.slot?.classList.add('drop-before');
    }
  }

  function targetAt(x, y) {
    ghost.hidden = true;
    const hit = document.elementFromPoint(x, y);
    ghost.hidden = false;
    const el = hit?.closest('[data-drop]');
    if (!el) return null;
    if (el.dataset.drop === 'map' && press.el.closest('.map')) {
      const district = hit?.closest('.district[data-district]');
      if (district && !district.dataset.district.startsWith('_')) {
        const slot = hit.closest('.slot[data-slot]');
        const before = slot && slot.dataset.slot !== press.id ? slot.dataset.slot : null;
        return { kind: 'map', el: district, district: district.dataset.district, before, slot: before ? slot : null, onSelf: slot?.dataset.slot === press.id };
      }
    }
    if (el.dataset.drop === `agent:${HUMAN}`) return null;
    return { kind: el.dataset.drop, el: el.closest('.win') || el };
  }

  function drop(e) {
    const target = targetAt(e.clientX, e.clientY);
    if (press.item) return dropItem(target);
    const id = press.id;
    const b = store.view?.blocks?.[id];
    if (!target || !b) return;
    if (target.kind === 'map') {
      if (id === UNMAPPED) store.act.unqueue(id);
      else if (b.holder) store.act.release(id);
      else if (b.queued) store.act.unqueue(id);
      else if (target.district && !target.onSelf) moveBlock(id, target.district, target.before);
    } else if (target.kind === 'queue') {
      if (!b.queued || b.holder) store.act.queue(id);
    } else if (target.kind.startsWith('agent:')) {
      const agent = target.kind.slice(6);
      if (agent !== HUMAN && b.holder !== agent) store.act.assign(id, agent);
    }
  }

  function dropItem(target) {
    const it = store.live?.items?.[press.item];
    if (!target || !it) return;
    if (target.kind.startsWith('agent:')) store.sendItem(it, target.kind.slice(6), target.el);
    else if (target.kind === 'queue' && !it.queued) {
      (it.assignee ? store.act.updateItem(it.id, { assignee: null, status: 'open' }) : Promise.resolve(true)).then((ok) => {
        if (ok !== false) store.act.queueItem(it);
      });
    }
  }

  function moveBlock(id, district, before) {
    const blocks = store.board.blocks;
    const self = blocks.find((x) => x.id === id);
    if (!self) return;
    if (self.district === district) {
      const mine = blocks.filter((x) => x.district === district).map((x) => x.id);
      const after = mine[mine.indexOf(id) + 1] || null;
      if (before === after) return;
    }
    const name = store.board.districts.find((d) => d.id === district)?.name || district;
    store.boardOp({ op: 'move', block: id, district, ...(before ? { before } : {}) }, self.district === district ? '' : `Moved ${self.name} to ${name}.`);
  }

  function cancel() {
    if (press?.timer) clearTimeout(press.timer);
    press?.el.classList.remove('dragging');
    ghost?.remove();
    ghost = null;
    over?.el.classList.remove('drop-ok');
    over?.slot?.classList.remove('drop-before');
    over = null;
    document.body.classList.remove('dragging-tile');
    press = null;
  }

  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('pointermove', onPointerMove);
  document.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('pointerup', onPointerUp);
  document.addEventListener('pointercancel', onPointerCancel);

  return {
    get active() { return !!press?.dragging; },
    destroy() {
      cancel();
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerCancel);
    },
  };
}
