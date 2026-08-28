import React from 'react';
import { X, ShieldAlert, ShieldCheck, User, Clock, IndianRupee, MapPin, CreditCard, ShoppingBag, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ScoreResult, RiskFactor } from '../types/api';

interface TransactionDetailModalProps {
  transaction: ScoreResult | null;
  onClose: () => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
}) => {
  if (!transaction) return null;

  const getImpactBadge = (impact: RiskFactor['impact']) => {
    switch (impact) {
      case 'HIGH_RISK':
        return (
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '0.15rem 0.5rem',
            borderRadius: '6px',
            background: 'rgba(244, 63, 94, 0.15)',
            color: '#fda4af',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            <AlertTriangle size={12} /> High Risk Factor
          </span>
        );
      case 'MODERATE_RISK':
        return (
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '0.15rem 0.5rem',
            borderRadius: '6px',
            background: 'rgba(245, 158, 11, 0.15)',
            color: '#fcd34d',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            <AlertTriangle size={12} /> Moderate Risk
          </span>
        );
      case 'PROTECTIVE':
        return (
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '0.15rem 0.5rem',
            borderRadius: '6px',
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#6ee7b7',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            <CheckCircle2 size={12} /> Normal / Safe Indicator
          </span>
        );
      default:
        return (
          <span style={{
            fontSize: '0.72rem',
            padding: '0.15rem 0.5rem',
            borderRadius: '6px',
            background: 'rgba(100, 116, 139, 0.15)',
            color: '#cbd5e1'
          }}>
            Neutral
          </span>
        );
    }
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
        maxWidth: '740px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(6, 182, 212, 0.15)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(21, 31, 56, 0.4)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              padding: '0.4rem',
              borderRadius: '8px',
              background: transaction.is_flagged ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              color: transaction.is_flagged ? '#f43f5e' : '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {transaction.is_flagged ? <ShieldAlert size={22} /> : <ShieldCheck size={22} />}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', fontFamily: 'monospace' }}>
                  {transaction.transaction_id}
                </h3>
                <span style={{
                  padding: '0.15rem 0.55rem',
                  borderRadius: '6px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  background: transaction.risk_level === 'CRITICAL' ? 'rgba(244, 63, 94, 0.25)' : transaction.risk_level === 'HIGH' ? 'rgba(245, 158, 11, 0.25)' : transaction.risk_level === 'MEDIUM' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  color: transaction.risk_level === 'CRITICAL' ? '#fda4af' : transaction.risk_level === 'HIGH' ? '#fcd34d' : transaction.risk_level === 'MEDIUM' ? '#fef08a' : '#6ee7b7'
                }}>
                  {transaction.risk_level} RISK ({(transaction.fraud_score * 100).toFixed(0)}%)
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Transaction Details & Reason Breakdown
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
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

        {/* Body */}
        <div style={{
          padding: '1.5rem 1.75rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          {/* Plain English Summary */}
          <div style={{
            background: transaction.is_flagged ? 'rgba(244, 63, 94, 0.08)' : 'rgba(16, 185, 129, 0.08)',
            border: transaction.is_flagged ? '1px solid rgba(244, 63, 94, 0.25)' : '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <Info size={18} color={transaction.is_flagged ? '#f43f5e' : '#10b981'} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: transaction.is_flagged ? '#fda4af' : '#6ee7b7', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                Summary
              </div>
              <p style={{ fontSize: '0.85rem', color: '#f8fafc', lineHeight: 1.5 }}>
                {transaction.explanation}
              </p>
            </div>
          </div>

          {/* Properties Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '0.75rem',
            background: 'rgba(14, 21, 38, 0.8)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '14px',
            padding: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <IndianRupee size={16} color="#38bdf8" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Amount</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', fontFamily: 'monospace' }}>
                  ₹{transaction.amount.toFixed(2)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingBag size={16} color="#38bdf8" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Merchant / Category</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>
                  {transaction.merchant} <span style={{ color: 'var(--text-muted)' }}>({transaction.category})</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} color="#38bdf8" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Date & Time</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {transaction.timestamp || 'Not recorded'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={16} color="#38bdf8" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Payment Type</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {transaction.payment_method}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} color="#38bdf8" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Location</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {transaction.location}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={16} color="#38bdf8" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>User / Account</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                  {transaction.user_id}
                </div>
              </div>
            </div>
          </div>

          {/* Why was this flagged? */}
          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.65rem' }}>
              Why was this flagged? (Reasons Breakdown)
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {transaction.risk_factors.map((factor, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(21, 31, 56, 0.4)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    padding: '0.75rem 1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.3rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                      {factor.feature}
                    </span>
                    {getImpactBadge(factor.impact)}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {factor.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailModal;
