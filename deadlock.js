/* deadlock.js - "Deadlock Lab" (our extra feature)
 * Two threads (A, B) and two locks (L1, L2).
 *   Unsafe mode: A takes L1 then L2, B takes L2 then L1  -> can DEADLOCK
 *   Safe mode:   both take L1 then L2 (lock ordering)    -> never deadlocks
 * Detection = build a WAIT-FOR GRAPH (thread -> owner of the lock it waits for)
 * and look for a cycle. A cycle means no thread can ever proceed.
 */

Object.assign(TERMS, {
  dlTitle: ['Deadlock Lab (extra feature)', 'Deadlock Lab: two cooks, one ladle, one pot'],
  dlStep: ['Step', 'Next move'],
  dlAuto: ['Auto-run', 'Auto-run'],
  dlReset: ['Reset', 'Reset'],
  dlResolve: ['Break deadlock (terminate victim)', 'Send Cook B home (break deadlock)'],
  dlSafe: ['Safe mode (lock ordering)', 'Safe mode (everyone takes the ladle first)'],
});

const DL = { safe: false, s: null, auto: null };

const dlThreadName = (t) => (viewMode === 'STORY' ? `Cook ${t}` : `Thread ${t}`);
const dlLockName = (l) => (viewMode === 'STORY' ? (l === 'L1' ? 'the ladle' : 'the pot') : l === 'L1' ? 'Lock 1' : 'Lock 2');

function dlNew(safe) {
  const mk = (script) => ({ pc: 0, script, held: [], waiting: null, done: false, killed: false });
  return {
    turn: 'A',
    locks: { L1: null, L2: null }, // value = owner thread id or null
    threads: { A: mk(['L1', 'L2']), B: mk(safe ? ['L1', 'L2'] : ['L2', 'L1']) },
    log: [{ msg: 'Both threads ready. Press Step or Auto-run.' }],
    cycle: null,
  };
}

function dlCanMove(s, id) {
  const t = s.threads[id];
  if (t.done || t.killed) return false;
  if (t.waiting) return s.locks[t.waiting] === null; // blocked until the lock is free
  return true;
}

// one move of thread `id`: acquire a lock, block, or finish & release everything
function dlMove(s, id) {
  const t = s.threads[id];
  const say = (m) => s.log.push({ msg: m });
  if (t.waiting) {
    const l = t.waiting;
    s.locks[l] = id;
    t.held.push(l);
    t.waiting = null;
    t.pc++;
    say(`${id} finally acquires ${l}`);
  } else if (t.pc < t.script.length) {
    const l = t.script[t.pc];
    if (s.locks[l] === null) {
      s.locks[l] = id;
      t.held.push(l);
      t.pc++;
      say(`${id} acquires ${l}`);
    } else {
      t.waiting = l;
      say(`${id} wants ${l} but ${s.locks[l]} holds it -> ${id} BLOCKED`);
    }
  } else {
    t.held.forEach((l) => (s.locks[l] = null));
    say(`${id} finished work and releases ${t.held.join(', ')}`);
    t.held = [];
    t.done = true;
  }
}

// WAIT-FOR GRAPH: edge  thread -> owner of the lock it is waiting for
function dlEdges(s) {
  const edges = [];
  for (const id of ['A', 'B']) {
    const t = s.threads[id];
    if (t.waiting && s.locks[t.waiting] && s.locks[t.waiting] !== id) edges.push({ from: id, to: s.locks[t.waiting], lock: t.waiting });
  }
  return edges;
}

// cycle detection by following edges from each node
function dlFindCycle(s) {
  const edges = dlEdges(s);
  const next = {};
  edges.forEach((e) => (next[e.from] = e.to));
  for (const start of ['A', 'B']) {
    const seen = [];
    let cur = start;
    while (cur && next[cur]) {
      if (seen.includes(cur)) return seen.slice(seen.indexOf(cur));
      seen.push(cur);
      cur = next[cur];
    }
    if (cur && seen.includes(cur)) return seen.slice(seen.indexOf(cur));
  }
  return null;
}

function dlStep() {
  const s = DL.s;
  if (s.cycle) return false;
  const order = s.turn === 'A' ? ['A', 'B'] : ['B', 'A'];
  const who = order.find((id) => dlCanMove(s, id));
  if (!who) return false; // everything finished
  dlMove(s, who);
  s.turn = who === 'A' ? 'B' : 'A';
  s.cycle = dlFindCycle(s);
  if (s.cycle) s.log.push({ msg: `DEADLOCK DETECTED: cycle ${s.cycle.concat(s.cycle[0]).join(' -> ')} in the wait-for graph` });
  return true;
}

function dlResolve() {
  const s = DL.s;
  if (!s.cycle) return;
  const victim = 'B';
  const v = s.threads[victim];
  v.held.forEach((l) => (s.locks[l] = null));
  s.log.push({ msg: `Kernel terminates victim ${victim}, releases ${v.held.join(', ') || 'nothing'} -> cycle broken` });
  v.held = [];
  v.waiting = null;
  v.killed = true;
  s.cycle = dlFindCycle(s);
}

/* ---------- rendering ---------- */
function renderDeadlock() {
  const s = DL.s;
  const edges = dlEdges(s);
  const inCycle = (id) => s.cycle && s.cycle.includes(id);

  let banner;
  if (s.cycle) {
    const why = edges
      .map((e) => `${dlThreadName(e.from)} waits for ${dlLockName(e.lock)} held by ${dlThreadName(e.to)}`)
      .join('; ');
    banner = `<div class="dl-alert">DEADLOCK DETECTED. ${why}. Nobody can move!</div>`;
  } else if (Object.values(s.threads).every((t) => t.done || t.killed)) {
    banner = `<div class="dl-ok">All work finished. No deadlock occurred.</div>`;
  } else {
    banner = `<div class="dl-ok">No cycle in the wait-for graph: still safe.</div>`;
  }

  const card = (id) => {
    const t = s.threads[id];
    const state = t.killed ? 'TERMINATED' : t.done ? 'DONE' : t.waiting ? 'BLOCKED' : 'RUNNING';
    return `<div class="dl-card ${inCycle(id) ? 'cyc' : ''}"><b>${dlThreadName(id)}</b> <span class="badge">${state}</span>
      <div>Plan: ${t.script.map((l) => dlLockName(l)).join(' then ')}</div>
      <div>Holds: ${t.held.length ? t.held.map(dlLockName).join(', ') : '-'}</div>
      <div>Waiting for: ${t.waiting ? dlLockName(t.waiting) : '-'}</div></div>`;
  };

  // wait-for graph (SVG)
  const arrow = (from, to, y, red) =>
    `<path d="M ${from === 'A' ? 95 : 205} ${y} Q 150 ${y + (y < 60 ? -28 : 28)} ${to === 'A' ? 95 : 205} ${y}" fill="none"
      stroke="${red ? '#dc2626' : '#94a3b8'}" stroke-width="3" marker-end="url(#ah${red ? 'r' : 'g'})"/>`;
  let svg = `<svg viewBox="0 0 300 120" width="300" height="120">
    <defs><marker id="ahr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#dc2626"/></marker>
    <marker id="ahg" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#94a3b8"/></marker></defs>
    <circle cx="70" cy="60" r="25" fill="${inCycle('A') ? '#fecaca' : '#e2e8f0'}" stroke="#334155"/><text x="70" y="65" text-anchor="middle" fill="#000" font-weight="700">A</text>
    <circle cx="230" cy="60" r="25" fill="${inCycle('B') ? '#fecaca' : '#e2e8f0'}" stroke="#334155"/><text x="230" y="65" text-anchor="middle" fill="#000" font-weight="700">B</text>`;
  edges.forEach((e) => {
    const red = !!s.cycle;
    svg += e.from === 'A' ? arrow('A', 'B', 50, red).replace('Q 150 22', 'Q 150 20') : arrow('B', 'A', 70, red);
  });
  svg += '</svg>';

  const lockRow = ['L1', 'L2']
    .map((l) => `<span class="chip lockchip">${dlLockName(l)}: ${s.locks[l] ? 'held by ' + dlThreadName(s.locks[l]) : 'free'}</span>`)
    .join(' ');

  $('dlBody').innerHTML = `${banner}
    <div class="dl-row">${card('A')}${card('B')}<div><div class="muted">Wait-for graph (arrow = "waits for")</div>${svg}</div></div>
    <div>${lockRow}</div>
    <div class="dl-log">${s.log.map((e) => `<div>${e.msg}</div>`).join('')}</div>`;
  const lg = document.querySelector('.dl-log');
  if (lg) lg.scrollTop = lg.scrollHeight;
  $('dlResolve').disabled = !s.cycle;
}

function dlStopAuto() {
  clearInterval(DL.auto);
  DL.auto = null;
}

function dlReset() {
  dlStopAuto();
  DL.safe = $('dlSafe').checked;
  DL.s = dlNew(DL.safe);
  renderDeadlock();
}

function dlInit() {
  $('dlStep').onclick = () => {
    dlStopAuto();
    dlStep();
    renderDeadlock();
  };
  $('dlAuto').onclick = () => {
    if (DL.auto) return dlStopAuto();
    DL.auto = setInterval(() => {
      if (!dlStep()) dlStopAuto();
      renderDeadlock();
    }, 800);
  };
  $('dlReset').onclick = dlReset;
  $('dlSafe').onchange = dlReset;
  $('dlResolve').onclick = () => {
    dlResolve();
    renderDeadlock();
  };
  dlReset();
}

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', dlInit);
