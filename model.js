/* models.js - Data model: PCB, TCB, 5-state life cycle
 * Everything is a PLAIN object (no class instances) so the whole simulation
 * can be cloned cheaply for the Time Machine feature.
 */

const STATES = {
  NEW: 'NEW',
  READY: 'READY',
  RUNNING: 'RUNNING',
  WAITING: 'WAITING',
  TERMINATED: 'TERMINATED',
};

// Legal transitions of the 5-state model. Anything else throws an error,
// which protects the simulation from state corruption.
const LEGAL = {
  NEW: ['READY', 'TERMINATED'],
  READY: ['RUNNING', 'TERMINATED'],
  RUNNING: ['READY', 'WAITING', 'TERMINATED'],
  WAITING: ['READY', 'TERMINATED'],
  TERMINATED: [],
};

function setState(proc, newState) {
  if (!LEGAL[proc.state].includes(newState)) {
    throw new Error(`Illegal transition P${proc.pid}: ${proc.state} -> ${newState}`);
  }
  proc.state = newState;
}

// Thread Control Block: each thread has PRIVATE stack + registers
function createTCB(tid, pid) {
  return {
    tid,
    pid,
    state: 'READY',
    registers: { pc: 0, sp: 0x1000 + tid * 0x100 },
    privateRes: ['stack', 'registers', 'thread-local storage'],
  };
}

/* Process Control Block
 * spec = { pid, name, arrival, priority, bursts: [cpu, io, cpu, io, cpu...],
 *          parent, threads }
 * bursts alternate CPU (even index) and I/O (odd index), always start and end with CPU.
 */
function createPCB(spec) {
  const bursts = [...spec.bursts];
  const cpuTotal = bursts.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0);
  const ioTotal = bursts.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0);
  const proc = {
    pid: spec.pid,
    name: spec.name || `P${spec.pid}`,
    state: STATES.NEW,
    priority: spec.priority ?? 1, // lower number = higher priority
    arrival: spec.arrival ?? 0,
    bursts,
    burstIndex: 0,
    burstLeft: bursts[0], // time left in the current CPU burst
    ioLeft: 0, // time left in the current I/O burst
    burst: cpuTotal, // total CPU time
    remaining: cpuTotal, // total CPU time still needed
    ioTotal,
    parent: spec.parent ?? null,
    children: [],
    registers: { pc: 0, acc: 0, sp: 0 },
    sharedRes: ['code', 'heap', 'open files'], // shared by ALL its threads
    threads: [],
    startTime: null, // first time on CPU (for response time)
    finishTime: null,
  };
  const n = spec.threads ?? 2;
  for (let t = 1; t <= n; t++) proc.threads.push(createTCB(t, spec.pid));
  return proc;
}
