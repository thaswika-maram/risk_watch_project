import React from 'react';
import { ShieldAlert, IndianRupee, FileCheck2, UserCheck, TrendingUp } from 'lucide-react';
import type { BatchScoreSummary } from '../types/api';

interface MetricsOverviewProps {
  summary: BatchScoreSummary;
}

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({ summary }) => {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: '1.25rem',
      marginBottom: '1.75rem'
    }} className="animate-entrance">
      {/* 1. Total Scanned */}
      <div 
        className="glass-panel-elevated card-lift" 
        style={{ 
          padding: '1.35rem 1.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.5rem',
          position: 'relative'
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: '20%',
          right: '20%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #38bdf8, transparent)'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Total Scanned
          </span>
          <div style={{ padding: '0.35rem', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.15)' }}>
            <FileCheck2 size={18} color="#38bdf8" />
          </div>
        </div>
        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.02em' }}>
          {summary.total_transactions.toLocaleString()} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>rows</span>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Total Volume: <strong style={{ color: '#f8fafc', fontFamily: 'monospace' }}>₹{summary.total_amount_scanned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
        </div>
      </div>

      {/* 2. Flagged Suspicious */}
      <div 
        className="glass-panel-elevated card-lift" 
        style={{ 
          padding: '1.35rem 1.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.5rem',
          position: 'relative'
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: '20%',
          right: '20%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #f43f5e, transparent)'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', color: '#fda4af', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Suspicious Items
          </span>
          <div style={{ padding: '0.35rem', borderRadius: '8px', background: 'rgba(244, 63, 94, 0.15)' }}>
            <ShieldAlert size={18} color="#f43f5e" />
          </div>
        </div>
        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fda4af', letterSpacing: '-0.02em' }}>
          {summary.flagged_count.toLocaleString()} <span style={{ fontSize: '0.9rem', color: '#fda4af', fontWeight: 700 }}>({summary.flagged_percentage}%)</span>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Flagged for your quick review
        </div>
      </div>

      {/* 3. Money Protected */}
      <div 
        className="glass-panel-elevated card-lift" 
        style={{ 
          padding: '1.35rem 1.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.5rem',
          position: 'relative'
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: '20%',
          right: '20%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #10b981, transparent)'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', color: '#6ee7b7', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Money Protected
          </span>
          <div style={{ padding: '0.35rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)' }}>
            <IndianRupee size={18} color="#10b981" />
          </div>
        </div>
        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#34d399', letterSpacing: '-0.02em', fontFamily: 'monospace' }}>
          ₹{summary.estimated_prevented_fraud.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          High-risk loss prevented
        </div>
      </div>

      {/* 4. Review Cost */}
      <div 
        className="glass-panel-elevated card-lift" 
        style={{ 
          padding: '1.35rem 1.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.5rem',
          position: 'relative'
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: '20%',
          right: '20%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #f59e0b, transparent)'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', color: '#fcd34d', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Review Cost
          </span>
          <div style={{ padding: '0.35rem', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.15)' }}>
            <UserCheck size={18} color="#f59e0b" />
          </div>
        </div>
        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fbbf24', letterSpacing: '-0.02em', fontFamily: 'monospace' }}>
          ₹{summary.estimated_fp_cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Estimated time to check items
        </div>
      </div>

      {/* 5. Net Savings */}
      <div 
        className="glass-panel-elevated card-lift" 
        style={{ 
          padding: '1.35rem 1.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.5rem',
          position: 'relative',
          border: '1px solid rgba(6, 182, 212, 0.35)'
        }}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #06b6d4, transparent)'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Net Money Saved
          </span>
          <div style={{ padding: '0.35rem', borderRadius: '8px', background: 'rgba(6, 182, 212, 0.2)' }}>
            <TrendingUp size={18} color="#06b6d4" />
          </div>
        </div>
        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#38bdf8', letterSpacing: '-0.02em', fontFamily: 'monospace' }}>
          ₹{summary.net_economic_benefit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Money Protected minus Review Cost
        </div>
      </div>
    </div>
  );
};

export default MetricsOverview;
