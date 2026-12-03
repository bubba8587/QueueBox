// Path patterns for blocks. Runs in Node and the browser.
//
// A block owns paths through glob patterns: `**` crosses folders, `*` and `?` stay inside one,
// `{a,b}` lists alternatives (expanded before matching, so each one keeps its own specificity),
// a trailing `/` means the whole folder, and a pattern with no `/` matches a file name anywhere.
// Matching ignores case. When several blocks claim a path, the most specific pattern wins: an
// exact path beats any wildcard, and a longer literal part beats a shorter one.

export const MAX_BRACE_EXPANSIONS = 256;
export const MAX_BRACE_DEPTH = 5;
export const MAX_BRACE_GROUPS = 64;

export function expandBraces(pattern) {
  let depth = 0;
  let groups = 0;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '{') {
      if (++groups > MAX_BRACE_GROUPS) {
        throw new Error(`Glob brace groups exceed maximum (${MAX_BRACE_GROUPS}).`);
      }
      if (++depth > MAX_BRACE_DEPTH) {
        throw new Error(`Glob brace nesting exceeds maximum depth (${MAX_BRACE_DEPTH}).`);
      }
    } else if (pattern[i] === '}') {
      if (depth > 0) depth--;
    }
  }
  const results = [];
  function expand(pat) {
    const open = pat.indexOf('{');
    if (open < 0) {
      results.push(pat);
      if (results.length > MAX_BRACE_EXPANSIONS) {
        throw new Error(`Glob brace expansion exceeds maximum (${MAX_BRACE_EXPANSIONS} patterns).`);
      }
      return;
    }
    let d = 0;
    for (let i = open; i < pat.length; i++) {
      if (pat[i] === '{') d++;
      else if (pat[i] === '}' && --d === 0) {
        const head = pat.slice(0, open);
        const tail = pat.slice(i + 1);
        const parts = splitTop(pat.slice(open + 1, i));
        for (const p of parts) expand(head + p + tail);
        return;
      }
    }
    results.push(pat);
    if (results.length > MAX_BRACE_EXPANSIONS) {
      throw new Error(`Glob brace expansion exceeds maximum (${MAX_BRACE_EXPANSIONS} patterns).`);
    }
  }
  expand(pattern);
  return results;
}

function splitTop(body) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of body) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

const SPECIAL = /[.+^$()|[\]\\]/g;

// Non-backtracking DP matcher for globs with multiple wildcards, preventing ReDoS in O(P * S) time.
function matchGlobDP(tokens, input) {
  const s = String(input).toLowerCase();
  const n = s.length;
  let dp = new Uint8Array(n + 1);
  dp[0] = 1;
  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];
    const next = new Uint8Array(n + 1);
    if (tok === '**/') {
      let seen = false;
      for (let j = 0; j <= n; j++) {
        if (dp[j]) {
          seen = true;
          next[j] = 1;
        }
        if (seen && j > 0 && s.charCodeAt(j - 1) === 47) next[j] = 1;
      }
    } else if (tok === '**') {
      let seen = false;
      for (let j = 0; j <= n; j++) {
        if (dp[j]) seen = true;
        if (seen) next[j] = 1;
      }
    } else if (tok === '*') {
      let active = false;
      for (let j = 0; j <= n; j++) {
        if (j > 0 && s.charCodeAt(j - 1) === 47) active = false;
        if (dp[j]) active = true;
        if (active) next[j] = 1;
      }
    } else if (tok === '?') {
      for (let j = 0; j < n; j++) {
        if (dp[j] && s.charCodeAt(j) !== 47) next[j + 1] = 1;
      }
    } else {
      const code = tok.charCodeAt(0);
      for (let j = 0; j < n; j++) {
        if (dp[j] && s.charCodeAt(j) === code) next[j + 1] = 1;
      }
    }
    dp = next;
  }
  return dp[n] === 1;
}

export function globToRegExp(glob) {
  let g = glob.trim().replace(/^\.\//, '');
  if (g.endsWith('/')) g += '**';
  // Collapse consecutive wildcards and repeated **/ segments to avoid redundant backtracking.
  g = g.replace(/\*{3,}/g, '**').replace(/(?:\*\*\/)+/g, '**/').replace(/\*\*\/\*\*/g, '**');
  const anywhere = !g.includes('/');
  const tokens = anywhere ? ['**/'] : [];
  let wildcards = anywhere ? 1 : 0;
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const ch = g[i];
    if (ch === '*') {
      wildcards++;
      if (g[i + 1] === '*') {
        const slashAfter = g[i + 2] === '/';
        re += slashAfter ? '(?:.*/)?' : '.*';
        tokens.push(slashAfter ? '**/' : '**');
        i += slashAfter ? 2 : 1;
      } else {
        re += '[^/]*';
        tokens.push('*');
      }
    } else if (ch === '?') {
      re += '[^/]';
      tokens.push('?');
    } else {
      re += ch.replace(SPECIAL, '\\$&');
      tokens.push(ch.toLowerCase());
    }
  }
  const regex = new RegExp(`^${anywhere ? '(?:.*/)?' : ''}${re}$`, 'i');
  // Use polynomial-time DP matching when multiple wildcards could otherwise backtrack exponentially.
  if (wildcards >= 2) {
    regex.test = (str) => matchGlobDP(tokens, str);
  }
  return regex;
}

export function specificity(glob) {
  const g = glob.trim();
  const wild = (g.match(/\*|\?/g) || []).length;
  const literal = g.replace(/\*|\?/g, '').length;
  // An exact path beats any wildcard. A bare name (no /) matches anywhere, so it ranks as a wildcard does, below
  // a folder that holds the file: `README.md` claims the top-level one, not ui/theme/README.md under `ui/theme/`.
  if (wild === 0 && !g.endsWith('/') && g.includes('/')) return 10000 + literal;
  const doubleStars = (g.match(/\*\*/g) || []).length;
  return literal * 4 - wild * 3 - doubleStars * 6 + (g.includes('/') ? 0 : -40);
}

// One compiled entry per expanded pattern, most specific first.
export function compileIndex(blocks) {
  const entries = [];
  for (const block of blocks) {
    for (const raw of block.paths || []) {
      // A pattern past the brace limits claims nothing, so its files show as Unmapped: a board.json edited by hand
      // still loads, and a change made through the board is refused with the reason (board-ops).
      let expanded;
      try {
        expanded = expandBraces(raw);
      } catch {
        continue;
      }
      for (const pattern of expanded) {
        entries.push({ block: block.id, pattern, re: globToRegExp(pattern), spec: specificity(pattern) });
      }
    }
  }
  entries.sort((a, b) => b.spec - a.spec);
  // A fold asks for the same few paths over and over; each answer is kept on the index it came from.
  Object.defineProperty(entries, 'memo', { value: new Map() });
  return entries;
}

// The compiled index for a board's blocks, compiled once per blocks list (and again if its ids or paths
// change), so folds and replays of one board share it and its memo.
const compiled = new WeakMap();
export function indexFor(blocks) {
  const sig = blocks.map((b) => `${b.id}\u0000${(b.paths || []).join('\u0000')}`).join('\u0001');
  const hit = compiled.get(blocks);
  if (hit && hit.sig === sig) return hit.index;
  const index = compileIndex(blocks);
  compiled.set(blocks, { sig, index });
  return index;
}

export function normalizePath(p) {
  return String(p).replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/{2,}/g, '/');
}

export function blockForPath(index, path) {
  const p = normalizePath(path);
  const memo = index.memo;
  const known = memo?.get(p);
  if (known !== undefined) return known;
  let block = null;
  for (const e of index) {
    if (e.re.test(p)) {
      block = e.block;
      break;
    }
  }
  if (memo) {
    if (memo.size >= 100_000) memo.clear();
    memo.set(p, block);
  }
  return block;
}

export function matchDetail(index, path) {
  const p = normalizePath(path);
  for (const e of index) if (e.re.test(p)) return { block: e.block, pattern: e.pattern };
  return null;
}
