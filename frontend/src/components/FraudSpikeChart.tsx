import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import { Flame, TrendingUp, CheckCircle2 } from 'lucide-react';
import type { TemporalSpikePoint } from '../types/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface FraudSpikeChartProps {
  spikes: TemporalSpikePoint[];
}

export const FraudSpikeChart: React.FC<FraudSpikeChartProps> = ({ spikes }) => {
  if (!spikes || spikes.length === 0) {
    return null;
  }

  const labels = spikes.map(s => s.time_bucket);
  const totalVolumeData = spikes.map(s => s.total_volume);
  const flaggedVolumeData = spikes.map(s => s.flagged_volume);
  const fraudRatioData = spikes.map(s => Math.round(s.fraud_ratio * 100));

  const hasSpikes = spikes.some(s => s.is_spike);
  const spikeCount = spikes.filter(s => s.is_spike).length;

  const chartData = {
    labels,
    datasets: [
      {
        type: 'bar' as const,
        label: 'Suspicious Items',
        data: flaggedVolumeData,
        backgroundColor: spikes.map(s => s.is_spike ? 'rgba(244, 63, 94, 0.9)' : 'rgba(245, 158, 11, 0.75)'),
        borderColor: spikes.map(s => s.is_spike ? '#f43f5e' : '#f59e0b'),
        borderWidth: 1,
        borderRadius: 6,
        yAxisID: 'y',
        order: 2
      },
      {
        type: 'bar' as const,
        label: 'Total Transactions',
        data: totalVolumeData,
        backgroundColor: 'rgba(56, 189, 248, 0.12)',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
        borderRadius: 6,
        yAxisID: 'y',
        order: 3
      },
      {
        type: 'line' as const,
        label: 'Risk Percentage (%)',
        data: fraudRatioData,
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: spikes.map(s => s.is_spike ? '#ffffff' : '#f43f5e'),
        pointBorderColor: '#f43f5e',
        pointBorderWidth: 2,
        pointRadius: spikes.map(s => s.is_spike ? 6 : 4),
        pointHoverRadius: 8,
        tension: 0.35,
        fill: true,
        yAxisID: 'y1',
        order: 1
      },
    ],
  };

  const options = {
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
          boxWidth: 8,
          padding: 14
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 16, 30, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        titleFont: { size: 12, weight: 'bold' as const },
        padding: 12,
        cornerRadius: 10,
        callbacks: {
          afterBody: (context: any) => {
            const idx = context[0]?.dataIndex;
            if (idx !== undefined && spikes[idx]?.is_spike) {
              return ['⚠️ Unusual surge in suspicious activity detected here'];
            }
            return [];
          }
        }
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#64748b', font: { size: 10 } },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
        title: {
          display: true,
          text: 'Transactions Count',
          color: '#64748b',
          font: { size: 11, weight: 'bold' as const }
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: { drawOnChartArea: false },
        ticks: {
          color: '#fda4af',
          font: { size: 10, weight: 'bold' as const },
          callback: (value: any) => `${value}%`
        },
        title: {
          display: true,
          text: 'Risk Percentage (%)',
          color: '#fda4af',
          font: { size: 11, weight: 'bold' as const }
        },
        min: 0,
        suggestedMax: 40
      },
    },
  };

  return (
    <div className="glass-panel card-lift" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            padding: '0.45rem',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.25) 0%, rgba(244, 63, 94, 0.1) 100%)',
            color: '#f43f5e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(244, 63, 94, 0.3)'
          }}>
            <TrendingUp size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
              Activity & Risk Timeline
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              See when transactions occurred and when suspicious activity spiked
            </p>
          </div>
        </div>

        {hasSpikes ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.85rem',
            borderRadius: '8px',
            background: 'rgba(244, 63, 94, 0.2)',
            border: '1px solid rgba(244, 63, 94, 0.45)',
            color: '#fda4af',
            fontSize: '0.78rem',
            fontWeight: 800,
          }}>
            <Flame size={15} color="#f43f5e" />
            <span>{spikeCount} Suspicious Spike Window(s)</span>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.85rem',
            borderRadius: '8px',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#6ee7b7',
            fontSize: '0.78rem',
            fontWeight: 700
          }}>
            <CheckCircle2 size={14} color="#10b981" />
            <span>Normal Activity (No Major Spikes)</span>
          </div>
        )}
      </div>

      <div style={{ height: '270px', width: '100%' }}>
        <Chart type="bar" data={chartData} options={options} />
      </div>
    </div>
  );
};

export default FraudSpikeChart;
