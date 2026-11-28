/* workloads.js - 3 pre-defined workloads + headless runner for benchmarking
 * bursts = [CPU, I/O, CPU, I/O, CPU ...]  (lower priority number = more important)
 */

const WORKLOADS = {
  balanced: {
    label: 'Balanced (lunch rush)',
    procs: [
      { pid: 1, name: 'Adobo order', arrival: 0, priority: 2, bursts: [5, 2, 3] },
      { pid: 2, name: 'Sinigang order', arrival: 1, priority: 3, bursts: [3, 3, 2] },
      { pid: 3, name: 'Catering tray', arrival: 2, priority: 4, bursts: [8] },
      { pid: 4, name: 'Senior citizen', arrival: 3, priority: 1, bursts: [2, 1, 1] },
      { pid: 5, name: 'Takeout pack', arrival: 4, priority: 2, bursts: [4, 2, 2] },
      { pid: 6, name: 'Pre-order', arrival: 6, priority: 1, bursts: [3] },
    ],
  },
  cpu: {
    label: 'CPU-heavy (big catering orders)',
    procs: [
      { pid: 1, name: 'Fiesta tray', arrival: 0, priority: 3, bursts: [12] },
      { pid: 2, name: 'Lechon order', arrival: 1, priority: 2, bursts: [8] },
      { pid: 3, name: 'Wedding menu', arrival: 2, priority: 4, bursts: [15, 1, 4] },
      { pid: 4, name: 'Senior citizen', arrival: 3, priority: 1, bursts: [5] },
      { pid: 5, name: 'Office lunch', arrival: 4, priority: 2, bursts: [10] },
      { pid: 6, name: 'Party pack', arrival: 5, priority: 3, bursts: [6, 1, 3] },
    ],
  },
  io: {
    label: 'I/O-heavy (waiting for dishes to cook)',
    procs: [
      { pid: 1, name: 'Kare-kare', arrival: 0, priority: 2, bursts: [2, 6, 2, 5, 2] },
      { pid: 2, name: 'Bulalo', arrival: 1, priority: 3, bursts: [1, 7, 2, 4, 1] },
      { pid: 3, name: 'Sisig', arrival: 2, priority: 1, bursts: [3, 4, 1, 5, 2] },
      { pid: 4, name: 'Dinuguan', arrival: 3, priority: 2, bursts: [2, 7, 1] },
      { pid: 5, name: 'Nilaga', arrival: 4, priority: 4, bursts: [1, 5, 1, 5, 1] },
      { pid: 6, name: 'Menudo', arrival: 5, priority: 3, bursts: [2, 3, 2, 3, 2] },
    ],
  },
};

const ALGOS = ['FCFS', 'SJF', 'RR', 'PRIORITY'];

// Runs a full simulation without touching the UI / Engine (used by benchmark)
function runHeadless(specs, algo, quantum) {
  const sim = createSim(specs, { algo, quantum });
  let guard = 0;
  while (!isDone(sim) && guard++ < 10000) tick(sim);
  return computeMetrics(sim);
}
