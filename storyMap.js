/* storyMap.js - Scenario Skin: OS term <-> Karinderya term (Dual View)
 * Each entry is [OS View text, Story View text].
 * The UI never hard-codes labels; it calls T('key') so ONE button switches views.
 */

let viewMode = 'OS'; // 'OS' or 'STORY'

const TERMS = {
  title: ['Story Kernel: Mini-OS Simulator', 'Karinderya ni Aling Nena'],
  viewBtn: ['Switch to Story View', 'Switch to OS View'],
  modeKernel: ['KERNEL MODE', 'KITCHEN / CASHIER (Kernel mode)'],
  modeUser: ['USER MODE', 'CUSTOMER AREA (User mode)'],
  clock: ['Clock (time unit)', 'Minutes passed'],
  lblAlgo: ['Algorithm', 'Serving rule'],
  lblQuantum: ['Quantum', 'Minutes per customer'],
  lblSpeed: ['Speed', 'Speed'],
  lblWorkload: ['Workload', 'Type of day'],
  btnStart: ['Start', 'Start serving'],
  btnPause: ['Pause', 'Pause'],
  btnStep: ['Step', 'Next minute'],
  btnReset: ['Reset', 'New day'],
  cpu: ['CPU', 'Cook / serving counter'],
  idle: ['CPU idle: nothing in the ready queue', 'The cook is free: nobody is waiting to be served'],
  readyQueue: ['Ready Queue', 'Line of waiting customers'],
  emptyQueue: ['(empty)', '(nobody in line)'],
  gantt: ['Gantt Chart (click a block)', 'Serving timeline (click a block)'],
  why: ['"Why?" Explainer', '"Why this customer?"'],
  whyHint: ['Click any block in the Gantt chart to see why the scheduler chose it.', 'Click any block in the timeline to see why that customer was served.'],
  timeMachine: ['Time Machine', 'Rewind the day'],
  pcb: ['Process Table (PCB)', 'Order slips (PCB)'],
  tcb: ['Threads (TCB)', 'Helpers working on the order (TCB)'],
  tcbHint: ['Click a row in the process table to see its threads.', 'Click an order slip to see its helpers.'],
  sharedRes: ['Shared by ALL threads', 'Shared: pots, rice cooker, counter'],
  privateRes: ['Private to each thread', 'Own: plate, ladle, apron'],
  kernelLog: ['Kernel Log', "Manager's logbook"],
  metrics: ['Metrics', 'Service report'],
  syscalls: ['System Calls', 'Ask the staff'],
  benchmark: ['Benchmark: 4 algorithms x 3 workloads', 'Which serving rule is best?'],
  runBench: ['Run benchmark', 'Compare serving rules'],
  sysCreate: ['create_process', 'New order comes in'],
  sysTerminate: ['terminate_process (selected)', 'Cancel selected order'],
  sysThread: ['create_thread (selected)', 'Add a helper (selected order)'],
  sysJoin: ['join_thread (selected)', 'Helper finishes (join)'],
  sysIO: ['io_request (running)', 'Wait for ulam to cook'],
  sysYield: ['yield (running)', 'Let next customer go first'],
  asChild: ['Create as child of selected process', 'Catering sub-order of selected order'],
  // table headers
  pid: ['PID', 'Order #'],
  name: ['Name', 'Order'],
  state: ['State', 'Status'],
  prio: ['Priority', 'Priority'],
  arrival: ['Arrival', 'Came at'],
  bursts: ['Bursts (C=CPU, I=I/O)', 'Steps (C=cook/serve, I=wait for ulam)'],
  remaining: ['Remaining', 'Time left'],
  pc: ['PC register', 'Progress'],
  parent: ['Parent', 'Parent order'],
  tid: ['TID', 'Helper #'],
  sp: ['SP register', 'Station'],
  avgWait: ['Avg waiting', 'Avg time in line'],
  avgTurn: ['Avg turnaround', 'Avg total time'],
  avgResp: ['Avg response', 'Avg time to first serve'],
  ctx: ['Context switches', 'Times the cook switched orders'],
  waiting: ['Waiting', 'In line'],
  turnaround: ['Turnaround', 'Total'],
  response: ['Response', 'First serve'],
  quantumLeft: ['Quantum left', 'Minutes left for this customer'],
};

const STATE_TERMS = {
  NEW: ['NEW', 'Just walked in'],
  READY: ['READY', 'Waiting in line'],
  RUNNING: ['RUNNING', 'Being served'],
  WAITING: ['WAITING', 'Waiting for ulam to cook'],
  TERMINATED: ['TERMINATED', 'Paid & left'],
};

function T(key) {
  const e = TERMS[key];
  return e ? e[viewMode === 'STORY' ? 1 : 0] : key;
}
function ST(state) {
  return STATE_TERMS[state][viewMode === 'STORY' ? 1 : 0];
}
// short label for Gantt blocks / chips
function sname(p) {
  return viewMode === 'STORY' ? p.name.split(' ')[0] : `P${p.pid}`;
}
