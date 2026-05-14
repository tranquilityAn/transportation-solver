import React from 'react';
import type { BasicCell, CycleCell, Delta, Potentials } from '../core/solver';

interface TransportTableProps {
  costs: number[][];
  allocation: number[][];
  basicCells: BasicCell[];
  potentials: Potentials | null;
  deltas: Delta[] | null;
  cycle: CycleCell[] | null;
  enteringCell: { row: number; col: number } | null;
  dummyRow?: number;
  dummyCol?: number;
  rows: number;
  cols: number;
  supply: number[];
  demand: number[];
}

const TransportTable: React.FC<TransportTableProps> = ({
  costs,
  allocation,
  basicCells,
  potentials,
  deltas,
  cycle,
  enteringCell,
  dummyRow,
  dummyCol,
  rows,
  cols,
  supply,
  demand,
}) => {
  const basicSet = new Set(basicCells.map(c => `${c.row},${c.col}`));
  const cycleMap = new Map<string, CycleCell>();
  cycle?.forEach(c => cycleMap.set(`${c.row},${c.col}`, c));
  const deltaMap = new Map<string, number>();
  deltas?.forEach(d => deltaMap.set(`${d.row},${d.col}`, d.value));

  const isEntering = (i: number, j: number) =>
    enteringCell?.row === i && enteringCell?.col === j;
  const isDummy = (i: number, j: number) =>
    i === dummyRow || j === dummyCol;

  const getCellStyle = (i: number, j: number): React.CSSProperties => {
    const key = `${i},${j}`;
    const isBasic = basicSet.has(key);
    const cycleCell = cycleMap.get(key);
    const isEnter = isEntering(i, j);
    const isDum = isDummy(i, j);

    let bg = 'transparent';
    let border = '1px solid var(--border)';

    if (isEnter) {
      bg = 'rgba(96, 165, 250, 0.06)';
      border = '1px solid var(--accent-blue)';
    } else if (cycleCell) {
      bg = cycleCell.sign === '+'
        ? 'rgba(74, 222, 128, 0.03)'
        : 'rgba(248, 113, 113, 0.03)';
      border = cycleCell.sign === '+'
        ? '1px solid rgba(74, 222, 128, 0.3)'
        : '1px solid rgba(248, 113, 113, 0.3)';
    } else if (isBasic) {
      bg = 'var(--bg-card-hover)';
      border = '1px solid var(--border)';
    } else if (isDum) {
      bg = 'rgba(251, 191, 36, 0.02)';
    }

    return {
      background: bg,
      border,
      position: 'relative',
      minWidth: '72px',
      height: '72px',
      transition: 'all 0.2s ease',
    };
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th style={{ padding: '8px 12px', color: 'var(--text-muted)', fontSize: '12px', fontWeight: 500 }}>i \ j</th>
            {Array.from({ length: cols }, (_, j) => (
              <th key={j} style={{ padding: '8px', textAlign: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>B{j + 1}</span>
                  {potentials?.v[j] !== null && potentials?.v[j] !== undefined && (
                    <span style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontFamily: 'ui-monospace, monospace',
                    }}>
                      v={potentials.v[j]}
                    </span>
                  )}
                  {j === dummyCol && (
                    <span style={{ fontSize: '10px', color: 'var(--accent-amber)' }}>dummy</span>
                  )}
                </div>
              </th>
            ))}
            <th style={{ padding: '8px', color: 'var(--text-muted)', fontSize: '12px' }}>Supply</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>A{i + 1}</span>
                  {potentials?.u[i] !== null && potentials?.u[i] !== undefined && (
                    <span style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontFamily: 'ui-monospace, monospace',
                    }}>
                      u={potentials.u[i]}
                    </span>
                  )}
                  {i === dummyRow && (
                    <span style={{ fontSize: '10px', color: 'var(--accent-amber)' }}>dummy</span>
                  )}
                </div>
              </td>
              {Array.from({ length: cols }, (_, j) => {
                const key = `${i},${j}`;
                const isBasic = basicSet.has(key);
                const cycleCell = cycleMap.get(key);
                const delta = deltaMap.get(key);
                const alloc = allocation[i][j];

                return (
                  <td key={j} style={getCellStyle(i, j)}>
                    {/* Cost in top-left corner */}
                    <span style={{
                      position: 'absolute',
                      top: '4px',
                      left: '5px',
                      fontSize: '10px',
                      color: isDummy(i, j) ? 'var(--text-muted)' : 'var(--text-secondary)',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}>
                      {costs[i][j]}
                    </span>

                    {/* Cycle sign in top-right */}
                    {cycleCell && (
                      <span style={{
                        position: 'absolute',
                        top: '4px',
                        right: '5px',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: cycleCell.sign === '+' ? 'var(--accent-green)' : 'var(--accent-red)',
                      }}>
                        {cycleCell.sign}
                      </span>
                    )}

                    {/* Allocation value in center */}
                    {isBasic ? (
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <span style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: alloc === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
                          fontFamily: 'JetBrains Mono, monospace',
                        }}>
                          {alloc}
                        </span>
                      </div>
                    ) : (
                      delta !== undefined && (
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <span style={{
                            fontSize: '12px',
                            fontFamily: 'JetBrains Mono, monospace',
                            color: delta > 0 ? 'var(--accent-green)' : delta < 0 ? 'var(--accent-red)' : 'var(--text-muted)',
                          }}>
                            Δ={delta.toFixed(1)}
                          </span>
                        </div>
                      )
                    )}
                  </td>
                );
              })}
              <td style={{
                padding: '8px 16px',
                textAlign: 'center',
                color: 'var(--accent-cyan)',
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 600,
                fontSize: '14px',
              }}>
                {supply[i]}
              </td>
            </tr>
          ))}
          {/* Demand row */}
          <tr>
            <td style={{ padding: '8px', color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center' }}>Demand</td>
            {Array.from({ length: cols }, (_, j) => (
              <td key={j} style={{
                padding: '8px',
                textAlign: 'center',
                color: 'var(--accent-amber)',
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 600,
                fontSize: '14px',
              }}>
                {demand[j]}
              </td>
            ))}
            <td />
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default TransportTable;
