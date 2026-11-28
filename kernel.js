/* kernel.js - System call layer
 * "User code" (the UI buttons) can only change the simulation through these
 * syscalls. Each one switches to KERNEL mode, logs itself, and commits the
 * change to the Time Machine history.
 * Every function returns { ok, msg }.
 */

const Kernel = {
  _done(msg) {
    const s = Engine.sim;
    klog(s, msg);
    s.mode = 'KERNEL';
    Engine.commit();
    return { ok: true, msg };
  },
  _fail(msg) {
    return { ok: false, msg };
  },

  createProcess({ name, priority, bursts, parent = null, threads = 2 }) {
    const s = Engine.sim;
    const pid = Math.max(0, ...s.procs.map((p) => p.pid)) + 1;
    const p = createPCB({ pid, name: name || `Order ${pid}`, arrival: s.time, priority, bursts, parent, threads });
    s.procs.push(p);
    if (parent !== null) {
      const par = getProc(s, parent);
      if (par) par.children.push(pid);
    }
    return this._done(`syscall create_process(P${pid} "${p.name}"${parent !== null ? `, child of P${parent}` : ''})`);
  },

  terminateProcess(pid) {
    const s = Engine.sim;
    const p = getProc(s, pid);
    if (!p) return this._fail('Select a process in the table first.');
    if (p.state === STATES.TERMINATED) return this._fail('That process is already terminated.');
    const kill = (proc) => {
      proc.children.forEach((cid) => {
        const c = getProc(s, cid);
        if (c && c.state !== STATES.TERMINATED) kill(c); // children die with the parent
      });
      if (s.running === proc.pid) s.running = null;
      s.readyQueue = s.readyQueue.filter((id) => id !== proc.pid);
      setState(proc, STATES.TERMINATED);
      proc.killed = true;
      proc.finishTime = s.time;
      proc.threads.forEach((t) => (t.state = 'TERMINATED'));
      klog(s, `syscall terminate_process(P${proc.pid}) -> TERMINATED, resources freed`);
    };
    kill(p);
    return this._done(`kernel reclaimed PCB, stack and open files of P${pid}`);
  },

  createThread(pid) {
    const s = Engine.sim;
    const p = getProc(s, pid);
    if (!p || p.state === STATES.TERMINATED) return this._fail('Select a live process first.');
    if (p.threads.length >= 6) return this._fail('Maximum of 6 threads per process.');
    const tid = Math.max(0, ...p.threads.map((t) => t.tid)) + 1;
    p.threads.push(createTCB(tid, pid));
    return this._done(`syscall create_thread(P${pid}, T${tid}): new stack + registers, shares code/heap/files`);
  },

  joinThread(pid) {
    const s = Engine.sim;
    const p = getProc(s, pid);
    if (!p) return this._fail('Select a process first.');
    const t = [...p.threads].reverse().find((x) => x.state !== 'TERMINATED' && x.tid !== 1);
    if (!t) return this._fail('No joinable thread (the main thread T1 cannot be joined).');
    t.state = 'TERMINATED';
    return this._done(`syscall join_thread(P${pid}, T${t.tid}): T${t.tid} finished, stack released`);
  },

  ioRequest() {
    const s = Engine.sim;
    if (s.running === null) return this._fail('No process is running right now.');
    const p = getProc(s, s.running);
    p.voluntaryIO = true; // after I/O, resume the SAME CPU burst
    p.ioLeft = 2;
    p.ioTotal += 2;
    s.running = null;
    setState(p, STATES.WAITING);
    return this._done(`syscall io_request: P${p.pid} blocks for 2 unit(s) -> WAITING`);
  },

  yield() {
    const s = Engine.sim;
    if (s.running === null) return this._fail('No process is running right now.');
    const p = getProc(s, s.running);
    setState(p, STATES.READY);
    s.readyQueue.push(p.pid);
    s.running = null;
    return this._done(`syscall yield: P${p.pid} gives up the CPU -> READY`);
  },
};
