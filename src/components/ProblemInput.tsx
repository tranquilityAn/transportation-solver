import React from 'react';
import type { TransportationProblem } from '../core/solver';

interface ProblemInputProps {
  problem: TransportationProblem;
  onChange: (p: TransportationProblem) => void;
  onSolve: () => void;
  onLoadExample: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error: string | null;
}

const ProblemInput: React.FC<ProblemInputProps> = ({
  problem,
  onChange,
  onSolve,
  onLoadExample,
  onFileUpload,
  error,
}) => {
  const { supply, demand, costs } = problem;
  const m = supply.length;
  const n = demand.length;

  const setRows = (newM: number) => {
    if (newM < 1 || newM > 8) return;
    const newSupply = Array.from({ length: newM }, (_, i) => supply[i] ?? 0);
    const newCosts = Array.from({ length: newM }, (_, i) =>
      Array.from({ length: n }, (_, j) => costs[i]?.[j] ?? 0)
    );
    onChange({ ...problem, supply: newSupply, costs: newCosts });
  };

  const setCols = (newN: number) => {
    if (newN < 1 || newN > 8) return;
    const newDemand = Array.from({ length: newN }, (_, j) => demand[j] ?? 0);
    const newCosts = costs.map(row => Array.from({ length: newN }, (_, j) => row[j] ?? 0));
    onChange({ ...problem, demand: newDemand, costs: newCosts });
  };

  const setSupply = (i: number, val: number) => {
    const newSupply = [...supply];
    newSupply[i] = val;
    onChange({ ...problem, supply: newSupply });
  };

  const setDemand = (j: number, val: number) => {
    const newDemand = [...demand];
    newDemand[j] = val;
    onChange({ ...problem, demand: newDemand });
  };

  const setCost = (i: number, j: number, val: number) => {
    const newCosts = costs.map(r => [...r]);
    newCosts[i][j] = val;
    onChange({ ...problem, costs: newCosts });
  };

  const totalSupply = supply.reduce((a, b) => a + b, 0);
  const totalDemand = demand.reduce((a, b) => a + b, 0);
  const isBalanced = totalSupply === totalDemand;

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    fontFamily: 'ui-monospace, monospace',
    fontSize: '13px',
    padding: '6px 8px',
    width: '64px',
    textAlign: 'center',
    outline: 'none',
    transition: 'border-color 0.15s ease',
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'var(--border-bright)';
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'var(--border)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Dimension Controls */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Suppliers:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button className="btn-icon" onClick={() => setRows(m - 1)} style={{ width: '24px', height: '24px', fontSize: '14px' }}>−</button>
            <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', minWidth: '20px', textAlign: 'center' }}>{m}</span>
            <button className="btn-icon" onClick={() => setRows(m + 1)} style={{ width: '24px', height: '24px', fontSize: '14px' }}>+</button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Consumers:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button className="btn-icon" onClick={() => setCols(n - 1)} style={{ width: '24px', height: '24px', fontSize: '14px' }}>−</button>
            <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', minWidth: '20px', textAlign: 'center' }}>{n}</span>
            <button className="btn-icon" onClick={() => setCols(n + 1)} style={{ width: '24px', height: '24px', fontSize: '14px' }}>+</button>
          </div>
        </div>

        {/* Balance status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Σa={totalSupply} / Σb={totalDemand}
          </span>
          <span className={`badge ${isBalanced ? 'badge-green' : 'badge-amber'}`}>
            {isBalanced ? '✓ Balanced' : '⚠ Auto-balance'}
          </span>
        </div>
      </div>

      {/* Cost Matrix Input */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: '4px' }}>
          <thead>
            <tr>
              <th style={{ width: '50px' }}></th>
              {Array.from({ length: n }, (_, j) => (
                <th key={j} style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px', padding: '0 4px 6px' }}>
                  B{j + 1}
                </th>
              ))}
              <th style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px', padding: '0 4px 6px' }}>Supply</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: m }, (_, i) => (
              <tr key={i}>
                <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px', paddingRight: '6px' }}>
                  A{i + 1}
                </td>
                {Array.from({ length: n }, (_, j) => (
                  <td key={j}>
                    <input
                      type="number"
                      value={costs[i][j]}
                      onChange={e => setCost(i, j, Number(e.target.value))}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                    />
                  </td>
                ))}
                <td>
                  <input
                    type="number"
                    value={supply[i]}
                    onChange={e => setSupply(i, Number(e.target.value))}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  />
                </td>
              </tr>
            ))}
            <tr>
              <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>Demand</td>
              {Array.from({ length: n }, (_, j) => (
                <td key={j}>
                  <input
                    type="number"
                    value={demand[j]}
                    onChange={e => setDemand(j, Number(e.target.value))}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  />
                </td>
              ))}
              <td />
            </tr>
          </tbody>
        </table>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn-primary" onClick={onSolve}>
          Solve
        </button>
        <button className="btn-secondary" onClick={onLoadExample}>
          Load Example
        </button>

        {/* File upload */}
        <label style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 14px',
          background: 'transparent',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          color: 'var(--text-secondary)',
          fontSize: '12px',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-bright)';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--bg-card-hover)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
          }}
        >
          Upload JSON/CSV
          <input type="file" accept=".json,.csv" onChange={onFileUpload} style={{ display: 'none' }} />
        </label>
      </div>

        {error && (
          <div style={{
            background: 'rgba(248,113,113,0.04)',
            border: '1px solid rgba(248,113,113,0.15)',
            borderRadius: '6px',
            padding: '10px 14px',
            color: 'var(--accent-red)',
            fontSize: '12px',
            marginTop: '10px',
          }}>
            {error}
          </div>
        )}
    </div>
  );
};

export default ProblemInput;
