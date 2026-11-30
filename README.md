# Story Kernel: Karinderya Edition

A scenario-driven mini-OS simulator for ITEC 55 (Platform Technologies), Cavite State University.
It simulates a kernel, processes, threads and CPU scheduling, and retells everything as a
**karinderya** (a customer's order = a process, the cook = the CPU, and so on).

- **Live demo:** https://captdavid28.github.io/story-kernel/
- **Source code:** https://github.com/captdavid28/story-kernel
- **Authors:** Mercader, David Shawn (BSIT 2-5) and Sanico, Jerymie (BSIT 2-5)
## Features

| Area | What it does |
|---|---|
| Kernel | System calls (create/terminate process, create/join thread, I/O request, yield), User/Kernel mode indicator, kernel log, simulated boot |
| Processes | PCB (PID, state, priority, arrival, burst, remaining, registers), 5-state life cycle, parent-child processes, CPU and I/O bursts |
| Threads | TCB, multiple threads per process, shared vs. private resources |
| Scheduler | FCFS, SJF, Round Robin (adjustable quantum), Priority; live Gantt chart, ready queue, visible context switches, average waiting/turnaround/response time; Start/Pause/Step/Reset |
| Dual View | One button switches between OS View and Story View |
| "Why?" Explainer | Click any Gantt block for a plain-language reason |
| Time Machine | Slider rewinds to any earlier time unit and replays from there |
| Deadlock Lab (extra) | Two threads and two locks, wait-for graph cycle detection, deadlock banner, victim termination, and a safe mode using lock ordering |
| Benchmark | 4 algorithms x 3 workloads (balanced, CPU-heavy, I/O-heavy) in one click |

## Prerequisites

- A modern web browser (Chrome, Edge or Firefox)
- No frameworks, no build step, no npm packages. Plain HTML, CSS and JavaScript (ES2020).
- Optional: [VS Code](https://code.visualstudio.com/) with the **Live Server** extension
- Optional: internet connection for Google Fonts (the app falls back to system fonts offline)

| Component | Version |
|---|---|
| HTML / CSS / JavaScript | HTML5, CSS3, ES2020 (no transpiler) |
| Tested browser | Google Chrome 158.0.8127.88 |

## How to run

**Option 1: open the file**
Double-click `index.html`.

**Option 2: VS Code Live Server**
1. Open the `story-kernel` folder in VS Code.
2. Right-click `index.html` and choose **Open with Live Server**.

**Option 3: any static server (Python 3)**
```bash
cd story-kernel
python -m http.server 8000
# then open http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a repository on GitHub and upload the whole `story-kernel` folder contents (`index.html` must be at the repository root).
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After about a minute the site is live at `https://<username>.github.io/<repository>/`.

## Project structure

```
story-kernel/
├── index.html          page layout
├── style.css           OS View (blueprint) and Story View (karinderya) themes
└── js/
    ├── models.js       PCB, TCB, 5-state rules (illegal transitions throw)
    ├── schedulers.js   FCFS, SJF, Round Robin, Priority + "Why?" reasons
    ├── engine.js       tick() loop, metrics, Time Machine history
    ├── kernel.js       system calls
    ├── storyMap.js     OS term <-> karinderya term dictionary (Dual View)
    ├── workloads.js    3 benchmark workloads + headless runner
    ├── deadlock.js     Deadlock Lab (wait-for graph)
    └── ui.js           rendering and controls
```

## How it works (short)

- The simulation advances one time unit per `tick()`. A `setInterval` calls it, so the UI never freezes.
- All simulation data is plain objects. The Time Machine stores a snapshot after every tick.
- The UI only reads the simulation state and changes it through `Engine.step()` or the `Kernel` system calls.
- Every scheduling decision stores an OS-language and a story-language reason for the "Why?" explainer.

## AI-use disclosure

See the AI-Use Disclosure section of the project documentation (PDF).
