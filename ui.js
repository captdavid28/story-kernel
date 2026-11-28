/* ui.js - Rendering + controls. The UI only READS Engine.sim and calls
 * Engine.step() / Kernel syscalls. It never changes simulation data itself.
 * The simulation loop is setInterval (1 tick per call), so the UI thread
 * is never blocked by a long-running loop.
 */

const $ = (id) => document.getElementById(id);
let timer = null;
let selectedPid = null;
let selectedTime = null;

const color = (pid) => `hsl(${(pid * 53) % 360} 65% 58%)`;
const sim = () => Engine.sim;

/* ---------- controls ---------- */
function currentConfig() {
  return { algo: $('algo').value, quantum: Math.max(1, parseInt($('quantum').value, 10) || 2) };
}

function resetSim() {
  stopTimer();
  Engine.reset(WORKLOADS[$('workload').value].procs, currentConfig());
  selectedPid = null;
  selectedTime = null;
  $('sysMsg').textContent = '';
  render();
}

function startTimer() {
  if (timer) return;
  timer = setInterval(() => {
    if (!Engine.step()) stopTimer();
    render();
  }, parseInt($('speed').value, 10));
  updateButtons();
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
  updateButtons();
}

function updateButtons() {
  $('btnStart').disabled = !!timer;
  $('btnPause').disabled = !timer;
}

/* ---------- rendering ---------- */
function render() {
  applyLabels();
  renderHeader();
  renderCpu();
  renderQueue();
  renderGantt();
  renderSlider();
  renderTable();
  renderThreads();
  renderLog();
  renderMetrics();
  renderWhyHint();
  if (typeof renderDeadlock === 'function' && DL.s) renderDeadlock(); // keep Deadlock Lab in sync with Dual View
}

function applyLabels() {
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = T(el.dataset.t)));
  document.body.classList.toggle('story', viewMode === 'STORY');
}

function renderHeader() {
  const s = sim();
  const badge = $('modeBadge');
  badge.textContent = s.mode === 'KERNEL' ? T('modeKernel') : T('modeUser');
  badge.className = 'badge mode-' + s.mode;
  $('clock').textContent = `${T('clock')}: ${s.time}`;
}

function renderCpu() {
  const s = sim();
  const box = $('cpu');
  if (s.running === null) {
    box.innerHTML = `<div class="idle">${T('idle')}</div>`;
    return;
  }
  const p = getProc(s, s.running);
  const q = s.config.algo === 'RR' ? `<div>${T('quantumLeft')}: <b>${Math.max(0, s.quantumLeft)}</b></div>` : '';
  box.innerHTML = `<div class="proc-card" style="background:${color(p.pid)}">
      <b>${sname(p)}</b> <span>${p.name}</span>
      <div>${T('remaining')}: <b>${p.remaining}</b> &nbsp; ${T('pc')}: <b>${p.registers.pc}</b></div>${q}</div>`;
}

function renderQueue() {
  const s = sim();
  const q = $('queue');
  if (!s.readyQueue.length) {
    q.innerHTML = `<span class="muted">${T('emptyQueue')}</span>`;
    return;
  }
  q.innerHTML = s.readyQueue
    .map((pid) => {
      const p = getProc(s, pid);
      return `<span class="chip" style="background:${color(pid)}">${sname(p)}</span>`;
    })
    .join('<span class="arrow">&rarr;</span>');
}

function renderGantt() {
  const s = sim();
  const g = $('gantt');
  g.innerHTML = '';
  s.gantt.forEach((b, i) => {
    const d = document.createElement('div');
    const prev = s.gantt[i - 1];
    const isSwitch = prev && prev.pid !== null && b.pid !== null && prev.pid !== b.pid;
    d.className = 'block' + (b.pid === null ? ' idle' : '') + (isSwitch ? ' switch' : '') + (b.time === selectedTime ? ' sel' : '');
    if (b.pid !== null) d.style.background = color(b.pid);
    const label = b.pid === null ? 'idle' : sname(getProc(s, b.pid));
    d.innerHTML = `<span>${label}</span><small>${b.time}</small>`;
    d.title = isSwitch ? 'Context switch before this block' : '';
    d.onclick = () => {
      selectedTime = b.time;
      showWhy(b);
      renderGantt();
    };
    g.appendChild(d);
  });
  if (timer) g.scrollLeft = g.scrollWidth;
}

function showWhy(b) {
  const s = sim();
  const box = $('whyBox');
  const story = viewMode === 'STORY';
  if (b.pid === null) {
    box.innerHTML = story
      ? `<b>Time ${b.time}:</b> The cook was free. Nobody was waiting in line (everyone was still waiting for their dish to cook, or had not arrived yet).`
      : `<b>Time ${b.time}:</b> CPU idle. The ready queue was empty (processes were WAITING for I/O or had not arrived).`;
    return;
  }
  const p = getProc(s, b.pid);
  const dec = [...s.decisions].reverse().find((d) => d.pid === b.pid && d.time <= b.time);
  if (!dec) {
    box.textContent = 'No decision recorded.';
    return;
  }
  const text = story ? dec.storyReason : dec.reason;
  const extra =
    dec.time === b.time
      ? ''
      : story
      ? ` (${sname(p)} was chosen at minute ${dec.time} and is still being served.)`
      : ` (Decision made at time ${dec.time}; P${p.pid} is still running its burst/quantum, so no new decision was needed.)`;
  box.innerHTML = `<b>Time ${b.time}, ${sname(p)}:</b> ${text}${extra}`;
}

function renderWhyHint() {
  if (selectedTime === null) $('whyBox').textContent = T('whyHint');
}

function renderSlider() {
  const sl = $('slider');
  sl.max = Engine.history.length - 1;
  sl.value = sim().time;
  $('sliderLbl').textContent = `t = ${sim().time} / ${Engine.history.length - 1}`;
}

function renderTable() {
  const s = sim();
  const head = ['pid', 'name', 'state', 'prio', 'arrival', 'bursts', 'remaining', 'pc', 'parent'];
  let h = '<table><tr>' + head.map((k) => `<th>${T(k)}</th>`).join('') + '</tr>';
  s.procs.forEach((p) => {
    const pattern = p.bursts.map((b, i) => b + (i % 2 ? 'I' : 'C')).join(' ');
    h += `<tr class="${p.pid === selectedPid ? 'sel' : ''}" data-pid="${p.pid}">
      <td><span class="dot" style="background:${color(p.pid)}"></span>P${p.pid}</td><td>${p.name}</td>
      <td><span class="badge st-${p.state}">${ST(p.state)}</span></td>
      <td>${p.priority}</td><td>${p.arrival}</td><td>${pattern}</td>
      <td>${p.remaining}</td><td>${p.registers.pc}</td><td>${p.parent === null ? '-' : 'P' + p.parent}</td></tr>`;
  });
  $('procTable').innerHTML = h + '</table>';
  $('procTable').querySelectorAll('tr[data-pid]').forEach((tr) => {
    tr.onclick = () => {
      selectedPid = parseInt(tr.dataset.pid, 10);
      renderTable();
      renderThreads();
    };
  });
}

// thread state shown in the UI is derived from its process state
function threadState(p, t) {
  if (t.state === 'TERMINATED' || p.state === 'TERMINATED') return 'TERMINATED';
  if (p.state === 'WAITING') return 'WAITING';
  if (p.state === 'RUNNING') {
    const first = p.threads.find((x) => x.state !== 'TERMINATED');
    return first && first.tid === t.tid ? 'RUNNING' : 'READY';
  }
  return p.state === 'NEW' ? 'NEW' : 'READY';
}

function renderThreads() {
  const box = $('threads');
  const p = selectedPid === null ? null : getProc(sim(), selectedPid);
  if (!p) {
    box.innerHTML = `<span class="muted">${T('tcbHint')}</span>`;
    return;
  }
  let h = `<div><b>P${p.pid} ${p.name}</b></div>
    <div class="res shared"><b>${T('sharedRes')}:</b> ${p.sharedRes.join(', ')}</div>
    <table><tr><th>${T('tid')}</th><th>${T('state')}</th><th>${T('pc')}</th><th>${T('sp')}</th><th>${T('privateRes')}</th></tr>`;
  p.threads.forEach((t) => {
    const st = threadState(p, t);
    h += `<tr><td>T${t.tid}</td><td><span class="badge st-${st}">${ST(st)}</span></td>
      <td>${p.state === 'RUNNING' && st === 'RUNNING' ? p.registers.pc : t.registers.pc}</td>
      <td>0x${t.registers.sp.toString(16)}</td><td>${t.privateRes.join(', ')}</td></tr>`;
  });
  box.innerHTML = h + '</table>';
}

function renderLog() {
  const box = $('log');
  box.innerHTML = sim()
    .log.slice(-120)
    .map((e) => `<div class="${/CONTEXT|interrupt/.test(e.msg) ? 'hl' : ''}">[t=${e.time}] ${e.msg}</div>`)
    .join('');
  box.scrollTop = box.scrollHeight;
}

function renderMetrics() {
  const m = computeMetrics(sim());
  let h = `<div class="kpis">
    <div><small>${T('avgWait')}</small><b>${m.avgWaiting.toFixed(2)}</b></div>
    <div><small>${T('avgTurn')}</small><b>${m.avgTurnaround.toFixed(2)}</b></div>
    <div><small>${T('avgResp')}</small><b>${m.avgResponse.toFixed(2)}</b></div>
    <div><small>${T('ctx')}</small><b>${m.ctxSwitches}</b></div></div>`;
  if (m.rows.length) {
    h += `<table><tr><th>${T('pid')}</th><th>${T('waiting')}</th><th>${T('turnaround')}</th><th>${T('response')}</th></tr>`;
    m.rows.forEach((r) => (h += `<tr><td>P${r.pid}</td><td>${r.waiting}</td><td>${r.turnaround}</td><td>${r.response}</td></tr>`));
    h += '</table>';
  }
  $('metrics').innerHTML = h;
}

/* ---------- benchmark ---------- */
function runBenchmark() {
  const q = currentConfig().quantum;
  let h = `<p class="muted">Round Robin quantum = ${q}. Best (lowest) average waiting time per workload is highlighted.</p>
    <table><tr><th>Workload</th><th>Algorithm</th><th>Avg waiting</th><th>Avg turnaround</th><th>Avg response</th><th>Ctx switches</th></tr>`;
  Object.values(WORKLOADS).forEach((w) => {
    const res = ALGOS.map((a) => ({ a, m: runHeadless(w.procs, a, q) }));
    const best = Math.min(...res.map((r) => r.m.avgWaiting));
    res.forEach((r, i) => {
      h += `<tr class="${r.m.avgWaiting === best ? 'best' : ''}">${i === 0 ? `<td rowspan="4">${w.label}</td>` : ''}
        <td>${r.a}</td><td>${r.m.avgWaiting.toFixed(2)}</td><td>${r.m.avgTurnaround.toFixed(2)}</td>
        <td>${r.m.avgResponse.toFixed(2)}</td><td>${r.m.ctxSwitches}</td></tr>`;
    });
  });
  $('bench').innerHTML = h + '</table>';
}

/* ---------- syscall buttons ---------- */
function sysResult(r) {
  $('sysMsg').textContent = r.msg;
  $('sysMsg').className = r.ok ? 'ok' : 'err';
  render();
}

function parseBursts(str) {
  const arr = str.split(',').map((x) => parseInt(x.trim(), 10));
  const valid = arr.length % 2 === 1 && arr.every((n) => n >= 1);
  return valid ? arr : null;
}

/* ---------- init ---------- */
function init() {
  Object.entries(WORKLOADS).forEach(([k, w]) => $('workload').add(new Option(w.label, k)));

  $('btnStart').onclick = startTimer;
  $('btnPause').onclick = stopTimer;
  $('btnStep').onclick = () => {
    stopTimer();
    Engine.step();
    render();
  };
  $('btnReset').onclick = resetSim;
  ['algo', 'quantum', 'workload'].forEach((id) => ($(id).onchange = resetSim));
  $('speed').onchange = () => {
    if (timer) {
      stopTimer();
      startTimer();
    }
  };
  $('btnView').onclick = () => {
    viewMode = viewMode === 'OS' ? 'STORY' : 'OS';
    if (selectedTime !== null) {
      const b = sim().gantt.find((x) => x.time === selectedTime);
      if (b) showWhy(b);
    }
    render();
  };
  $('slider').oninput = () => {
    stopTimer();
    Engine.goTo(parseInt($('slider').value, 10));
    if (selectedTime !== null && selectedTime >= sim().time) selectedTime = null;
    render();
  };

  $('sysCreate').onclick = () => {
    const bursts = parseBursts($('newBursts').value);
    if (!bursts) return sysResult({ ok: false, msg: 'Bursts must alternate CPU,I/O,CPU... (odd count, numbers >= 1). Example: 4,2,3' });
    sysResult(
      Kernel.createProcess({
        name: $('newName').value.trim(),
        priority: parseInt($('newPrio').value, 10) || 1,
        bursts,
        parent: $('asChild').checked && selectedPid !== null ? selectedPid : null,
      })
    );
  };
  $('sysTerminate').onclick = () => sysResult(Kernel.terminateProcess(selectedPid));
  $('sysThread').onclick = () => sysResult(Kernel.createThread(selectedPid));
  $('sysJoin').onclick = () => sysResult(Kernel.joinThread(selectedPid));
  $('sysIO').onclick = () => sysResult(Kernel.ioRequest());
  $('sysYield').onclick = () => sysResult(Kernel.yield());
  $('runBench').onclick = runBenchmark;

  $('workload').value = 'balanced';
  resetSim();
}

document.addEventListener('DOMContentLoaded', init);
