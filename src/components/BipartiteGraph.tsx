import React, { useMemo } from 'react';
import type { BasicCell } from '../core/solver';

interface BipartiteGraphProps {
  rows: number;
  cols: number;
  allocation: number[][];
  basicCells: BasicCell[];
  supply: number[];
  demand: number[];
  dummyRow?: number;
  dummyCol?: number;
  cycle?: { row: number; col: number; sign: '+' | '-' }[] | null;
}

const BipartiteGraph: React.FC<BipartiteGraphProps> = ({
  rows,
  cols,
  allocation,
  basicCells,
  supply,
  demand,
  dummyRow,
  dummyCol,
  cycle,
}) => {
  const width = 520;
  const height = Math.max(rows, cols) * 90 + 60;
  const supplierX = 80;
  const consumerX = width - 80;

  const supplierY = useMemo(() =>
    Array.from({ length: rows }, (_, i) => 40 + i * (height - 60) / Math.max(rows - 1, 1)),
    [rows, height]
  );
  const consumerY = useMemo(() =>
    Array.from({ length: cols }, (_, j) => 40 + j * (height - 60) / Math.max(cols - 1, 1)),
    [cols, height]
  );

  const maxFlow = Math.max(...basicCells.map(c => c.value), 1);

  const cycleSet = new Set(cycle?.map(c => `${c.row},${c.col}`) ?? []);
  const cycleMap = new Map(cycle?.map(c => [`${c.row},${c.col}`, c.sign]) ?? []);

  const getEdgeColor = (key: string, sign: string | undefined) => {
    if (!cycle) return 'rgba(236, 236, 236, 0.25)';
    if (!cycleSet.has(key)) return 'rgba(236, 236, 236, 0.06)';
    return sign === '+' ? 'rgba(74, 222, 128, 0.5)' : 'rgba(248, 113, 113, 0.5)';
  };

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      {/* Edges */}
      {basicCells.map(cell => {
        const { row: i, col: j, value } = cell;
        if (value === 0 && !cell.isZeroDegenerate) return null;
        const key = `${i},${j}`;
        const sign = cycleMap.get(key);
        const color = getEdgeColor(key, sign);
        const strokeWidth = 1 + (value / maxFlow) * 5;

        const x1 = supplierX;
        const y1 = supplierY[i];
        const x2 = consumerX;
        const y2 = consumerY[j];
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;

        return (
          <g key={key}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              style={{ transition: 'all 0.4s ease' }}
            />
            {value > 0 && (
              <text
                x={mx}
                y={my - 6}
                textAnchor="middle"
                fontSize="11"
                fill={color}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                {value}
              </text>
            )}
          </g>
        );
      })}

      {/* Supplier nodes */}
      {Array.from({ length: rows }, (_, i) => {
        const isDummy = i === dummyRow;
        const y = supplierY[i];
        return (
          <g key={`s-${i}`}>
            <circle
              cx={supplierX}
              cy={y}
              r={22}
              fill="var(--bg-secondary)"
              stroke={isDummy ? 'var(--accent-amber)' : 'var(--border-bright)'}
              strokeWidth={isDummy ? 1.5 : 1}
              style={{ opacity: isDummy ? 0.6 : 1 }}
            />
            <text
              x={supplierX}
              y={y - 4}
              textAnchor="middle"
              fontSize="11"
              fill="var(--text-primary)"
              fontWeight="600"
            >
              A{i + 1}
            </text>
            <text
              x={supplierX}
              y={y + 10}
              textAnchor="middle"
              fontSize="10"
              fill="var(--text-secondary)"
              fontFamily="ui-monospace, monospace"
            >
              {supply[i]}
            </text>
          </g>
        );
      })}

      {/* Consumer nodes */}
      {Array.from({ length: cols }, (_, j) => {
        const isDummy = j === dummyCol;
        const y = consumerY[j];
        return (
          <g key={`d-${j}`}>
            <circle
              cx={consumerX}
              cy={y}
              r={22}
              fill="var(--bg-secondary)"
              stroke={isDummy ? 'var(--accent-amber)' : 'var(--border-bright)'}
              strokeWidth={isDummy ? 1.5 : 1}
              style={{ opacity: isDummy ? 0.6 : 1 }}
            />
            <text
              x={consumerX}
              y={y - 4}
              textAnchor="middle"
              fontSize="11"
              fill="var(--text-primary)"
              fontWeight="600"
            >
              B{j + 1}
            </text>
            <text
              x={consumerX}
              y={y + 10}
              textAnchor="middle"
              fontSize="10"
              fill="var(--text-secondary)"
              fontFamily="ui-monospace, monospace"
            >
              {demand[j]}
            </text>
          </g>
        );
      })}

      {/* Labels */}
      <text x={supplierX} y={16} textAnchor="middle" fontSize="10" fill="var(--text-muted)" fontWeight="500" style={{ letterSpacing: '0.05em' }}>
        SUPPLIERS
      </text>
      <text x={consumerX} y={16} textAnchor="middle" fontSize="10" fill="var(--text-muted)" fontWeight="500" style={{ letterSpacing: '0.05em' }}>
        CONSUMERS
      </text>
    </svg>
  );
};

export default BipartiteGraph;
