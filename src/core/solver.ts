// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface TransportationProblem {
  costs: number[][];   // m×n cost matrix
  supply: number[];    // m supply values
  demand: number[];    // n demand values
}

export interface Cell {
  row: number;
  col: number;
}

export interface BasicCell extends Cell {
  value: number;       // x_ij allocated amount
  isZeroDegenerate?: boolean;
}

export interface AllocationTable {
  allocation: number[][];       // m×n allocation matrix
  basicCells: BasicCell[];
  isBal: boolean;
  dummyRow?: number;            // index of added dummy row (if any)
  dummyCol?: number;            // index of added dummy col (if any)
  rows: number;
  cols: number;
  costs: number[][];
  supply: number[];
  demand: number[];
}

export interface Potentials {
  u: (number | null)[];
  v: (number | null)[];
}

export interface Delta {
  row: number;
  col: number;
  value: number;
}

export interface CycleCell extends Cell {
  sign: '+' | '-';
}

export interface IterationStep {
  phase: 'build' | 'optimize';
  stepNumber: number;
  allocation: number[][];
  basicCells: BasicCell[];
  potentials: Potentials | null;
  deltas: Delta[] | null;
  enteringCell: Cell | null;
  cycle: CycleCell[] | null;
  theta: number | null;
  isOptimal: boolean;
  cost: number;
  description: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Balance
// ─────────────────────────────────────────────────────────────────────────────

export function balanceProblem(problem: TransportationProblem): AllocationTable {
  const totalSupply = problem.supply.reduce((a, b) => a + b, 0);
  const totalDemand = problem.demand.reduce((a, b) => a + b, 0);

  let costs = problem.costs.map(r => [...r]);
  let supply = [...problem.supply];
  let demand = [...problem.demand];
  let dummyRow: number | undefined;
  let dummyCol: number | undefined;

  if (totalSupply > totalDemand) {
    // Add dummy consumer column
    dummyCol = demand.length;
    demand.push(totalSupply - totalDemand);
    costs = costs.map(r => [...r, 0]);
  } else if (totalDemand > totalSupply) {
    // Add dummy supplier row
    dummyRow = supply.length;
    supply.push(totalDemand - totalSupply);
    const newRow = new Array(demand.length).fill(0);
    costs.push(newRow);
  }

  const m = supply.length;
  const n = demand.length;
  const allocation = Array.from({ length: m }, () => new Array(n).fill(0));

  return {
    allocation,
    basicCells: [],
    isBal: totalSupply === totalDemand,
    dummyRow,
    dummyCol,
    rows: m,
    cols: n,
    costs,
    supply,
    demand,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Minimum Cost Method
// ─────────────────────────────────────────────────────────────────────────────

export function minimumCostMethod(table: AllocationTable): AllocationTable & { buildSteps: IterationStep[] } {
  const { rows, cols, costs, supply, demand } = table;
  const allocation = Array.from({ length: rows }, () => new Array(cols).fill(0));
  const remSupply = [...supply];
  const remDemand = [...demand];
  const basicCells: BasicCell[] = [];
  const isRowDone = new Array(rows).fill(false);
  const isColDone = new Array(cols).fill(false);

  const buildSteps: IterationStep[] = [];
  let stepCounter = 0;

  // Record step 0: Blank start
  buildSteps.push({
    phase: 'build',
    stepNumber: stepCounter++,
    allocation: allocation.map(r => [...r]),
    basicCells: [],
    potentials: null,
    deltas: null,
    enteringCell: null,
    cycle: null,
    theta: null,
    isOptimal: false,
    cost: 0,
    description: 'Initialization: Cost matrix balanced, preparing to allocate via Minimum Cost Method.',
  });

  while (basicCells.length < rows + cols - 1) {
    // Find the minimum cost available cell
    let minCost = Infinity;
    let minR = -1, minC = -1;

    for (let i = 0; i < rows; i++) {
      if (isRowDone[i]) continue;
      for (let j = 0; j < cols; j++) {
        if (isColDone[j]) continue;
        if (costs[i][j] < minCost) {
          minCost = costs[i][j];
          minR = i;
          minC = j;
        }
      }
    }

    if (minR === -1) break;

    const amount = Math.min(remSupply[minR], remDemand[minC]);
    allocation[minR][minC] = amount;

    const rowExhausted = remSupply[minR] - amount === 0;
    const colExhausted = remDemand[minC] - amount === 0;

    remSupply[minR] -= amount;
    remDemand[minC] -= amount;

    if (rowExhausted && colExhausted) {
      // Handle simultaneous exhaustion
      basicCells.push({ row: minR, col: minC, value: amount });
      isRowDone[minR] = true;
      
      const remainingRows = isRowDone.filter(d => !d).length;
      const remainingCols = isColDone.filter(d => !d).length;
      if (remainingRows === 0 && remainingCols === 1) {
        isColDone[minC] = true;
      }
    } else if (rowExhausted) {
      basicCells.push({ row: minR, col: minC, value: amount });
      isRowDone[minR] = true;
    } else {
      basicCells.push({ row: minR, col: minC, value: amount });
      isColDone[minC] = true;
    }

    // Record allocation step
    const currentCost = calculateCost(allocation, costs);
    buildSteps.push({
      phase: 'build',
      stepNumber: stepCounter++,
      allocation: allocation.map(r => [...r]),
      basicCells: [...basicCells],
      potentials: null,
      deltas: null,
      enteringCell: { row: minR, col: minC },
      cycle: null,
      theta: null,
      isOptimal: false,
      cost: currentCost,
      description: `Found cell (${minR + 1}, ${minC + 1}) with min cost ${costs[minR][minC]}. Allocated ${amount} unit${amount !== 1 ? 's' : ''}.`,
    });
  }

  return { ...table, allocation, basicCells, buildSteps };
}

// ─────────────────────────────────────────────────────────────────────────────
// Calculate Total Cost
// ─────────────────────────────────────────────────────────────────────────────

export function calculateCost(allocation: number[][], costs: number[][]): number {
  let total = 0;
  for (let i = 0; i < allocation.length; i++) {
    for (let j = 0; j < allocation[i].length; j++) {
      total += allocation[i][j] * costs[i][j];
    }
  }
  return total;
}

// ─────────────────────────────────────────────────────────────────────────────
// Potentials Calculation
// ─────────────────────────────────────────────────────────────────────────────

export function calculatePotentials(
  basicCells: BasicCell[],
  costs: number[][],
  rows: number,
  cols: number
): Potentials {
  const u: (number | null)[] = new Array(rows).fill(null);
  const v: (number | null)[] = new Array(cols).fill(null);
  u[0] = 0;

  let changed = true;
  while (changed) {
    changed = false;
    for (const cell of basicCells) {
      const { row: i, col: j } = cell;
      if (u[i] !== null && v[j] === null) {
        v[j] = costs[i][j] - u[i]!;
        changed = true;
      } else if (v[j] !== null && u[i] === null) {
        u[i] = costs[i][j] - v[j]!;
        changed = true;
      }
    }
  }

  return { u, v };
}

// ─────────────────────────────────────────────────────────────────────────────
// Delta Calculation (reduced costs)
// ─────────────────────────────────────────────────────────────────────────────

export function calculateDeltas(
  basicCells: BasicCell[],
  costs: number[][],
  potentials: Potentials,
  rows: number,
  cols: number
): Delta[] {
  const basicSet = new Set(basicCells.map(c => `${c.row},${c.col}`));
  const deltas: Delta[] = [];

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (basicSet.has(`${i},${j}`)) continue;
      // Standard minimization: Delta_ij = u_i + v_j - C_ij
      // If Delta_ij > 0, shifting flow to this cell will REDUCE total cost.
      const delta = potentials.u[i]! + potentials.v[j]! - costs[i][j];
      deltas.push({ row: i, col: j, value: delta });
    }
  }

  return deltas;
}

// ─────────────────────────────────────────────────────────────────────────────
// Cycle Finding (DFS)
// ─────────────────────────────────────────────────────────────────────────────

export function findCycle(
  start: Cell,
  basicCells: BasicCell[],
  rows: number,
  cols: number
): CycleCell[] | null {
  // Build adjacency: for each row/col, which basic cells are there
  const byRow: Map<number, Cell[]> = new Map();
  const byCol: Map<number, Cell[]> = new Map();

  // Include the entering cell as a potential path cell
  const allCells: Cell[] = [start, ...basicCells];
  for (const c of allCells) {
    if (!byRow.has(c.row)) byRow.set(c.row, []);
    if (!byCol.has(c.col)) byCol.set(c.col, []);
    byRow.get(c.row)!.push(c);
    byCol.get(c.col)!.push(c);
  }

  // DFS to find a loop
  function dfs(path: Cell[], horizontal: boolean): CycleCell[] | null {
    const current = path[path.length - 1];
    const neighbors = horizontal
      ? (byRow.get(current.row) ?? [])
      : (byCol.get(current.col) ?? []);

    for (const next of neighbors) {
      if (next.row === current.row && next.col === current.col) continue;

      // Check if we've closed the loop back to start
      if (path.length >= 4 && next.row === start.row && next.col === start.col) {
        // Valid loop
        const cycle: CycleCell[] = path.map((c, idx) => ({
          ...c,
          sign: idx % 2 === 0 ? '+' : '-',
        }));
        return cycle;
      }

      // Avoid revisiting
      if (path.some(p => p.row === next.row && p.col === next.col)) continue;

      const result = dfs([...path, next], !horizontal);
      if (result) return result;
    }
    return null;
  }

  return dfs([start], true);
}

// ─────────────────────────────────────────────────────────────────────────────
// Reallocate along cycle
// ─────────────────────────────────────────────────────────────────────────────

export function reallocate(
  allocation: number[][],
  basicCells: BasicCell[],
  cycle: CycleCell[]
): { allocation: number[][]; basicCells: BasicCell[] } {
  const minusCells = cycle.filter(c => c.sign === '-');
  const theta = Math.min(...minusCells.map(c => allocation[c.row][c.col]));

  const newAlloc = allocation.map(r => [...r]);

  for (const c of cycle) {
    if (c.sign === '+') {
      newAlloc[c.row][c.col] += theta;
    } else {
      newAlloc[c.row][c.col] -= theta;
    }
  }

  // Rebuild basic cells
  // The entering cell (first in cycle with '+') enters the basis
  const entering = cycle[0]; // sign '+'
  // Leaving cell: one of the '-' cells that hit theta
  const leavingCell = minusCells.find(c => allocation[c.row][c.col] === theta)!;

  let newBasicCells = basicCells.filter(
    c => !(c.row === leavingCell.row && c.col === leavingCell.col)
  );

  // Add entering cell
  newBasicCells.push({ row: entering.row, col: entering.col, value: newAlloc[entering.row][entering.col] });

  // Update values of remaining basic cells
  newBasicCells = newBasicCells.map(c => ({
    ...c,
    value: newAlloc[c.row][c.col],
  }));

  return { allocation: newAlloc, basicCells: newBasicCells };
}

// ─────────────────────────────────────────────────────────────────────────────
// Full Solver: produces list of iteration steps
// ─────────────────────────────────────────────────────────────────────────────

export function solve(problem: TransportationProblem): {
  table: AllocationTable;
  steps: IterationStep[];
} {
  const balancedTable = balanceProblem(problem);
  
  // Phase 1: Initial plan build steps
  const buildResult = minimumCostMethod(balancedTable);
  const steps: IterationStep[] = [...buildResult.buildSteps];

  // Optimizer context
  let allocation = buildResult.allocation;
  let basicCells = buildResult.basicCells;
  const { costs, rows, cols } = buildResult;

  // Phase 2: Optimize with Method of Potentials
  let iteration = 0;
  const MAX_ITER = 100;

  while (iteration < MAX_ITER) {
    const potentials = calculatePotentials(basicCells, costs, rows, cols);
    const deltas = calculateDeltas(basicCells, costs, potentials, rows, cols);

    const maxDelta = deltas.reduce(
      (best, d) => (d.value > best.value ? d : best),
      { row: -1, col: -1, value: -Infinity }
    );

    const cost = calculateCost(allocation, costs);

    if (maxDelta.value <= 1e-9) {
      // Optimal
      if (iteration === 0) {
        steps.push({
          phase: 'optimize',
          stepNumber: steps.length,
          allocation: allocation.map(r => [...r]),
          basicCells: [...basicCells],
          potentials,
          deltas,
          enteringCell: null,
          cycle: null,
          theta: null,
          isOptimal: true,
          cost,
          description: `Plan completed. Method of Potentials evaluated all Δᵢⱼ ≤ 0. The initial plan is already optimal. Total cost = ${cost}.`,
        });
      } else {
        steps.push({
          phase: 'optimize',
          stepNumber: steps.length,
          allocation: allocation.map(r => [...r]),
          basicCells: [...basicCells],
          potentials,
          deltas,
          enteringCell: null,
          cycle: null,
          theta: null,
          isOptimal: true,
          cost,
          description: `Optimal solution reached! All Δᵢⱼ ≤ 0. Total cost = ${cost}.`,
        });
      }
      break;
    }

    const enteringCell: Cell = { row: maxDelta.row, col: maxDelta.col };
    const cycle = findCycle(enteringCell, basicCells, rows, cols);

    if (!cycle) {
      console.error('Failed to find cycle.');
      break;
    }

    const minusCells = cycle.filter(c => c.sign === '-');
    const theta = Math.min(...minusCells.map(c => allocation[c.row][c.col]));

    steps.push({
      phase: 'optimize',
      stepNumber: steps.length,
      allocation: allocation.map(r => [...r]),
      basicCells: [...basicCells],
      potentials,
      deltas,
      enteringCell,
      cycle,
      theta,
      isOptimal: false,
      cost,
      description: `Potentials iteration ${iteration + 1}: Cell (${enteringCell.row + 1}, ${enteringCell.col + 1}) has profitable Δ = ${maxDelta.value.toFixed(2)}. Shifting θ = ${theta} along cycle.`,
    });

    const result = reallocate(allocation, basicCells, cycle);
    allocation = result.allocation;
    basicCells = result.basicCells;

    iteration++;
  }

  return { table: buildResult, steps };
}
