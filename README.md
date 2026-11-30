# 🍲 Story Kernel: Karinderya Edition

> **A karinderya-themed mini-OS simulator: kernel, processes, threads and CPU scheduling, told as a story**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-brightgreen)](https://captdavid28.github.io/story-kernel/)

**Course:** ITEC 55 · Platform Technologies · Story Kernel Project

🔗 **Live demo:** [https://captdavid28.github.io/story-kernel/](https://captdavid28.github.io/story-kernel/)
💻 **Source code:** [https://github.com/captdavid28/story-kernel](https://github.com/captdavid28/story-kernel)

---

## 📑 Table of Contents

1. [About the Project](#-about-the-project)
2. [Story ↔ OS Mapping](#-story--os-mapping)
3. [Features](#-features)
4. [Tech Stack & Versions](#-tech-stack--versions)
5. [Prerequisites](#-prerequisites)
6. [Installation & Setup](#-installation--setup)
7. [Deployment](#-deployment)
8. [Configuration](#-configuration)
9. [Project Structure](#-project-structure)
10. [Usage Guide](#-usage-guide)
11. [Algorithms](#-algorithms)
12. [Benchmark](#-benchmark)
13. [Testing](#-testing)
14. [Known Limitations & Roadmap](#-known-limitations--roadmap)
15. [Team](#-team)
16. [Acknowledgments, AI Use & License](#-acknowledgments-ai-use--license)

---

## 📖 About the Project

Story Kernel is a scenario-driven mini-OS simulator that runs in the browser. It demonstrates the **kernel**, **processes**, **threads** and **CPU scheduling** by telling the story of a karinderya: customers' orders (processes) wait in line (ready queue), get served by the cook (CPU), sometimes wait for a dish to finish cooking (I/O), and finally pay and leave (terminated). One button switches the whole dashboard between **Story View** and **OS View**, and both views are driven by the same simulation.

**Learning goals**

- See how a scheduler decides which ready process runs next, and why.
- Compare FCFS, SJF, Priority and Round Robin on the same workloads.
- Understand Process Control Blocks (PCB), Thread Control Blocks (TCB) and context switches.
- Watch a process move through the five-state life cycle, including CPU and I/O bursts.
- Understand how a deadlock forms (a cycle in the wait-for graph) and how it can be prevented.

---

## 🔁 Story ↔ OS Mapping

| Karinderya (Story View) | Operating System (OS View) |
| --- | --- |
| Customer's order | Process |
| A task within one order (scoop rice, ladle ulam, pour drink) | Thread |
| Cook / serving counter | CPU |
| Line of waiting customers | Ready queue |
| Waiting for the ulam to cook | I/O request / WAITING state |
| Staff who decides who is served next | Scheduler |
| Owner / manager (handles money and stock) | Kernel |
| Customer area / kitchen and cashier | User mode / Kernel mode |
| Customer asks staff for something (order, cancel, pay) | System call |
| Time needed to prepare the order | Burst time |
| Senior citizen, PWD, pre-order first | Priority |
| Minutes of work on one customer before the next | Time quantum |
| Cook pauses one order and notes the progress | Context switch |
| Order slips | Process Control Blocks (PCB) |
| Helper records | Thread Control Blocks (TCB) |
| Manager's logbook | Kernel log |
| Shared pots, rice cooker, counter | Shared thread resources (code, heap, files) |
| Each helper's own plate and ladle | Private thread resources (stack, registers) |
| Catering order with smaller sub-orders | Parent / child process |
| Two cooks each holding what the other needs | Deadlock |
| Just walked in → Waiting in line → Being served → Waiting for ulam → Paid & left | NEW → READY → RUNNING → WAITING → TERMINATED |

---

## ✨ Features

**Kernel**
- System calls: `create_process`, `terminate_process`, `create_thread`, `join_thread`, `io_request`, `yield`
- User / Kernel mode indicator and a live kernel log
- Simulated boot: process table, ready queue and clock initialized, `KERNEL BOOT` logged

**Processes and threads**
- PCB with PID, state, priority, arrival, bursts, remaining time and registers
- Five-state life cycle where illegal transitions throw an error
- Parent-child processes (terminating a parent also terminates its children)
- Multiple threads per process with a TCB table showing shared vs. private resources

**Scheduler**
- FCFS, SJF, Round Robin (adjustable quantum) and Priority
- Live Gantt chart, ready queue and visible context switches (red notches)
- Average waiting, turnaround and response time, plus context-switch count
- Start / Pause / Step / Reset controls and three speeds

**Standout features**
- 🎭 **Dual View:** one button switches between OS View and Story View
- ❓ **"Why?" Explainer:** click any Gantt block for a plain-language reason (in both languages)
- ⏪ **Time Machine:** slider rewinds to any earlier time unit and replays from there
- 🔒 **Deadlock Lab (our own idea):** two threads and two locks, wait-for graph cycle detection, red deadlock banner, victim termination, and a safe mode using lock ordering
- 📊 **Benchmark:** 4 algorithms × 3 workloads (balanced, CPU-heavy, I/O-heavy) in one click, best result highlighted

---

## 🧰 Tech Stack & Versions

| Layer | Technology |
| --- | --- |
| Markup | HTML5 |
| Styling | CSS3 (custom properties, Grid, Flexbox) |
| Logic | Vanilla JavaScript (ES2020) |
| Fonts | Google Fonts (IBM Plex Mono / Sans, Baloo 2, Nunito), optional |
| Frameworks / libraries | **None** |
| Build tools / package manager | **None** |

**Minimum browser versions** (the code uses the `??` operator):

| Browser | Minimum version |
| --- | --- |
| Chrome / Edge | 80 |
| Firefox | 72 |
| Safari | 13.1 |

**Tested on:** Google Chrome 158.0.8127.88

---

## 📋 Prerequisites

- A modern web browser
- *Optional:* [Git](https://git-scm.com/) to clone the repository
- *Optional:* one of these to serve files locally: VS Code with the **Live Server** extension, or Python 3
- *Optional:* an internet connection for Google Fonts (the app falls back to system fonts offline)

> ✅ **No `npm install` is needed.** The project has no dependencies and no build step.

---

## 🔧 Installation & Setup

**1. Clone the repository**

```bash
git clone https://github.com/captdavid28/story-kernel.git
cd story-kernel
```

**2. Run it (choose one)**

**Option A: Open directly**

Double-click `index.html`.

**Option B: VS Code Live Server** *(recommended while editing)*

1. Install the *Live Server* extension.
2. Right-click `index.html` → **Open with Live Server**.

**Option C: Python local server**

```bash
python -m http.server 8000
# or, on some systems:
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

---

## 🚀 Deployment

**GitHub Pages**

1. Push the project to GitHub with `index.html` at the repository root.
2. Go to **Settings → Pages**.
3. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save, then visit [https://captdavid28.github.io/story-kernel/](https://captdavid28.github.io/story-kernel/)

**Other static hosts:** none used. The site is fully static, so Netlify or Vercel would also work.

---

## 🧩 Configuration

| Parameter | Where | Default |
| --- | --- | --- |
| Round Robin time quantum | Quantum box in the toolbar (`index.html`) | 2 |
| Simulation tick speed | Speed dropdown (`index.html`) | Normal, 500 ms |
| Workloads (processes, bursts, priorities) | `js/workloads.js` | Balanced, CPU-heavy, I/O-heavy |
| Blocking time of the `io_request` syscall | `js/kernel.js` | 2 time units |
| Maximum threads per process | `js/kernel.js` | 6 |
| Deadlock Lab auto-run speed | `js/deadlock.js` | 800 ms |
| OS ↔ Story wording | `js/storyMap.js` | n/a |

---

## 📁 Project Structure

```
story-kernel/
├── index.html          # Dashboard layout
├── style.css           # OS View (blueprint) and Story View (karinderya) themes
├── README.md
└── js/
    ├── models.js       # PCB, TCB, 5-state rules (illegal transitions throw)
    ├── schedulers.js   # FCFS, SJF, Round Robin, Priority + "Why?" reasons
    ├── engine.js       # tick() loop, metrics, Time Machine history
    ├── kernel.js       # System calls
    ├── storyMap.js     # OS term <-> karinderya term dictionary (Dual View)
    ├── workloads.js    # 3 benchmark workloads + headless runner
    ├── deadlock.js     # Deadlock Lab (wait-for graph)
    └── ui.js           # Rendering and controls
```

---

## 📘 Usage Guide

**Switch views:** press **Switch to Story View / OS View** in the header.

**Run a simulation:**

1. Pick a workload, an algorithm, and (for Round Robin) a quantum. Changing any of them resets the run.
2. Press **Start** to auto-run, or **Step** to advance one time unit. **Pause** stops it and **Reset** starts over.
3. Watch the CPU box, ready queue, Gantt chart, process table, metrics and kernel log update.

**"Why?" Explainer:** click any block in the Gantt chart to read why the scheduler chose that process.

**Time Machine:** drag the slider to jump to any earlier time unit, then press Start or Step to continue from there.

**System calls:**

- **create_process:** type a name, priority and bursts (`4,2,3` = CPU 4, I/O 2, CPU 3) and press the button. Tick the checkbox to make it a child of the selected process.
- **terminate_process / create_thread / join_thread:** click a row in the process table first, then press the button.
- **io_request / yield:** act on the process that is currently running.

**Threads:** click a row in the process table to see its threads, shared resources and private resources.

**Deadlock Lab:** press **Step** four times (or **Auto-run**) until the red banner appears, press **Break deadlock** to terminate the victim, or tick **Safe mode** and rerun to see lock ordering prevent it.

**Benchmark:** press **Run benchmark** to run all four algorithms on all three workloads; the lowest average waiting time per workload is highlighted.

---

## 🧠 Algorithms

| Algorithm | Selection rule | Preemptive? |
| --- | --- | --- |
| FCFS | The process that has been in the ready queue the longest | No |
| SJF | Shortest next CPU burst among ready processes (ties: earlier in queue) | No |
| Priority | Smallest priority number (1 = most urgent; ties: earlier in queue) | No |
| Round Robin | Front of the queue runs for up to one quantum, then goes to the back | Yes (time-sliced) |

**Metric formulas**

```
Turnaround = Finish time − Arrival time
Waiting    = Turnaround − total CPU time − total I/O time
Response   = First CPU time − Arrival time
```

A context switch is counted whenever the CPU changes from one process to a different one.

---

## 📊 Benchmark

**Rules:** 1 CPU, six processes per workload, bursts alternate CPU → I/O → CPU, one time unit per tick, Round Robin quantum = 2. Runs are deterministic.

**Full results** (all times in time units)

| Workload | Algorithm | Avg waiting | Avg turnaround | Avg response | Context switches |
| --- | --- | --- | --- | --- | --- |
| Balanced | FCFS | 17.67 | 24.50 | 8.83 | 9 |
| Balanced | SJF | **10.67** | **17.50** | 8.33 | 8 |
| Balanced | Round Robin | 17.33 | 24.17 | **3.50** | 18 |
| Balanced | Priority | 11.00 | 17.83 | 8.33 | 9 |
| CPU-heavy | FCFS | 27.50 | 38.33 | 23.67 | 7 |
| CPU-heavy | SJF | **19.33** | **30.17** | 19.67 | 5 |
| CPU-heavy | Round Robin | 35.17 | 46.00 | **3.83** | 28 |
| CPU-heavy | Priority | **19.33** | **30.17** | 19.67 | 5 |
| I/O-heavy | FCFS | 7.83 | 21.50 | 2.17 | 16 |
| I/O-heavy | SJF | **4.50** | **18.17** | 3.83 | 14 |
| I/O-heavy | Round Robin | 7.50 | 21.17 | **1.67** | 17 |
| I/O-heavy | Priority | 6.33 | 20.00 | 6.17 | 15 |

**Summary**

| Workload | Best waiting | Best turnaround | Best response | Fewest switches | Notes |
| --- | --- | --- | --- | --- | --- |
| Balanced | SJF (10.67) | SJF (17.50) | Round Robin (3.50) | SJF (8) | Mixed job lengths make FCFS suffer from the convoy effect. |
| CPU-heavy | SJF / Priority (19.33) | SJF / Priority (30.17) | Round Robin (3.83) | SJF / Priority (5) | Round Robin has the worst waiting (35.17) and 28 switches because long jobs keep being sliced. |
| I/O-heavy | SJF (4.50) | SJF (18.17) | Round Robin (1.67) | SJF (14) | Results are close; blocking on I/O causes most switches for every algorithm. |

**Conclusion:** SJF minimizes waiting and turnaround in all three workloads, Round Robin gives the fastest first response but pays with many context switches on CPU-heavy work, and no single algorithm wins everywhere. The full analysis is in the project documentation (PDF).

---

## ✅ Testing

**Manual checklist**

- [x] Start / Pause / Step / Reset work
- [x] Each scheduler gives a different, expected Gantt order
- [x] Quantum change resets the simulation
- [x] Dual View switches every label, including the "Why?" text
- [x] "Why?" explanation appears when a Gantt block is clicked
- [x] Time Machine rewinds and replays correctly
- [x] Every system call works and appears in the kernel log
- [x] Benchmark table highlights the best values
- [x] Deadlock Lab detects the deadlock, can break it, and safe mode avoids it
- [x] Browser console shows no errors

---

## 🚧 Known Limitations & Roadmap

**Limitations**

- SJF and Priority are non-preemptive, and Priority has no aging, so starvation is possible.
- The scheduler schedules processes. Threads are shown with their shared and private resources, but their displayed state follows the process state.
- Single CPU only; there is no memory management, file system or I/O device queue.
- User/Kernel mode is a simulated indicator, not hardware-enforced.
- The Deadlock Lab is one scripted two-thread, two-lock scenario.
- Data is not saved; refreshing the page resets everything.

**Roadmap**

- Preemptive SJF (shortest remaining time first) and preemptive Priority
- Priority aging and multi-level feedback queues
- Independently scheduled threads
- A simple memory manager (paging)
- An I/O device queue and a general lock manager
- Export benchmark results as CSV

---


---

## 🙏 Acknowledgments, AI Use & License

- Instructors and classmates of ITEC 55 – Platform Technologies, Cavite State University.
- References: Silberschatz, Galvin and Gagne, *Operating System Concepts*; Tanenbaum and Bos, *Modern Operating Systems*.
- **AI use:** this project was built with the help of Claude (Anthropic), a generative AI assistant. What the AI did and what the team did is described in the AI-Use Disclosure section of the project documentation (PDF).

**License:** Academic use only (ITEC 55 course project).
