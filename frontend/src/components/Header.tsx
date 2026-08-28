import React from 'react';
import { ShieldCheck, Activity, RefreshCw, Cpu, FileSpreadsheet } from 'lucide-react';
import type { HealthResponse } from '../types/api';

interface HeaderProps {
  health: HealthResponse | null;
  isBackendOnline: boolean;
  hasData: boolean;
  activeFilename: string | null;
  onReset: () => void;
  onOpenSandbox: () => void;
  onOpenModelEval: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  health: _health,
  isBackendOnline,
  hasData,
  activeFilename,
  onReset,
  onOpenSandbox,
  onOpenModelEval,
}) => {
  return (
    <header style={{
      borderBottom: '1px solid var(--border-subtle)',
      background: 'rgba(8, 12, 22, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      padding: '0.85rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '1rem',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer', userSelect: 'none' }} 
          onClick={onReset}
          className="card-lift"
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 25px rgba(6, 182, 212, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <ShieldCheck size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 900, letterSpacing: '-0.03em', color: '#ffffff' }}>
                Risk<span style={{ color: '#38bdf8' }}>Watch</span>
              </span>
              <span style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                padding: '0.15rem 0.55rem',
                borderRadius: '999px',
                background: 'rgba(6, 182, 212, 0.15)',
                color: '#38bdf8',
                border: '1px solid rgba(6, 182, 212, 0.35)'
              }}>
                Simple Risk Scanner
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Scan any CSV file to find risky transactions & protect money
            </p>
          </div>
        </div>

        {/* Safe advisory badge */}
        <div style={{
          display: 'flex',
          padding: '0.35rem 0.85rem',
          borderRadius: '10px',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          color: '#6ee7b7',
          fontSize: '0.75rem',
          alignItems: 'center',
          gap: '0.45rem',
          fontWeight: 600
        }}>
          <ShieldCheck size={14} color="#10b981" />
          <span>100% Safe (Advisory Detection • No Auto-Blocking)</span>
        </div>
      </div>

      {/* Actions & Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {/* Active File Indicator */}
        {hasData && activeFilename && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.4rem 0.85rem',
            background: 'rgba(21, 31, 56, 0.8)',
            border: '1px solid var(--border-card)',
            borderRadius: '10px',
            fontSize: '0.78rem',
            color: 'var(--text-primary)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
          }}>
            <FileSpreadsheet size={15} color="#38bdf8" />
            <span style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600, fontFamily: 'monospace' }}>
              {activeFilename}
            </span>
          </div>
        )}

        {/* Quick Single Item Checker */}
        <button
          onClick={onOpenSandbox}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.5rem 0.95rem',
            background: 'rgba(21, 31, 56, 0.7)',
            border: '1px solid var(--border-card)',
            color: 'var(--text-primary)',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
          }}
          className="card-lift"
          title="Test a single transaction in real time"
        >
          <Cpu size={16} color="#818cf8" />
          <span>Quick Checker</span>
        </button>

        {/* AI Accuracy */}
        <button
          onClick={onOpenModelEval}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.5rem 0.95rem',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: '#38bdf8',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.15)'
          }}
          className="card-lift"
          title="See how accurate the AI detection is"
        >
          <Activity size={16} color="#06b6d4" />
          <span>AI Accuracy</span>
        </button>

        {/* Upload New CSV */}
        {hasData && (
          <button
            onClick={onReset}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.5rem 0.95rem',
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              borderRadius: '10px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            className="card-lift"
          >
            <RefreshCw size={14} />
            <span>Upload New File</span>
          </button>
        )}

        {/* System Online Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.55rem',
          padding: '0.4rem 0.85rem',
          borderRadius: '999px',
          background: isBackendOnline ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.15)',
          border: isBackendOnline ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(244, 63, 94, 0.45)',
          fontSize: '0.78rem',
          fontWeight: 700,
          color: isBackendOnline ? '#34d399' : '#fda4af',
          boxShadow: isBackendOnline ? '0 0 12px rgba(16, 185, 129, 0.2)' : '0 0 12px rgba(244, 63, 94, 0.2)'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isBackendOnline ? '#10b981' : '#f43f5e',
            boxShadow: isBackendOnline ? '0 0 10px #10b981' : '0 0 10px #f43f5e'
          }} className={isBackendOnline ? 'pulse-dot' : ''} />
          <span>{isBackendOnline ? 'Ready' : 'Offline'}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
