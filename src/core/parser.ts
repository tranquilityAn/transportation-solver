import type { TransportationProblem } from './solver';

// Default lecture example
export const LECTURE_EXAMPLE: TransportationProblem = {
  supply: [300, 400, 700],
  demand: [1000, 400],
  costs: [
    [350, 830],
    [500, 200],
    [550, 420],
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// JSON Parser
// ─────────────────────────────────────────────────────────────────────────────

export function parseJSON(text: string): TransportationProblem {
  const data = JSON.parse(text);
  if (!Array.isArray(data.costs) || !Array.isArray(data.supply) || !Array.isArray(data.demand)) {
    throw new Error('JSON must have "costs" (2D array), "supply" (array), "demand" (array).');
  }
  return {
    costs: data.costs,
    supply: data.supply,
    demand: data.demand,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CSV Parser
// Supports two formats:
// 1. Tabular Spreadsheet Format (Recommended, matches user's standard export):
//    ID,M1,M2,Supply
//    Z1,350,830,300
//    Z2,500,200,400
//    Demand,1000,400,1400
// 2. Compact line-based Format:
//    supply,300,400
//    demand,1000,400
//    350,830
//    500,200
// ─────────────────────────────────────────────────────────────────────────────

export function parseCSV(text: string): TransportationProblem {
  const rawLines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (rawLines.length < 2) throw new Error('CSV requires at least 2 lines of data.');

  const grid = rawLines.map(line => line.split(',').map(cell => cell.trim()));

  // Check if format matches Tabular spreadsheet:
  // Either the first row contains 'supply' label OR the last row contains 'demand' label
  const firstRowStr = grid[0].join(' ').toLowerCase();
  const lastRowFirstCell = grid[grid.length - 1][0].toLowerCase();
  const isTabular = firstRowStr.includes('supply') || lastRowFirstCell.includes('demand');

  if (isTabular) {
    if (grid.length < 3 || grid[0].length < 3) {
      throw new Error('Tabular CSV must contain at least one consumer, one supplier, and headers.');
    }

    // Columns: Index 0 = Label, Indices [1 ... length-2] = Cost values, Index [length-1] = Supply
    const numCostCols = grid[0].length - 2;
    // Rows: Row 0 = Headers, Rows [1 ... length-2] = Suppliers, Row [length-1] = Demand
    const numCostRows = grid.length - 2;

    const supply: number[] = [];
    const costs: number[][] = [];

    for (let i = 1; i <= numCostRows; i++) {
      const row = grid[i];
      if (row.length < grid[0].length) {
        throw new Error(`Row ${i + 1} is shorter than header length.`);
      }
      
      // Last cell is supply
      const supplyVal = Number(row[row.length - 1]);
      supply.push(supplyVal);

      // Mid cells are costs
      const rowCosts: number[] = [];
      for (let j = 1; j <= numCostCols; j++) {
        rowCosts.push(Number(row[j]));
      }
      costs.push(rowCosts);
    }

    // Last row holds demand values
    const demandRow = grid[grid.length - 1];
    const demand: number[] = [];
    for (let j = 1; j <= numCostCols; j++) {
      demand.push(Number(demandRow[j]));
    }

    if (supply.some(isNaN) || demand.some(isNaN) || costs.some(r => r.some(isNaN))) {
      throw new Error('Could not parse tabular CSV. Ensure cost, supply, and demand contain valid numbers.');
    }

    return { supply, demand, costs };
  }

  // Fallback to compact line-based format
  try {
    const supplyLine = rawLines[0].split(',').slice(1).map(Number);
    const demandLine = rawLines[1].split(',').slice(1).map(Number);
    const costs: number[][] = [];
    for (let i = 2; i < rawLines.length; i++) {
      costs.push(rawLines[i].split(',').map(Number));
    }
    
    if (supplyLine.some(isNaN) || demandLine.some(isNaN) || costs.some(r => r.some(isNaN))) {
      throw new Error('Non-numeric values found.');
    }
    
    return { supply: supplyLine, demand: demandLine, costs };
  } catch {
    throw new Error('Failed to parse CSV. Please verify the file format.');
  }
}

export function parseFile(text: string, fileName: string): TransportationProblem {
  if (fileName.endsWith('.json')) return parseJSON(text);
  if (fileName.endsWith('.csv')) return parseCSV(text);
  // Try JSON first, then CSV
  try {
    return parseJSON(text);
  } catch {
    return parseCSV(text);
  }
}
