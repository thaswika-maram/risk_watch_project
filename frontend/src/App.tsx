import React, { useState, useEffect, useCallback } from 'react';
import type {
  HealthResponse,
  ModelEvalMetrics,
  CsvPreviewResponse,
  BatchProcessResponse,
  ScoreResult
} from './types/api';
import {
  checkHealth,
  getModelEvalMetrics,
  previewCsv,
  scoreCsv
} from './services/api';
import { Header } from './components/Header';
import { EmptyStateUpload } from './components/EmptyStateUpload';
import { SchemaMappingModal } from './components/SchemaMappingModal';
import { MetricsOverview } from './components/MetricsOverview';
import { FraudSpikeChart } from './components/FraudSpikeChart';
import { CostTradeoffPanel } from './components/CostTradeoffPanel';
import { ModelEvalPanel } from './components/ModelEvalPanel';
import { TransactionTable } from './components/TransactionTable';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { SingleScoreSandbox } from './components/SingleScoreSandbox';
import { AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  // Backend health & connection
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isBackendOnline, setIsBackendOnline] = useState<boolean>(false);
  const [evalMetrics, setEvalMetrics] = useState<ModelEvalMetrics | null>(null);

  // Active CSV workflow states
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<CsvPreviewResponse | null>(null);
  const [isMappingModalOpen, setIsMappingModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scoredData, setScoredData] = useState<BatchProcessResponse | null>(null);
  const [activeMappings, setActiveMappings] = useState<Record<string, string> | null>(null);

  // Global Error state
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal drawers
  const [selectedTransaction, setSelectedTransaction] = useState<ScoreResult | null>(null);
  const [isModelEvalOpen, setIsModelEvalOpen] = useState(false);
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);

  // Dynamic threshold state for re-evaluating batch on the fly
  const [activeThreshold, setActiveThreshold] = useState<number>(0.42);

  // Periodic health check & load eval metrics
  const refreshBackendStatus = useCallback(async () => {
    try {
      const h = await checkHealth();
      setHealth(h);
      setIsBackendOnline(true);
      if (!evalMetrics) {
        const m = await getModelEvalMetrics();
        setEvalMetrics(m);
        if (m.optimal_threshold) {
          setActiveThreshold(m.optimal_threshold);
        }
      }
    } catch {
      setIsBackendOnline(false);
    }
  }, [evalMetrics]);

  useEffect(() => {
    refreshBackendStatus();
    const interval = setInterval(refreshBackendStatus, 8000);
    return () => clearInterval(interval);
  }, [refreshBackendStatus]);

  // Step 1: File dropped or selected -> Preview & auto-map
  const handleFileSelected = async (file: File) => {
    setErrorMessage(null);
    setIsProcessing(true);
    try {
      const preview = await previewCsv(file);
      setActiveFile(file);
      setPreviewData(preview);
      setIsMappingModalOpen(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to inspect CSV file');
    } finally {
      setIsProcessing(false);
    }
  };

  // Step 2: Confirmed schema mappings -> Run batch scoring
  const handleConfirmMapping = async (mappings: Record<string, string>) => {
    if (!activeFile) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      setActiveMappings(mappings);
      const res = await scoreCsv(
        activeFile,
        mappings,
        activeThreshold,
        evalMetrics?.cost_analysis?.cost_fp_unit || 25.0,
        evalMetrics?.cost_analysis?.cost_fn_unit || 420.0
      );
      setScoredData(res);
      setIsMappingModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Batch scoring failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle threshold adjustment from Cost Optimizer Slider
  const handleThresholdChange = async (newThreshold: number) => {
    setActiveThreshold(newThreshold);
    if (activeFile && activeMappings) {
      try {
        const res = await scoreCsv(
          activeFile,
          activeMappings,
          newThreshold,
          evalMetrics?.cost_analysis?.cost_fp_unit || 25.0,
          evalMetrics?.cost_analysis?.cost_fn_unit || 420.0
        );
        setScoredData(res);
      } catch (err) {
        console.error('Error re-scoring at new threshold', err);
      }
    }
  };

  // Reset back to pure empty state
  const handleReset = () => {
    setActiveFile(null);
    setPreviewData(null);
    setScoredData(null);
    setActiveMappings(null);
    setIsMappingModalOpen(false);
    setSelectedTransaction(null);
    setErrorMessage(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* 3D Ambient Background Mesh and Grid Overlay */}
      <div className="ambient-background">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>
      <div className="grid-overlay" />

      {/* Top Navigation */}
      <Header
        health={health}
        isBackendOnline={isBackendOnline}
        hasData={Boolean(scoredData)}
        activeFilename={activeFile?.name || null}
        onReset={handleReset}
        onOpenSandbox={() => setIsSandboxOpen(true)}
        onOpenModelEval={() => setIsModelEvalOpen(true)}
      />

      {/* Backend Disconnected Warning Banner */}
      {!isBackendOnline && (
        <div style={{
          background: 'linear-gradient(90deg, rgba(244, 63, 94, 0.25) 0%, rgba(244, 63, 94, 0.15) 100%)',
          borderBottom: '1px solid rgba(244, 63, 94, 0.4)',
          padding: '0.75rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.85rem',
          fontSize: '0.88rem',
          color: '#fda4af',
          position: 'relative',
          zIndex: 30,
          boxShadow: '0 4px 15px rgba(244, 63, 94, 0.15)'
        }}>
          <AlertCircle size={18} color="#f43f5e" />
          <span>
            <strong>Backend Disconnected:</strong> Ensure the FastAPI server is running on <code style={{ color: '#ffffff', background: 'rgba(0,0,0,0.3)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>http://127.0.0.1:8000</code>.
          </span>
          <button
            onClick={refreshBackendStatus}
            style={{
              padding: '0.25rem 0.75rem',
              background: 'rgba(244, 63, 94, 0.3)',
              border: '1px solid rgba(244, 63, 94, 0.5)',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Global Error Banner */}
      {errorMessage && (
        <div style={{
          maxWidth: '1250px',
          margin: '1.5rem auto 0 auto',
          padding: '1rem 1.5rem',
          width: '90%',
          background: 'rgba(244, 63, 94, 0.15)',
          border: '1px solid rgba(244, 63, 94, 0.4)',
          borderRadius: '14px',
          color: '#fda4af',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.9rem',
          position: 'relative',
          zIndex: 30,
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertCircle size={20} color="#f43f5e" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fda4af',
              fontSize: '0.82rem',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontWeight: 700
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main style={{ flex: 1, position: 'relative', zIndex: 10 }}>
        {!scoredData ? (
          /* Empty State: Prompt user to upload CSV */
          <EmptyStateUpload
            onFileSelected={handleFileSelected}
            isLoading={isProcessing}
          />
        ) : (
          /* Full Scored Dashboard View */
          <div style={{ maxWidth: '1400px', margin: '2rem auto', padding: '0 1.5rem' }}>
            {/* KPI Summary Cards */}
            <MetricsOverview summary={scoredData.summary} />

            {/* Two-Column Grid: Spike Chart & Cost Optimizer */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(520px, 1fr))',
              gap: '1.5rem',
              marginBottom: '1.5rem'
            }}>
              {/* Temporal Spike Chart */}
              <FraudSpikeChart spikes={scoredData.temporal_spikes} />

              {/* False-Positive Cost Tradeoff Panel */}
              {evalMetrics && (
                <CostTradeoffPanel
                  thresholdCurve={evalMetrics.threshold_curve}
                  costAnalysis={evalMetrics.cost_analysis}
                  currentThreshold={activeThreshold}
                  onThresholdChange={handleThresholdChange}
                />
              )}
            </div>

            {/* Scored Transactions Feed Table */}
            <TransactionTable
              transactions={scoredData.transactions}
              onSelectTransaction={(txn) => setSelectedTransaction(txn)}
            />
          </div>
        )}
      </main>

      {/* Schema Mapping Confirmation Modal */}
      {isMappingModalOpen && previewData && (
        <SchemaMappingModal
          previewData={previewData}
          onConfirm={handleConfirmMapping}
          onCancel={() => {
            setIsMappingModalOpen(false);
            setPreviewData(null);
          }}
          isLoading={isProcessing}
        />
      )}

      {/* Transaction Detail & Explainability Modal */}
      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}

      {/* Held-out Model Evaluation Report Modal */}
      {isModelEvalOpen && evalMetrics && (
        <ModelEvalPanel
          metrics={evalMetrics}
          onClose={() => setIsModelEvalOpen(false)}
        />
      )}

      {/* Single Transaction Scoring Simulator Sandbox */}
      {isSandboxOpen && (
        <SingleScoreSandbox
          onClose={() => setIsSandboxOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
