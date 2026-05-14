# TransportSolver: Interactive Transportation Problem Web Solver

A modern, high-performance, and highly interactive React + TypeScript web application designed to solve and visualize the classical **Transportation Problem** (cost minimization) using foundational Operations Research algorithms.

Developed to provide perfect mathematical transparency, the application breaks down both the initial plan construction and its subsequent optimization into clear, step-by-step interactive views.

---

## Core Features

### 1. Dual-Phase Mathematical Engine
*   **Automatic Balancing**: Automatically detects unbalanced problems ($\sum \text{supply} \neq \sum \text{demand}$) and balances them by inserting a `Dummy` supplier or consumer with a shipping cost of $0$.
*   **Initial Plan (Minimum Cost Method)**: Progressive building of an initial basic feasible solution by selecting the globally cheapest available cell iteratively.
*   **Degeneracy Correction**: Guarantees exactly $m + n - 1$ basic cells. Resolves ties during simultaneous supply/demand exhaustion by placing zero-flow ($0$) degenerate markers to preserve graph connectivity.
*   **Optimization (Method of Potentials / MODI)**:
    *   Calculates dual variables (potentials $u_i$ and $v_j$) where $u_1 = 0$.
    *   Evaluates non-basic cells via $\Delta_{ij} = u_i + v_j - C_{ij}$.
    *   Guarantees strict cost minimization by terminating only when all $\Delta_{ij} \le 0$.
*   **DFS Closed-Loop Search**: Employs a recursive Depth-First Search on the bipartite graph structure to dynamically locate the unique reallocation loop (stepping stone path), identifies loop cell signs ($+ / -$), and reallocates optimal flow ($\theta$).

### 2. Interactive Visualizations
*   **Sequential Navigation**: Step buttons logically separated into **BUILD** phase (tracking Minimum Cost Method allocations) and **OPTIMIZE** phase (tracking MODI iterations).
*   **Hybrid Grid-Matrix Layout**: Interactive distribution matrix exhibiting cell costs, current flows, dual potentials, evaluated cell deltas ($\Delta_{ij}$), and loop indicators ($+ / -$) in a unified panel.
*   **D3-style Bipartite Network Graph**: Built using declarative React SVGs to render the transportation infrastructure network, scaling path thickness and opacity dynamically relative to flow volume.

### 3. Input Flexibility & Smart Parser
*   **Manual Setup Grid**: Live matrix configuration controls up to $8 \times 8$ with real-time balance checking.
*   **CSV & Tabular Spreadsheet Parser**: Supports direct pasting/uploading of tabular matrix files (e.g., exported from MS Excel or Google Sheets). Automatically extracts columns, rows, supply values, and demands natively.

---

## Supported Input Formats

You can upload data on the **Setup** tab using `.csv` or `.txt` files.

### Option A: Tabular Matrix Format (Recommended)
Direct matrix export format. The headers row must include a column containing `Supply`, and the last row must start with the word `Demand`.

```csv
ID,M1,M2,Supply
Z1,350,830,300
Z2,500,200,400
Z3,550,420,700
Demand,1000,400,1400
```

### Option B: Compact Line-based Format
Minimalist format suited for quick scripts.

```csv
supply,300,400,700
demand,1000,400
350,830
500,200
550,420
```

---

## Technical Architecture

*   **Language/Runtime**: TypeScript, Node.js
*   **Frontend Library**: React 18 (Hooks, Functional Components)
*   **Build Tool**: Vite (Ultra-fast HMR & Rollup builds)
*   **Styling**: Pure CSS3 (Modern Flat Dark Palette using CSS variables)
*   **Dependencies**: 100% Pure Mathematics. **No third-party OR libraries** (no mathjs, no GLPK, no external solver engines). Algorithms are written fully from scratch in `/src/core/` to ensure zero side effects and strict academic precision.

### Code Layout
```
src/
 ├── core/                  # MATHEMATICAL CO
 │    ├── solver.ts         # Balancing, MinCost construction, Potentials, DFS, Reallocation
 │    └── parser.ts         # Smart Excel/CSV matrix table parsers
 ├── components/            # UI VIEW LAYER
 │    ├── ProblemInput.tsx  # Centered input forms, validators, dynamic grid controls
 │    ├── TransportTable.tsx# Dynamic rendering of matrix, loops, and deltas
 │    ├── StepPanel.tsx     # Dual-phase analytical iteration controller
 │    └── BipartiteGraph.tsx# Declarative SVG network graph rendering
 ├── App.tsx                # Master Orchestration & Router
 └── index.css              # Flat Dark Palette Definitions
```

---

## Local Installation & Run

### Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (version 18+ recommended) installed.

### 1. Clone and Install
```bash
# Enter directory
cd transportation-solver

# Install NPM dependencies
npm install
```

### 2. Run Dev Server
```bash
npm run dev
```
Navigate to `http://localhost:5173` in your web browser to open the solver.

### 3. Production Build
```bash
npm run build
```
Outputs static optimized artifacts directly to the `dist/` directory ready for deployment.

