import React, { useState } from 'react';
import { ArrowRight, X, Sparkles, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import type { CsvPreviewResponse } from '../types/api';

interface SchemaMappingModalProps {
  previewData: CsvPreviewResponse;
  onConfirm: (mappings: Record<string, string>) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const FRIENDLY_OPTIONS = [
  { value: 'amount', label: 'Amount / Price (₹)' },
  { value: 'timestamp', label: 'Date & Time' },
  { value: 'transaction_id', label: 'Transaction / Order ID' },
  { value: 'merchant', label: 'Merchant / Item / Vendor' },
  { value: 'category', label: 'Category / Department' },
  { value: 'payment_method', label: 'Payment Type (Card, Wire, etc.)' },
  { value: 'location', label: 'Location / Country' },
  { value: 'user_id', label: 'Customer / User ID' },
  { value: '', label: '— Ignore this column —' },
];

export const SchemaMappingModal: React.FC<SchemaMappingModalProps> = ({
  previewData,
  onConfirm,
  onCancel,
  isLoading,
}) => {
  // Initialize state with suggested mappings from backend
  const [mappings, setMappings] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const [col, mapped] of Object.entries(previewData.suggested_mappings)) {
      initial[col] = mapped || '';
    }
    return initial;
  });

  const handleMappingChange = (col: string, val: string) => {
    setMappings(prev => ({
      ...prev,
      [col]: val
    }));
  };

  const handleRunScore = () => {
    const cleanMappings: Record<string, string> = {};
    for (const [k, v] of Object.entries(mappings)) {
      if (v) cleanMappings[k] = v;
    }
    onConfirm(cleanMappings);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(4, 7, 13, 0.85)',
      backdropFilter: 'blur(12px)',
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem'
    }}>
      <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-active)',
        borderRadius: '20px',
        maxWidth: '900px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(6, 182, 212, 0.15)',
        overflow: 'hidden'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.35rem 1.75rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(21, 31, 56, 0.4)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
              <div style={{
                padding: '0.35rem',
                borderRadius: '8px',
                background: 'rgba(6, 182, 212, 0.15)',
                color: '#06b6d4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={18} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                We're Ready to Scan Your File
              </h3>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              We automatically matched your columns. You can review them below or click <strong>Start Scan</strong>.
            </p>
          </div>

          <button
            onClick={onCancel}
            disabled={isLoading}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.4rem',
              borderRadius: '8px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{
          padding: '1.5rem 1.75rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.35rem'
        }}>
          {/* File Meta Info Banner */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '0.85rem 1.25rem',
            background: 'rgba(30, 41, 59, 0.4)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            fontSize: '0.85rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileSpreadsheet size={16} color="#38bdf8" />
              <span style={{ color: 'var(--text-muted)' }}>File:</span>
              <strong style={{ color: '#f8fafc', fontFamily: 'monospace' }}>{previewData.filename}</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Total Rows: </span>
                <strong style={{ color: '#10b981' }}>{previewData.total_rows.toLocaleString()} records</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#34d399', fontWeight: 700, fontSize: '0.8rem' }}>
                <CheckCircle2 size={15} />
                <span>Ready to Scan</span>
              </div>
            </div>
          </div>

          {/* Column Mapping Grid */}
          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.75rem' }}>
              Detected Columns & Field Matching
            </h4>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '0.85rem'
            }}>
              {previewData.columns_detected.map((col) => {
                const currentMapped = mappings[col] || '';
                const sampleValues = previewData.preview_rows.map(r => String(r[col] || '')).filter(Boolean).slice(0, 2);

                return (
                  <div
                    key={col}
                    style={{
                      background: 'rgba(14, 21, 38, 0.85)',
                      border: currentMapped ? '1px solid var(--border-subtle)' : '1px dashed var(--border-subtle)',
                      borderRadius: '12px',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#ffffff', fontFamily: 'monospace' }}>
                          {col}
                        </span>
                      </div>
                      {currentMapped ? (
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '0.12rem 0.45rem',
                          borderRadius: '6px',
                          background: 'rgba(16, 185, 129, 0.12)',
                          color: '#6ee7b7',
                          border: '1px solid rgba(16, 185, 129, 0.25)'
                        }}>
                          Matched
                        </span>
                      ) : (
                        <span style={{
                          fontSize: '0.7rem',
                          color: 'var(--text-muted)',
                          padding: '0.12rem 0.45rem',
                          borderRadius: '6px',
                          background: 'rgba(100, 116, 139, 0.1)'
                        }}>
                          Optional
                        </span>
                      )}
                    </div>

                    {/* Sample value preview */}
                    {sampleValues.length > 0 && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>Sample: </span>
                        <span style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                          {sampleValues.join(', ')}
                        </span>
                      </div>
                    )}

                    {/* Selector */}
                    <div>
                      <select
                        value={currentMapped}
                        onChange={(e) => handleMappingChange(col, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.45rem 0.75rem',
                          background: '#080c14',
                          border: '1px solid var(--border-active)',
                          borderRadius: '8px',
                          color: currentMapped ? '#38bdf8' : 'var(--text-muted)',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        {FRIENDLY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} style={{ background: '#0e1526', color: '#f8fafc' }}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* First 5 Preview Rows Table */}
          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.65rem' }}>
              Data Preview (First 5 Rows)
            </h4>
            <div style={{
              overflowX: 'auto',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
              background: '#080c14'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(30, 41, 59, 0.5)', borderBottom: '1px solid var(--border-subtle)' }}>
                    {previewData.columns_detected.map(c => (
                      <th key={c} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.preview_rows.map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      {previewData.columns_detected.map(c => (
                        <td key={c} style={{ padding: '0.5rem 0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                          {String(row[c] || '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '1.25rem 1.75rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(21, 31, 56, 0.4)'
        }}>
          <button
            onClick={onCancel}
            disabled={isLoading}
            style={{
              padding: '0.6rem 1.25rem',
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              borderRadius: '10px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <button
            onClick={handleRunScore}
            disabled={isLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.75rem',
              background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
              border: 'none',
              borderRadius: '10px',
              color: '#ffffff',
              fontSize: '0.92rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(6, 182, 212, 0.35)'
            }}
            className="card-lift"
          >
            {isLoading ? (
              <span>Scanning File...</span>
            ) : (
              <>
                <span>Start Risk Scan</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SchemaMappingModal;
