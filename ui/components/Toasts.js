// Toast notifications mounted inside #map-wrap on desktop or fixed on phone.

import { useEffect, useRef, useState } from '../vendor/preact-hooks.js';
import { bindToasts } from '../lib/dom.js';
import { Icon } from './Primitives.js';
import { html } from '../lib/html.js';

const TOAST_MS = 6500;

export function Toasts({ inMap = true }) {
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());

  const dismiss = (id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, out: true } : t)));
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  };

  const arm = (id) => {
    clearTimeout(timers.current.get(id));
    timers.current.set(
      id,
      setTimeout(() => dismiss(id), TOAST_MS),
    );
  };

  useEffect(() => {
    bindToasts((item) => {
      setItems((prev) => [...prev, { ...item, out: false }]);
      arm(item.id);
      return () => dismiss(item.id);
    });
    return () => {
      bindToasts(null);
      for (const t of timers.current.values()) clearTimeout(t);
      timers.current.clear();
    };
  }, []);

  if (!items.length) return null;

  return (
    html`<div class=${`toasts${inMap ? ' in-map' : ''}`} role="status" aria-live="polite">
      ${items.map((t) => (
        html`<div
          key=${t.id}
          class=${`toast ${t.kind}${t.out ? ' out' : ''}`}
          onPointerEnter=${() => clearTimeout(timers.current.get(t.id))}
          onPointerLeave=${() => arm(t.id)}
          onClick=${() => dismiss(t.id)}
        >
          <span class="toast-text">${t.text}</span>
          ${t.action && (
            html`<button
              class="btn sm toast-act"
              type="button"
              onClick=${(e) => {
                e.stopPropagation();
                t.action.run();
                dismiss(t.id);
              }}
            >
              ${t.action.label}
            </button>`
          )}
          <button
            class="toast-close"
            type="button"
            aria-label="Dismiss"
            title="Dismiss"
            onClick=${(e) => {
              e.stopPropagation();
              dismiss(t.id);
            }}
          >
            <${Icon} name="close" />
          </button>
        </div>`
      ))}
    </div>`
  );
}
