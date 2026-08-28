import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Sliders, Sparkles, CheckCircle2 } from 'lucide-react';
import type { ThresholdCostPoint, CostAnalysisSummary } from '../types/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface CostTradeoffPanelProps {
  thresholdCurve: ThresholdCostPoint[];
  costAnalysis: CostAnalysisSummary;
  currentThreshold: number;
  onThresholdChange?: (newThreshold: number) => void;
}

export const CostTradeoffPanel: React.FC<CostTradeoffPanelProps> = ({
  thresholdCurve,
  costAnalysis,
  currentThreshold,
  onThresholdChange,
}) => {
  const [sliderThreshold, setSliderThreshold] = useState<number>(currentThreshold || costAnalysis.optimal_threshold || 0.42);

  // Find the closest evaluated point for the active slider value
  const activePoint = useMemo(() => {
    if (!thresholdCurve || thresholdCurve.length === 0) return null;
    let closest = thresholdCurve[0];
    let minDiff = Math.abs(closest.threshold - sliderThreshold);
    for (const pt of thresholdCurve) {
      const diff = Math.abs(pt.threshold - sliderThreshold);
      if (diff < minDiff) {
        minDiff = diff;
        closest = pt;
      }
    }
    return closest;
  }, [thresholdCurve, sliderThreshold]);

  if (!thresholdCurve || thresholdCurve.length === 0) {
    return null;
  }

  // Chart data
  const labels = thresholdCurve.map(pt => pt.threshold.toFixed(2));
  const totalCostData = thresholdCurve.map(pt => pt.total_business_cost);
  const fpCostData = thresholdCurve.map(pt => pt.total_fp_cost);
  const fnCostData = thresholdCurve.map(pt => pt.total_fn_cost);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Total Expected Cost (₹)',
        data: totalCostData,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.12)',
        borderWidth: 3.5,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 6,
        tension: 0.3,
      },
      {
        label: 'Review Time Cost (₹25/case)',
        data: fpCostData,
        borderColor: '#f59e0b',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
        tension: 0.3,
      },
      {
        label: 'Missed Fraud Loss (₹420/case)',
        data: fnCostData,
        borderColor: '#f43f5e',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
        tension: 0.3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94a3b8',
          font: { size: 11, family: 'Plus Jakarta Sans', weight: 'bold' as const },
          usePointStyle: true,
          padding: 12
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 16, 30, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        cornerRadius: 10,
        padding: 10,
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ₹${Number(context.raw).toLocaleString()}`
        }
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#64748b', font: { size: 10 }, maxTicksLimit: 10 },
        title: {
          display: true,
          text: 'Detection Level (Low Sensitivity ← → High Sensitivity)',
          color: '#64748b',
          font: { size: 11, weight: 'bold' as const }
        }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: {
          color: '#94a3b8',
          font: { size: 10 },
          callback: (v: any) => `₹${v.toLocaleString()}`
        },
        title: {
          display: true,
          text: 'Estimated Cost (₹)',
          color: '#64748b',
          font: { size: 11, weight: 'bold' as const }
        }
      },
    },
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setSliderThreshold(val);
    if (onThresholdChange) {
      onThresholdChange(val);
    }
  };

  const setPreset = (val: number) => {
    setSliderThreshold(val);
    if (onThresholdChange) {
      onThresholdChange(val);
    }
  };

  return (
    <div className="glass-panel card-lift" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            padding: '0.45rem',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.25) 0%, rgba(99, 102, 241, 0.15) 100%)',
            color: '#06b6d4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(6, 182, 212, 0.3)'
          }}>
            <Sliders size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
              Detection Sensitivity & Money Saved
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Adjust how strictly suspicious items are flagged to save money & review time
            </p>
          </div>
        </div>

        {/* 3 Presets */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setPreset(0.70)}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '8px',
              border: sliderThreshold > 0.60 ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
              background: sliderThreshold > 0.60 ? 'rgba(6, 182, 212, 0.2)' : 'rgba(21, 31, 56, 0.5)',
              color: sliderThreshold > 0.60 ? '#38bdf8' : 'var(--text-secondary)',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Low Sensitivity
          </button>
          <button
            onClick={() => setPreset(costAnalysis.optimal_threshold)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '8px',
              border: Math.abs(sliderThreshold - costAnalysis.optimal_threshold) < 0.05 ? '1px solid #10b981' : '1px solid var(--border-subtle)',
              background: Math.abs(sliderThreshold - costAnalysis.optimal_threshold) < 0.05 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(21, 31, 56, 0.5)',
              color: Math.abs(sliderThreshold - costAnalysis.optimal_threshold) < 0.05 ? '#6ee7b7' : 'var(--text-secondary)',
              fontSize: '0.76rem',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            <CheckCircle2 size={13} />
            <span>Balanced (Recommended)</span>
          </button>
          <button
            onClick={() => setPreset(0.20)}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '8px',
              border: sliderThreshold < 0.30 ? '1px solid #f59e0b' : '1px solid var(--border-subtle)',
              background: sliderThreshold < 0.30 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(21, 31, 56, 0.5)',
              color: sliderThreshold < 0.30 ? '#fcd34d' : 'var(--text-secondary)',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            High Sensitivity
          </button>
        </div>
      </div>

      {/* Interactive Controls */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(20, 31, 56, 0.7) 0%, rgba(10, 16, 30, 0.8) 100%)',
        border: '1px solid var(--border-card)',
        borderRadius: '14px',
        padding: '1.15rem',
        marginBottom: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)'
      }}>
        {/* Range Slider */}
        <div>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.01"
            value={sliderThreshold}
            onChange={handleSliderChange}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem', fontWeight: 600 }}>
            <span>High Catch Rate (More items flagged)</span>
            <span style={{ color: '#38bdf8', fontWeight: 800 }}>
              Sensitivity: {sliderThreshold < 0.35 ? 'High' : sliderThreshold > 0.55 ? 'Conservative' : 'Balanced (Optimal)'}
            </span>
            <span>Few Flags (Only obvious fraud)</span>
          </div>
        </div>

        {/* Live Metrics at selected threshold */}
        {activePoint && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
            gap: '0.75rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Precision</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#38bdf8', fontFamily: 'monospace' }}>
                {(activePoint.precision * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Fraud Catch Rate</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#34d399', fontFamily: 'monospace' }}>
                {(activePoint.recall * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>False Alarms</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fbbf24', fontFamily: 'monospace' }}>
                {activePoint.fp_count} <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>(₹{activePoint.total_fp_cost.toLocaleString()})</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Missed Items</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fb7185', fontFamily: 'monospace' }}>
                {activePoint.fn_count} <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>(₹{activePoint.total_fn_cost.toLocaleString()})</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Loss Cost</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#f8fafc', fontFamily: 'monospace' }}>
                ₹{activePoint.total_business_cost.toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Curve Chart */}
      <div style={{ height: '240px', width: '100%', marginBottom: '1rem' }}>
        <Line data={chartData} options={chartOptions} />
      </div>

      {/* Plain Language Tip Box */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(99, 102, 241, 0.05) 100%)',
        border: '1px solid rgba(6, 182, 212, 0.25)',
        borderRadius: '12px',
        padding: '0.9rem 1.15rem',
        fontSize: '0.82rem',
        color: 'var(--text-secondary)',
        lineHeight: 1.5
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
          <Sparkles size={14} color="#38bdf8" />
          <strong style={{ color: '#38bdf8', fontWeight: 800 }}>Simple Advice: </strong>
        </div>
        <span>The <strong>Balanced setting</strong> catches {((activePoint?.recall || 0.9) * 100).toFixed(0)}% of fraudulent transactions while keeping false alarms to a minimum, maximizing your net financial protection.</span>
      </div>
    </div>
  );
};

export default CostTradeoffPanel;
