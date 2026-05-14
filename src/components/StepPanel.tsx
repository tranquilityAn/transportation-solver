import React from 'react';
import type { IterationStep } from '../core/solver';

interface StepPanelProps {
  steps: IterationStep[];
  currentStep: number;
  onStepChange: (s: number) => void;
}

const StepPanel: React.FC<StepPanelProps> = ({ steps, currentStep, onStepChange }) => {
  if (steps.length === 0) return null;
  const step = steps[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <button
          className="btn-secondary"
          onClick={() => onStepChange(currentStep - 1)}
          disabled={isFirst}
          style={{ opacity: isFirst ? 0.4 : 1, cursor: isFirst ? 'not-allowed' : 'pointer' }}
        >
          ← Prev
        </button>

        {/* Step indicators grouped by phase */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          {/* Build Phase */}
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '10px', letterSpacing: '0.05em', fontWeight: 600 }}>BUILD:</span>
            {steps
              .filter(s => s.phase === 'build')
              .map(s => {
                const idx = s.stepNumber;
                const isActive = idx === currentStep;
                return (
                  <button
                    key={idx}
                    onClick={() => onStepChange(idx)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '4px',
                      border: isActive ? '1px solid var(--text-primary)' : '1px solid var(--border)',
                      background: isActive ? 'var(--bg-card-hover)' : 'transparent',
                      color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: isActive ? 600 : 400,
                      cursor: 'pointer',
                      fontFamily: 'ui-monospace, monospace',
                      transition: 'all 0.1s ease',
                    }}
                  >
                    {idx}
                  </button>
                );
              })}
          </div>

          {steps.some(s => s.phase === 'optimize') && (
            <div style={{ width: '1px', height: '16px', background: 'var(--border)' }}></div>
          )}

          {/* Optimize Phase */}
          {steps.some(s => s.phase === 'optimize') && (
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '10px', letterSpacing: '0.05em', fontWeight: 600 }}>OPTIMIZE:</span>
              {steps
                .filter(s => s.phase === 'optimize')
                .map((s, oIdx) => {
                  const idx = s.stepNumber;
                  const isActive = idx === currentStep;
                  return (
                    <button
                      key={idx}
                      onClick={() => onStepChange(idx)}
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '4px',
                        border: isActive ? '1px solid var(--text-primary)' : '1px solid var(--border)',
                        background: isActive ? 'var(--bg-card-hover)' : 'transparent',
                        color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                        fontSize: '11px',
                        fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer',
                        fontFamily: 'ui-monospace, monospace',
                        transition: 'all 0.1s ease',
                      }}
                    >
                      {oIdx + 1}
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        <button
          className="btn-secondary"
          onClick={() => onStepChange(currentStep + 1)}
          disabled={isLast}
          style={{ opacity: isLast ? 0.4 : 1, cursor: isLast ? 'not-allowed' : 'pointer' }}
        >
          Next →
        </button>
      </div>

      {/* Step Info Card */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        padding: '16px',
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
      }}>
        {/* Step label */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '120px' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase' }}>
            {step.phase === 'build' ? `Plan building` : `Optimization iteration`}
          </span>
          <span className={`badge ${step.isOptimal ? 'badge-green' : step.phase === 'build' ? 'badge-blue' : 'badge-amber'}`}>
            {step.isOptimal ? '✓ Optimal' : step.phase === 'build' ? 'Min Cost' : '⟳ Potentials'}
          </span>
        </div>

        {/* Cost */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>TOTAL COST</span>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '22px',
            color: 'var(--text-primary)',
          }}>
            {step.cost.toLocaleString()}
          </span>
        </div>

        {/* Entering cell */}
        {step.enteringCell && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
              {step.phase === 'build' ? 'ALLOCATING CELL' : 'ENTERING CELL'}
            </span>
            <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: '14px', color: 'var(--text-primary)' }}>
              ({step.enteringCell.row + 1}, {step.enteringCell.col + 1})
            </span>
          </div>
        )}

        {/* Theta */}
        {step.theta !== null && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>THETA (θ)</span>
            <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: '14px', color: 'var(--text-primary)' }}>
              {step.theta}
            </span>
          </div>
        )}

        {/* Description */}
        <div style={{ flex: 1, minWidth: '200px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>
            {step.description}
          </p>
        </div>
      </div>

      {/* Potentials & Deltas summary */}
      {step.potentials && (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {/* u potentials */}
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            padding: '10px 14px',
          }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '10px', marginBottom: '8px' }}>POTENTIALS u</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {step.potentials.u.map((val, i) => (
                <span key={i} style={{
                  fontFamily: 'ui-monospace, monospace',
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}>
                  u{i + 1}={val ?? '?'}
                </span>
              ))}
            </div>
          </div>

          {/* v potentials */}
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            padding: '10px 14px',
          }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '10px', marginBottom: '8px' }}>POTENTIALS v</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {step.potentials.v.map((val, j) => (
                <span key={j} style={{
                  fontFamily: 'ui-monospace, monospace',
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}>
                  v{j + 1}={val ?? '?'}
                </span>
              ))}
            </div>
          </div>

          {/* Max positive delta */}
          {step.deltas && step.deltas.length > 0 && (
            <div style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '10px 14px',
            }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '10px', marginBottom: '8px' }}>MAX Δᵢⱼ</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {step.deltas
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 5)
                  .map((d, idx) => (
                    <span key={idx} style={{
                      fontFamily: 'ui-monospace, monospace',
                      fontSize: '11px',
                      color: d.value > 0 ? 'var(--accent-amber)' : 'var(--text-secondary)',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}>
                      Δ({d.row + 1},{d.col + 1})={d.value.toFixed(1)}
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StepPanel;
