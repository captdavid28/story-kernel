/* engine.js - Simulation engine: tick(), metrics, Time Machine history
 * One call to tick() advances the clock by exactly 1 time unit.
 * Order of events in each tick:
 *   a) arrivals -> READY      b) I/O progress -> READY
 *   c) quantum expiry (RR)    d) dispatch (scheduler decision)
 *   e) run 1 unit on CPU      f) clock++
 */

function createSim(specs, config) {
  const sim = {
    time: 0,
    config: { algo: 'FCFS', quantum: 2, ...config },
    procs: specs.map(createPCB),
    readyQueue: [],
    running: null,
    lastPid: null,
    quantumLeft: 0,
    mode: 'USER', // 'USER' or 'KERNEL'
    ctxSwitches: 0,
    gantt: [], // [{time, pid}] pid null = idle
    decisions: [], // [{time, pid, reason}] for the "Why?" explainer
    log: [], // kernel log [{time, msg}]
  };
  // link parent/child
  sim.procs.forEach((p) => {
    if (p.parent !== null) {
      const par = getProc(sim, p.parent);
      if (par) par.children.push(p.pid);
    }
  });
  klog(sim, 'KERNEL BOOT: process table, ready queue and clock initialized.');
  return sim;
}

function klog(sim, msg) {
  sim.log.push({ time: sim.time, msg });
}

function isDone(sim) {
  return sim.procs.every((p) => p.state === STATES.TERMINATED);
}

function tick(sim) {
  if (isDone(sim)) return sim;
  const t = sim.time;
  let kernelActivity = false;

  // a) arrivals: system call create_process
  for (const p of sim.procs) {
    if (p.state === STATES.NEW && p.arrival <= t) {
      setState(p, STATES.READY);
      sim.readyQueue.push(p.pid);
      klog(sim, `syscall create_process(P${p.pid} "${p.name}") -> READY`);
      kernelActivity = true;
    }
  }

  // b) I/O progress for processes that were waiting last unit
  for (const p of sim.procs) {
    if (p.state === STATES.WAITING) {
      p.ioLeft--;
      if (p.ioLeft <= 0) {
        if (p.voluntaryIO) {
          p.voluntaryIO = false; // io_request syscall: resume the SAME CPU burst
        } else {
          p.burstIndex++;
          p.burstLeft = p.bursts[p.burstIndex];
        }
        setState(p, STATES.READY);
        sim.readyQueue.push(p.pid);
        klog(sim, `I/O interrupt: P${p.pid} I/O finished -> READY`);
        kernelActivity = true;
      }
    }
  }

  // c) Round Robin quantum expiry (timer interrupt)
  if (sim.running !== null && sim.config.algo === 'RR' && sim.quantumLeft <= 0) {
    const cur = getProc(sim, sim.running);
    setState(cur, STATES.READY);
    sim.readyQueue.push(cur.pid);
    sim.running = null;
    klog(sim, `timer interrupt: P${cur.pid} quantum expired -> READY (back of queue)`);
    kernelActivity = true;
  }

  // d) dispatch
  if (sim.running === null && sim.readyQueue.length > 0) {
    const { pid, reason, storyReason } = pickNext(sim);
    sim.readyQueue = sim.readyQueue.filter((id) => id !== pid);
    const p = getProc(sim, pid);
    setState(p, STATES.RUNNING);
    sim.running = pid;
    sim.quantumLeft = sim.config.quantum;
    if (p.startTime === null) p.startTime = t;
    if (sim.lastPid !== null && sim.lastPid !== pid) {
      sim.ctxSwitches++;
      klog(sim, `CONTEXT SWITCH: P${sim.lastPid} -> P${pid} (save/restore registers)`);
    }
    sim.decisions.push({ time: t, pid, reason, storyReason });
    klog(sim, `scheduler dispatched P${pid}`);
    kernelActivity = true;
  }

  // e) run one unit
  if (sim.running !== null) {
    const p = getProc(sim, sim.running);
    p.remaining--;
    p.burstLeft--;
    p.registers.pc++;
    p.registers.acc += 1;
    sim.quantumLeft--;
    sim.lastPid = p.pid;
    sim.gantt.push({ time: t, pid: p.pid });
    if (p.burstLeft === 0) {
      sim.running = null;
      if (p.burstIndex + 1 < p.bursts.length) {
        p.burstIndex++;
        p.ioLeft = p.bursts[p.burstIndex];
        setState(p, STATES.WAITING);
        klog(sim, `syscall io_request: P${p.pid} -> WAITING for ${p.ioLeft} unit(s)`);
      } else {
        setState(p, STATES.TERMINATED);
        p.finishTime = t + 1;
        klog(sim, `syscall terminate: P${p.pid} -> TERMINATED`);
      }
      kernelActivity = true;
    }
  } else {
    sim.gantt.push({ time: t, pid: null }); // CPU idle
  }

  sim.mode = kernelActivity ? 'KERNEL' : 'USER';
  sim.time++; // f) clock
  return sim;
}

/* Metrics: turnaround = finish - arrival; waiting = turnaround - cpu - io;
 * response = first CPU time - arrival */
function computeMetrics(sim) {
  const rows = sim.procs
    .filter((p) => p.state === STATES.TERMINATED && !p.killed)
    .map((p) => {
      const turnaround = p.finishTime - p.arrival;
      return {
        pid: p.pid,
        name: p.name,
        turnaround,
        waiting: turnaround - p.burst - p.ioTotal,
        response: p.startTime - p.arrival,
      };
    });
  const avg = (key) => (rows.length ? rows.reduce((a, r) => a + r[key], 0) / rows.length : 0);
  return {
    rows,
    avgWaiting: avg('waiting'),
    avgTurnaround: avg('turnaround'),
    avgResponse: avg('response'),
    ctxSwitches: sim.ctxSwitches,
  };
}

/* ---------- Time Machine ----------
 * history[t] = full snapshot of the simulation at time t.
 * Rewinding loads history[t]; stepping forward again overwrites the "future".
 */
const Engine = {
  sim: null,
  history: [],

  reset(specs, config) {
    this.sim = createSim(specs, config);
    this.history = [clone(this.sim)];
  },
  step() {
    if (isDone(this.sim)) return false;
    this.history.length = this.sim.time + 1; // drop the "future" after a rewind
    tick(this.sim);
    this.history.push(clone(this.sim));
    return true;
  },
  goTo(t) {
    if (t < 0 || t >= this.history.length) return;
    this.sim = clone(this.history[t]); // history kept so the slider can go forward again
  },
  commit() {
    // called after a syscall changed the current state
    this.history.length = this.sim.time + 1;
    this.history[this.sim.time] = clone(this.sim);
  },
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/* ---------- Console test helpers ---------- */
const SAMPLE_PROCS = [
  { pid: 1, name: 'Adobo order', arrival: 0, priority: 2, bursts: [5, 2, 3] },
  { pid: 2, name: 'Sinigang order', arrival: 1, priority: 1, bursts: [3] },
  { pid: 3, name: 'Catering tray', arrival: 2, priority: 3, bursts: [6, 1, 2] },
  { pid: 4, name: 'Senior citizen', arrival: 3, priority: 1, bursts: [2] },
];

function runToEnd(algo, quantum = 2, specs = SAMPLE_PROCS) {
  Engine.reset(specs, { algo, quantum });
  let guard = 0;
  while (Engine.step() && guard++ < 10000);
  return computeMetrics(Engine.sim);
}
