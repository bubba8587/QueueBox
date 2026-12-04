// JSX-like markup without a build step: html`<${Tile} block=${b} />` is h(Tile, { block: b }).
import { h } from '../vendor/preact.js';
import htm from '../vendor/htm.js';

export const html = htm.bind(h);
