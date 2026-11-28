/* schedulers.js - FCFS, SJF, Round Robin, Priority
 * pickNext(sim) looks at the ready queue and returns { pid, reason, storyReason }.
 * reason = OS-language explanation, storyReason = Karinderya explanation
 * (both power the "Why?" explainer). Only Round Robin is preemptive.
 */

function getProc(sim, pid) {
  return sim.procs.find((p) => p.pid === pid);
}

function pickNext(sim) {
  const q = sim.readyQueue.map((pid) => getProc(sim, pid));
  const algo = sim.config.algo;
  let c, reason, storyReason;

  if (algo === 'FCFS') {
    c = q[0];
    reason = `FCFS: P${c.pid} has been in the ready queue the longest (it is first in line).`;
    storyReason = `${c.name} is served first because they have been waiting in line the longest.`;
  } else if (algo === 'SJF') {
    c = q.reduce((best, p) => (p.burstLeft < best.burstLeft ? p : best), q[0]);
    reason = `SJF: P${c.pid} has the shortest next CPU burst (${c.burstLeft}) among ${q.length} ready process(es).`;
    storyReason = `${c.name} needs only ${c.burstLeft} minute(s) of cooking/serving, the quickest order, so serving it first shortens everyone's wait.`;
  } else if (algo === 'PRIORITY') {
    c = q.reduce((best, p) => (p.priority < best.priority ? p : best), q[0]);
    reason = `Priority: P${c.pid} has the highest priority (value ${c.priority}; lower number = more important).`;
    storyReason = `${c.name} goes first: priority ${c.priority} (senior citizens, PWD and pre-orders come before regular customers).`;
  } else if (algo === 'RR') {
    c = q[0];
    reason = `Round Robin: P${c.pid} is next in the circular queue and gets a time slice of ${sim.config.quantum}.`;
    storyReason = `It is ${c.name}'s turn in the rotation. Each order gets ${sim.config.quantum} minute(s) at the counter, then the next customer takes a turn.`;
  } else {
    throw new Error('Unknown algorithm: ' + algo);
  }
  return { pid: c.pid, reason, storyReason };
}
