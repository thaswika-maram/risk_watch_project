import React, { useState } from 'react';
import { X, Play, Cpu, RefreshCw } from 'lucide-react';
import type { ScoreResult, SingleTransactionInput } from '../types/api';
import { scoreSingleTransaction } from '../services/api';

interface SingleScoreSandboxProps {
  onClose: () => void;
  onSelectResult?: (result: ScoreResult) => void;
}

export const SingleScoreSandbox: React.FC<SingleScoreSandboxProps> = ({ onClose, onSelectResult: _onSelectResult }) => {
  const [formData, setFormData] = useState<SingleTransactionInput>({
    transaction_id: 'TXN_TEST_001',
    timestamp: '2026-08-25 02:45:00',
    amount: 1450.00,
    merchant: 'Crypto Exchange',
    category: 'Cryptocurrency',
    payment_method: 'Crypto',
    location: 'Offshore',
    user_id: 'USER_01',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    {
      name: '🚨 Suspicious Offshore Crypto Transfer',
      data: {
        transaction_id: 'TXN_ALERT_01',
        timestamp: '2026-08-25 03:15:00',
        amount: 2800.00,
        merchant: 'Binance Crypto OTC',
        category: 'Cryptocurrency',
        payment_method: 'Crypto',
        location: 'Offshore',
        user_id: 'USR_ATTACK_01'
      }
    },
    {
      name: '💳 Automated Bot Card-Testing (₹1.85)',
      data: {
        transaction_id: 'TXN_TEST_02',
        timestamp: '2026-08-25 01:20:00',
        amount: 1.85,
        merchant: 'Walmart Online',
        category: 'Retail',
        payment_method: 'Virtual Card',
        location: 'Anonymous Proxy',
        user_id: 'USR_BOT_99'
      }
    },
    {
      name: '🛒 Regular Grocery Shopping (₹86.40)',
      data: {
        transaction_id: 'TXN_SAFE_03',
        timestamp: '2026-08-25 14:30:00',
        amount: 86.40,
        merchant: 'Whole Foods Market',
        category: 'Groceries',
        payment_method: 'Credit Card',
        location: 'Domestic',
        user_id: 'USR_LEGIT_42'
      }
    }
  ];

  const handleRunScore = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await scoreSingleTransaction(formData);
      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Failed to score transaction');
    } finally {
      setIsLoading(false);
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
        maxWidth: '820px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(129, 140, 248, 0.15)',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              padding: '0.4rem',
              borderRadius: '8px',
              background: 'rgba(129, 140, 248, 0.15)',
              color: '#818cf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Cpu size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                Quick Single Transaction Checker
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Test any transaction details in seconds to see its risk score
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
          {error && (
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: 'rgba(244, 63, 94, 0.15)',
              color: '#fda4af',
              fontSize: '0.85rem'
            }}>
              {error}
            </div>
          )}

          {/* Quick Presets */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
              Quick 1-Click Examples:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setFormData(p.data);
                    setResult(null);
                  }}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '8px',
                    background: 'rgba(30, 41, 59, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleRunScore} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Amount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  background: '#080c14',
                  border: '1px solid var(--border-active)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Date & Time
              </label>
              <input
                type="text"
                value={formData.timestamp}
                onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  background: '#080c14',
                  border: '1px solid var(--border-active)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Merchant / Store
              </label>
              <input
                type="text"
                value={formData.merchant}
                onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  background: '#080c14',
                  border: '1px solid var(--border-active)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  background: '#080c14',
                  border: '1px solid var(--border-active)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              >
                <option value="Retail">Retail</option>
                <option value="Supermarket">Supermarket</option>
                <option value="Groceries">Groceries</option>
                <option value="Dining">Dining</option>
                <option value="Electronics">Electronics</option>
                <option value="Travel & Flight">Travel & Flight</option>
                <option value="Cryptocurrency">Cryptocurrency</option>
                <option value="Gambling">Gambling</option>
                <option value="Wire Transfer">Wire Transfer</option>
                <option value="Gift Cards">Gift Cards</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Payment Method
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  background: '#080c14',
                  border: '1px solid var(--border-active)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              >
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Apple Pay">Apple Pay</option>
                <option value="Google Pay">Google Pay</option>
                <option value="Crypto">Crypto</option>
                <option value="Wire Transfer">Wire Transfer</option>
                <option value="Virtual Card">Virtual Card</option>
                <option value="Prepaid Card">Prepaid Card</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Location
              </label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  background: '#080c14',
                  border: '1px solid var(--border-active)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              >
                <option value="Domestic">Domestic</option>
                <option value="US">US</option>
                <option value="UK">UK</option>
                <option value="CA">CA</option>
                <option value="EU">EU</option>
                <option value="Offshore">Offshore</option>
                <option value="Anonymous Proxy">Anonymous Proxy</option>
                <option value="VPN">VPN</option>
              </select>
            </div>

            <div style={{ gridColumn: '1 / -1', marginTop: '0.4rem' }}>
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.65rem',
                  background: 'linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)'
                }}
              >
                {isLoading ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
                <span>Calculate Risk Score</span>
              </button>
            </div>
          </form>

          {/* Results Display */}
          {result && (
            <div style={{
              background: 'rgba(14, 21, 38, 0.95)',
              border: '1px solid var(--border-active)',
              borderRadius: '14px',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Calculated Risk Score</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 900, color: result.is_flagged ? '#f43f5e' : '#10b981' }}>
                    {(result.fraud_score * 100).toFixed(0)}%
                  </div>
                </div>
                <span style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  background: result.risk_level === 'CRITICAL' ? 'rgba(244, 63, 94, 0.25)' : result.risk_level === 'HIGH' ? 'rgba(245, 158, 11, 0.25)' : result.risk_level === 'MEDIUM' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  color: result.risk_level === 'CRITICAL' ? '#fda4af' : result.risk_level === 'HIGH' ? '#fcd34d' : result.risk_level === 'MEDIUM' ? '#fef08a' : '#6ee7b7'
                }}>
                  {result.risk_level} RISK
                </span>
              </div>

              <p style={{ fontSize: '0.85rem', color: '#f8fafc', lineHeight: 1.5 }}>
                {result.explanation}
              </p>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  Risk Factor Breakdown:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {result.risk_factors.map((f, idx) => (
                    <div key={idx} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ color: f.impact === 'HIGH_RISK' ? '#f43f5e' : f.impact === 'MODERATE_RISK' ? '#f59e0b' : '#10b981' }}>•</span>
                      <strong>{f.feature}:</strong> {f.description}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleScoreSandbox;
