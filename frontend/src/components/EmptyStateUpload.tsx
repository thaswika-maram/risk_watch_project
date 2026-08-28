import React, { useRef, useState, useEffect } from 'react';
import { 
  UploadCloud, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck,
  Zap,
  Layers,
  Search,
  Radio,
  FileSpreadsheet,
  ArrowRight
} from 'lucide-react';
import { getSampleDatasets, fetchSampleFileBlob } from '../services/api';
import type { SampleDataset } from '../types/api';

interface EmptyStateUploadProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

export const EmptyStateUpload: React.FC<EmptyStateUploadProps> = ({
  onFileSelected,
  isLoading,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [uploadStep, setUploadStep] = useState<number>(0);
  const [sampleDatasets, setSampleDatasets] = useState<SampleDataset[]>([]);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);

  // Fetch pre-configured sample datasets
  useEffect(() => {
    getSampleDatasets()
      .then(samples => setSampleDatasets(samples))
      .catch(() => {
        // Fallback default sample datasets
        setSampleDatasets([
          {
            id: "standard_bank",
            name: "Banking Transactions",
            filename: "standard_bank_transactions.csv",
            description: "500 realistic bank transactions with typical spending and suspicious spikes.",
            format: "CSV",
            rows: 500
          },
          {
            id: "messy_fintech",
            name: "Online Store Sales (Custom Columns)",
            filename: "messy_fintech_export.csv",
            description: "380 sales records with custom column names to test auto-detection.",
            format: "CSV",
            rows: 380
          },
          {
            id: "held_out_test_set",
            name: "Held-Out Labeled Test Set (1,000 txns)",
            filename: "riskwatch_held_out_test_set.csv",
            description: "1,000-row benchmark dataset with is_fraud ground truth for measured precision & recall validation.",
            format: "CSV",
            rows: 1000
          }
        ]);
      });
  }, []);

  // Multi-step upload status animation
  useEffect(() => {
    let timer: any;
    if (isLoading) {
      setUploadStep(1);
      timer = setTimeout(() => {
        setUploadStep(2);
      }, 500);
    } else {
      setUploadStep(0);
    }
    return () => clearTimeout(timer);
  }, [isLoading]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setDropError(null);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.txt')) {
        setDropError('Please select a .csv file.');
        return;
      }
      onFileSelected(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDropError(null);
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.txt')) {
        setDropError('Please select a .csv file.');
        return;
      }
      onFileSelected(file);
    }
  };

  const handleLoadSample = async (sample: SampleDataset) => {
    setLoadingSample(sample.id);
    setDropError(null);
    try {
      const file = await fetchSampleFileBlob(sample.id, sample.filename);
      onFileSelected(file);
    } catch (err: any) {
      setDropError(err.message || 'Could not load sample file');
    } finally {
      setLoadingSample(null);
    }
  };

  return (
    <div style={{
      maxWidth: '980px',
      margin: '2.5rem auto 4rem auto',
      padding: '0 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      position: 'relative',
      zIndex: 10
    }}>
      {/* Hero Header */}
      <div style={{
        textAlign: 'center',
        padding: '1rem 1rem 0.5rem 1rem',
        position: 'relative'
      }} className="animate-entrance">
        {/* Simple badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.45rem 1.15rem',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          color: '#38bdf8',
          fontSize: '0.84rem',
          fontWeight: 700,
          marginBottom: '1.2rem',
          boxShadow: '0 0 20px rgba(6, 182, 212, 0.2)'
        }}>
          <Sparkles size={15} color="#06b6d4" />
          <span>Easy Risk Scanner & Fraud Finder</span>
        </div>

        <h1 style={{
          fontSize: '2.75rem',
          fontWeight: 900,
          letterSpacing: '-0.035em',
          marginBottom: '0.85rem',
          lineHeight: 1.2,
          color: '#ffffff'
        }}>
          Find Risk & Fraud in <br />
          <span className="gradient-text-cyan">Seconds, Not Hours</span>
        </h1>

        <p style={{
          fontSize: '1.05rem',
          color: 'var(--text-secondary)',
          maxWidth: '660px',
          margin: '0 auto',
          lineHeight: 1.6,
          fontWeight: 400
        }}>
          Upload any CSV file (bank statements, store orders, customer lists, or custom tables). 
          We automatically detect columns, highlight suspicious activity, and show you how much money you can protect.
        </p>
      </div>

      {/* Error Alert if any */}
      {dropError && (
        <div style={{
          padding: '1rem 1.5rem',
          borderRadius: '14px',
          background: 'rgba(244, 63, 94, 0.12)',
          border: '1px solid rgba(244, 63, 94, 0.35)',
          color: '#fda4af',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.92rem',
          boxShadow: '0 8px 24px rgba(244, 63, 94, 0.15)'
        }}>
          <AlertCircle size={20} color="#f43f5e" />
          <span>{dropError}</span>
        </div>
      )}

      {/* Drag & Drop Card */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: isDragOver ? '2px dashed #38bdf8' : '1px solid var(--border-card)',
          background: isDragOver ? 'rgba(6, 182, 212, 0.08)' : 'linear-gradient(180deg, rgba(20, 31, 56, 0.6) 0%, rgba(10, 16, 30, 0.8) 100%)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderRadius: '24px',
          padding: '4rem 2rem',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: isDragOver ? '0 0 50px rgba(6, 182, 212, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2)' : 'var(--shadow-floating)',
          position: 'relative',
          overflow: 'hidden'
        }}
        className="card-lift animate-entrance stagger-1"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
        />

        {/* Center Icon */}
        <div style={{
          width: '90px',
          height: '90px',
          margin: '0 auto 1.75rem auto',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            position: 'absolute',
            inset: -10,
            borderRadius: '50%',
            border: '1px dashed rgba(56, 189, 248, 0.35)',
            boxShadow: '0 0 25px rgba(6, 182, 212, 0.2)'
          }} className="animate-radar" />

          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.3) 0%, rgba(99, 102, 241, 0.3) 100%)',
            filter: 'blur(10px)',
            opacity: 0.8
          }} />

          <div style={{
            width: '74px',
            height: '74px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, #15223e 0%, #0d1527 100%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            position: 'relative',
            zIndex: 2
          }} className="animate-float-3d">
            {isLoading ? (
              <Radio size={32} color="#38bdf8" className="pulse-dot" />
            ) : (
              <UploadCloud size={34} color="#38bdf8" />
            )}
          </div>
        </div>

        {/* Text States */}
        {isLoading ? (
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>
              {uploadStep === 1 ? 'Reading CSV File...' : 'Auto-detecting Columns...'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Analyzing rows and calculating risk scores...
            </p>
            <div style={{ maxWidth: '360px', height: '6px', margin: '0 auto', background: '#1e293b', borderRadius: '999px', overflow: 'hidden' }}>
              <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
            </div>
          </div>
        ) : (
          <div>
            <h3 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.5rem', color: '#ffffff' }}>
              Drop your CSV file here, or <span style={{ color: '#38bdf8', textDecoration: 'underline', textUnderlineOffset: '4px' }}>browse files</span>
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem', maxWidth: '540px', margin: '0 auto 2rem auto' }}>
              Accepts <strong>any CSV file</strong>. Comma, semicolon, tab, or custom formats are detected automatically.
            </p>

            {/* Feature Pills */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)'
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(30, 41, 59, 0.7)', padding: '0.4rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border-card)' }}>
                <Search size={14} color="#06b6d4" /> Auto-Column Detection
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(30, 41, 59, 0.7)', padding: '0.4rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border-card)' }}>
                <Layers size={14} color="#818cf8" /> Accepts Any CSV Format
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(30, 41, 59, 0.7)', padding: '0.4rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border-card)' }}>
                <Zap size={14} color="#10b981" /> Instant Risk Scoring
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(30, 41, 59, 0.7)', padding: '0.4rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border-card)' }}>
                <CheckCircle2 size={14} color="#f59e0b" /> Plain English Explanations
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 1-Click Sample Dataset Buttons */}
      {sampleDatasets.length > 0 && (
        <div style={{
          background: 'linear-gradient(180deg, rgba(20, 31, 56, 0.5) 0%, rgba(10, 16, 30, 0.7) 100%)',
          border: '1px solid var(--border-card)',
          borderRadius: '18px',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }} className="animate-entrance stagger-2">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileSpreadsheet size={18} color="#38bdf8" />
              <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#ffffff' }}>
                Don't have a CSV file? Try with example data in 1 click:
              </h4>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Instant Demo
            </span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '0.85rem'
          }}>
            {sampleDatasets.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleLoadSample(sample)}
                disabled={Boolean(loadingSample) || isLoading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem 1.25rem',
                  borderRadius: '14px',
                  background: 'rgba(14, 21, 38, 0.85)',
                  border: '1px solid var(--border-subtle)',
                  color: '#f8fafc',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}
                className="card-lift"
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#38bdf8', marginBottom: '0.2rem' }}>
                    {sample.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {sample.description}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem', fontWeight: 600 }}>
                    {sample.rows} rows • {sample.format}
                  </div>
                </div>

                <div style={{
                  padding: '0.45rem',
                  borderRadius: '10px',
                  background: 'rgba(6, 182, 212, 0.15)',
                  color: '#38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginLeft: '0.75rem'
                }}>
                  {loadingSample === sample.id ? (
                    <Radio size={16} className="pulse-dot" />
                  ) : (
                    <ArrowRight size={16} />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Friendly Bottom Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(6, 182, 212, 0.04) 100%)',
        border: '1px solid rgba(16, 185, 129, 0.25)',
        borderRadius: '16px',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)'
      }} className="animate-entrance stagger-3">
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: 'rgba(16, 185, 129, 0.15)',
          color: '#10b981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          border: '1px solid rgba(16, 185, 129, 0.3)'
        }}>
          <ShieldCheck size={22} />
        </div>
        <div>
          <h5 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#6ee7b7', marginBottom: '0.2rem' }}>
            Safe & Simple Risk Intelligence
          </h5>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            RiskWatch scans transaction records to highlight unusual patterns and calculate risk scores. It helps you prioritize what to review, without automatically blocking transactions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmptyStateUpload;
