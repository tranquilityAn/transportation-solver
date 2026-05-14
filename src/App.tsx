import React, { useState, useCallback } from 'react';
import { solve } from './core/solver';
import type { TransportationProblem, IterationStep, AllocationTable } from './core/solver';
import { LECTURE_EXAMPLE, parseFile } from './core/parser';
import ProblemInput from './components/ProblemInput';
import TransportTable from './components/TransportTable';
import BipartiteGraph from './components/BipartiteGraph';
import StepPanel from './components/StepPanel';

const DEFAULT_PROBLEM: TransportationProblem = {
  supply: [300, 400, 700],
  demand: [1000, 400],
  costs: [
    [350, 830],
    [500, 200],
    [550, 420],
  ],
};

type ActiveTab = 'input' | 'solution';
type ViewMode = 'table' | 'graph' | 'both';

const App: React.FC = () => {
  const [problem, setProblem] = useState<TransportationProblem>(DEFAULT_PROBLEM);
  const [steps, setSteps] = useState<IterationStep[]>([]);
  const [table, setTable] = useState<AllocationTable | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>('input');
  const [viewMode, setViewMode] = useState<ViewMode>('both');
  const [error, setError] = useState<string | null>(null);
  const [isSolved, setIsSolved] = useState(false);

  const handleSolve = useCallback(() => {
    try {
      setError(null);
      const result = solve(problem);
      setSteps(result.steps);
      setTable(result.table);
      setCurrentStep(0);
      setIsSolved(true);
      setActiveTab('solution');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error during solving.');
    }
  }, [problem]);

  const handleLoadExample = () => {
    setProblem({ ...LECTURE_EXAMPLE });
    setIsSolved(false);
    setSteps([]);
    setTable(null);
    setError(null);
    setActiveTab('input');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        const parsed = parseFile(text, file.name);
        setProblem(parsed);
        setIsSolved(false);
        setSteps([]);
        setTable(null);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to parse file.');
      }
    };
    reader.readAsText(file);
    // Reset file input so same file can be re-uploaded
    e.target.value = '';
  };

  const step = steps[currentStep] ?? null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <header style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', height: '60px', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Transport<span className="gradient-text">Solver</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <nav style={{ display: 'flex', gap: '2px', marginLeft: '20px' }}>
            {(['input', 'solution'] as ActiveTab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeTab === tab ? 'var(--bg-card-hover)' : 'transparent',
                  color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: activeTab === tab ? 600 : 400,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  fontFamily: 'Inter, sans-serif',
                  textTransform: 'capitalize',
                }}
              >
                {tab === 'input' ? 'Setup' : 'Solution'}
              </button>
            ))}
          </nav>

          {/* Right side: quick actions */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}>
            {isSolved && (
              <span className="badge badge-green" style={{ fontSize: '11px' }}>
                ✓ Solved in {steps.length - 1} iteration{steps.length !== 2 ? 's' : ''}
              </span>
            )}
            <button className="btn-primary" onClick={handleSolve} style={{ padding: '8px 16px', fontSize: '13px' }}>
              ▶ Solve
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>

        {activeTab === 'input' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center' }}>
            {/* Setup card */}
            <div className="glass-card" style={{ padding: '24px', width: '100%', maxWidth: 'max-content', minWidth: 'min(100%, 640px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Problem Setup
                </h2>
                <div style={{ height: '1px', flex: 1, background: 'var(--border)' }} />
              </div>
              <ProblemInput
                problem={problem}
                onChange={setProblem}
                onSolve={handleSolve}
                onLoadExample={handleLoadExample}
                onFileUpload={handleFileUpload}
                error={error}
              />
            </div>

          </div>
        )}

        {activeTab === 'solution' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {!isSolved ? (
              <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚛</div>
                <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>No solution yet</div>
                <div style={{ fontSize: '14px' }}>Go to Setup and click Solve to generate the solution.</div>
                <button className="btn-primary" onClick={() => setActiveTab('input')} style={{ marginTop: '20px' }}>
                  ← Go to Setup
                </button>
              </div>
            ) : (
              <>
                {/* Step controls */}
                <div className="glass-card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Step-by-Step</h2>
                    <div style={{ height: '1px', flex: 1, background: 'var(--border)' }} />
                    {/* View mode toggle */}
                    <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-secondary)', padding: '3px', borderRadius: '10px' }}>
                      {(['table', 'graph', 'both'] as ViewMode[]).map(mode => (
                        <button
                          key={mode}
                          onClick={() => setViewMode(mode)}
                          style={{
                            padding: '5px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            background: viewMode === mode ? 'var(--bg-card)' : 'transparent',
                            color: viewMode === mode ? 'var(--text-primary)' : 'var(--text-muted)',
                            fontSize: '12px',
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            textTransform: 'capitalize',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {mode === 'table' ? 'Table' : mode === 'graph' ? 'Graph' : 'Both'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <StepPanel
                    steps={steps}
                    currentStep={currentStep}
                    onStepChange={setCurrentStep}
                  />
                </div>

                {/* Visualization area */}
                {step && table && (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: viewMode === 'both'
                      ? 'minmax(0,1.5fr) minmax(0,1fr)'
                      : '1fr',
                    gap: '20px',
                  }}>
                    {/* Table view */}
                    {(viewMode === 'table' || viewMode === 'both') && (
                      <div className="glass-card" style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            Allocation Table
                          </h3>
                          <div style={{ height: '1px', flex: 1, background: 'var(--border)' }} />
                          {step.isOptimal && (
                            <span className="badge badge-green">✓ Optimal</span>
                          )}
                        </div>
                        <TransportTable
                          costs={table.costs}
                          allocation={step.allocation}
                          basicCells={step.basicCells}
                          potentials={step.potentials}
                          deltas={step.deltas}
                          cycle={step.cycle}
                          enteringCell={step.enteringCell}
                          dummyRow={table.dummyRow}
                          dummyCol={table.dummyCol}
                          rows={table.rows}
                          cols={table.cols}
                          supply={table.supply}
                          demand={table.demand}
                        />

                        {/* Legend */}
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                          {[
                            { color: 'var(--bg-card-hover)', label: 'Basic cell', border: '1px solid var(--border)' },
                            { color: 'rgba(96, 165, 250, 0.06)', label: 'Entering cell', border: '1px solid var(--accent-blue)' },
                            { color: 'rgba(74, 222, 128, 0.03)', label: 'Cycle (+)', border: '1px solid rgba(74, 222, 128, 0.3)' },
                            { color: 'rgba(248, 113, 113, 0.03)', label: 'Cycle (−)', border: '1px solid rgba(248, 113, 113, 0.3)' },
                          ].map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
                              <div style={{ width: '14px', height: '14px', borderRadius: '3px', background: item.color, border: item.border, flexShrink: 0 }} />
                              {item.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Graph view */}
                    {(viewMode === 'graph' || viewMode === 'both') && (
                      <div className="glass-card" style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            Flow Graph
                          </h3>
                          <div style={{ height: '1px', flex: 1, background: 'var(--border)' }} />
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Edge width ∝ flow</span>
                        </div>
                        <BipartiteGraph
                          rows={table.rows}
                          cols={table.cols}
                          allocation={step.allocation}
                          basicCells={step.basicCells}
                          supply={table.supply}
                          demand={table.demand}
                          dummyRow={table.dummyRow}
                          dummyCol={table.dummyCol}
                          cycle={step.cycle}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Final summary */}
                {steps[steps.length - 1]?.isOptimal && currentStep === steps.length - 1 && (
                  <div className="animate-fade-in" style={{
                    background: 'rgba(74, 222, 128, 0.04)',
                    border: '1px solid rgba(74, 222, 128, 0.15)',
                    borderRadius: '8px',
                    padding: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap',
                  }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--accent-green)', marginBottom: '4px' }}>
                        Optimal Solution Found
                      </div>
                    </div>
                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>OPTIMAL COST</div>
                      <div style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: '24px',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                      }}>
                        {steps[steps.length - 1].cost.toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
