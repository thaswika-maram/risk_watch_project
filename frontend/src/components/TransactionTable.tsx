import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, ChevronRight } from 'lucide-react';
import type { ScoreResult } from '../types/api';

interface TransactionTableProps {
  transactions: ScoreResult[];
  onSelectTransaction: (txn: ScoreResult) => void;
}

type FilterTier = 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onSelectTransaction,
}) => {
  const [activeTier, setActiveTier] = useState<FilterTier>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'score' | 'amount' | 'time'>('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Counts by tier
  const tierCounts = useMemo(() => {
    const counts = { ALL: transactions.length, CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const t of transactions) {
      if (t.risk_level in counts) {
        counts[t.risk_level as keyof typeof counts]++;
      }
    }
    return counts;
  }, [transactions]);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    let list = transactions;

    if (activeTier !== 'ALL') {
      list = list.filter(t => t.risk_level === activeTier);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(t =>
        t.transaction_id.toLowerCase().includes(q) ||
        t.merchant.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.user_id.toLowerCase().includes(q)
      );
    }

    list = [...list].sort((a, b) => {
      let valA = 0;
      let valB = 0;
      if (sortBy === 'score') {
        valA = a.fraud_score;
        valB = b.fraud_score;
      } else if (sortBy === 'amount') {
        valA = a.amount;
        valB = b.amount;
      } else if (sortBy === 'time') {
        valA = new Date(a.timestamp).getTime() || 0;
        valB = new Date(b.timestamp).getTime() || 0;
      }
      return sortOrder === 'desc' ? valB - valA : valA - valB;
    });

    return list;
  }, [transactions, activeTier, searchTerm, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const paginatedList = filteredTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (col: 'score' | 'amount' | 'time') => {
    if (sortBy === col) {
      setSortOrder(prev => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'CRITICAL':
        return (
          <span style={{
            padding: '0.2rem 0.6rem',
            borderRadius: '6px',
            background: 'rgba(244, 63, 94, 0.2)',
            color: '#fda4af',
            border: '1px solid rgba(244, 63, 94, 0.4)',
            fontWeight: 800,
            fontSize: '0.74rem'
          }}>
            🚨 Critical
          </span>
        );
      case 'HIGH':
        return (
          <span style={{
            padding: '0.2rem 0.6rem',
            borderRadius: '6px',
            background: 'rgba(245, 158, 11, 0.2)',
            color: '#fcd34d',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            fontWeight: 800,
            fontSize: '0.74rem'
          }}>
            🟠 High Risk
          </span>
        );
      case 'MEDIUM':
        return (
          <span style={{
            padding: '0.2rem 0.6rem',
            borderRadius: '6px',
            background: 'rgba(234, 179, 8, 0.15)',
            color: '#fef08a',
            border: '1px solid rgba(234, 179, 8, 0.3)',
            fontWeight: 800,
            fontSize: '0.74rem'
          }}>
            🟡 Medium
          </span>
        );
      default:
        return (
          <span style={{
            padding: '0.2rem 0.6rem',
            borderRadius: '6px',
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#6ee7b7',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontWeight: 800,
            fontSize: '0.74rem'
          }}>
            🟢 Normal / Safe
          </span>
        );
    }
  };

  const getTierLabel = (tier: FilterTier) => {
    switch (tier) {
      case 'ALL': return 'All Records';
      case 'CRITICAL': return '🚨 Critical';
      case 'HIGH': return '🟠 High Risk';
      case 'MEDIUM': return '🟡 Medium Risk';
      case 'LOW': return '🟢 Safe';
    }
  };

  return (
    <div className="glass-panel card-lift" style={{ padding: '1.5rem', marginBottom: '2.5rem' }}>
      {/* Header & Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.25rem',
        marginBottom: '1.25rem'
      }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Scored Transactions List
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Showing {filteredTransactions.length} of {transactions.length} rows. Click any row to see why it was flagged.
          </p>
        </div>

        {/* Search input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          background: 'rgba(10, 16, 30, 0.85)',
          border: '1px solid var(--border-card)',
          borderRadius: '12px',
          padding: '0.5rem 0.9rem',
          width: '300px',
          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)'
        }}>
          <Search size={16} color="#64748b" />
          <input
            type="text"
            placeholder="Search by name, ID, location..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#f8fafc',
              fontSize: '0.84rem',
              outline: 'none',
              width: '100%',
              fontFamily: 'inherit'
            }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.5rem',
        marginBottom: '1.25rem',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '0.75rem'
      }}>
        {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as FilterTier[]).map((tier) => {
          const isActive = activeTier === tier;
          const count = tierCounts[tier];
          return (
            <button
              key={tier}
              onClick={() => {
                setActiveTier(tier);
                setCurrentPage(1);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                border: isActive ? '1px solid #06b6d4' : '1px solid var(--border-subtle)',
                background: isActive ? 'linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(99, 102, 241, 0.15) 100%)' : 'rgba(21, 31, 56, 0.4)',
                color: isActive ? '#38bdf8' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              className="card-lift"
            >
              <span>{getTierLabel(tier)}</span>
              <span style={{
                fontSize: '0.72rem',
                padding: '0.1rem 0.45rem',
                borderRadius: '999px',
                background: isActive ? '#06b6d4' : 'rgba(255, 255, 255, 0.08)',
                color: isActive ? '#05070d' : 'var(--text-muted)',
                fontWeight: 900
              }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', borderRadius: '14px', border: '1px solid var(--border-card)', background: 'rgba(8, 12, 22, 0.7)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(21, 31, 56, 0.8)', borderBottom: '1px solid var(--border-card)' }}>
              <th style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase' }}>ID</th>
              <th
                onClick={() => toggleSort('time')}
                style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>Date / Time</span>
                  <ArrowUpDown size={13} />
                </div>
              </th>
              <th style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase' }}>Merchant / Item</th>
              <th
                onClick={() => toggleSort('amount')}
                style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>Amount (₹)</span>
                  <ArrowUpDown size={13} />
                </div>
              </th>
              <th style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase' }}>Payment & Origin</th>
              <th
                onClick={() => toggleSort('score')}
                style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>Risk Level</span>
                  <ArrowUpDown size={13} />
                </div>
              </th>
              <th style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', textAlign: 'right' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {paginatedList.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No matching transactions found.
                </td>
              </tr>
            ) : (
              paginatedList.map((t) => (
                <tr
                  key={t.transaction_id}
                  onClick={() => onSelectTransaction(t)}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                    background: t.is_flagged ? 'rgba(244, 63, 94, 0.04)' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = t.is_flagged ? 'rgba(244, 63, 94, 0.04)' : 'transparent';
                  }}
                >
                  <td style={{ padding: '0.8rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: '#f8fafc' }}>
                    {t.transaction_id}
                  </td>
                  <td style={{ padding: '0.8rem 1rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    {t.timestamp || '—'}
                  </td>
                  <td style={{ padding: '0.8rem 1rem' }}>
                    <div style={{ fontWeight: 700, color: '#ffffff' }}>{t.merchant}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.category}</div>
                  </td>
                  <td style={{ padding: '0.8rem 1rem', fontWeight: 800, color: '#f8fafc', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                    ₹{t.amount.toFixed(2)}
                  </td>
                  <td style={{ padding: '0.8rem 1rem' }}>
                    <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{t.payment_method}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.location}</div>
                  </td>
                  <td style={{ padding: '0.8rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      {getTierBadge(t.risk_level)}
                      <span style={{ fontSize: '0.78rem', fontWeight: 900, fontFamily: 'monospace', color: '#f8fafc' }}>
                        {(t.fraud_score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>
                    <button
                      style={{
                        padding: '0.35rem 0.75rem',
                        background: 'rgba(21, 31, 56, 0.8)',
                        border: '1px solid var(--border-card)',
                        borderRadius: '8px',
                        color: '#38bdf8',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                      className="card-lift"
                    >
                      <span>Why Flagged?</span>
                      <ChevronRight size={13} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.25rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          <span>Page <strong>{currentPage}</strong> of {totalPages}</span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              style={{
                padding: '0.35rem 0.8rem',
                background: 'rgba(21, 31, 56, 0.7)',
                border: '1px solid var(--border-card)',
                borderRadius: '8px',
                color: currentPage === 1 ? '#475569' : '#f8fafc',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontWeight: 600
              }}
            >
              Previous
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              style={{
                padding: '0.35rem 0.8rem',
                background: 'rgba(21, 31, 56, 0.7)',
                border: '1px solid var(--border-card)',
                borderRadius: '8px',
                color: currentPage === totalPages ? '#475569' : '#f8fafc',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontWeight: 600
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionTable;
