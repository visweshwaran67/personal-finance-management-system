import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Wallet,
  CalendarDays,
  Award,
  Smartphone,
  Banknote,
  HelpCircle,
  RefreshCw,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';
import { expenseApi } from '../api/expenseApi';
import SummaryCard from '../components/SummaryCard';
import SpendingChart from '../components/SpendingChart';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';

function formatMonthLabel(yearMonth) {
  if (!yearMonth || !yearMonth.includes('-')) return yearMonth;
  const [y, m] = yearMonth.split('-');
  const date = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export const Analytics = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await expenseApi.getAllExpenses();
      setExpenses(Array.isArray(data) ? data : []);
    } catch (err) {
      setFetchError(err.normalizedMessage || 'Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const analytics = useMemo(() => {
    if (!expenses.length) {
      return {
        total: 0,
        monthlyAverage: 0,
        highest: null,
        activeMonths: 0,
        monthlyData: [],
        paymentBreakdown: [],
        topExpenses: [],
      };
    }

    const total = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    // Group by YYYY-MM
    const monthMap = new Map();
    expenses.forEach((item) => {
      if (item.date && item.date.length >= 7) {
        const ym = item.date.substring(0, 7);
        monthMap.set(ym, (monthMap.get(ym) || 0) + (Number(item.amount) || 0));
      }
    });

    const monthlyData = Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-8)
      .map(([ym, sum]) => ({
        ym,
        label: formatMonthLabel(ym),
        total: sum,
      }));

    const activeMonths = monthMap.size;
    const monthlyAverage = activeMonths > 0 ? total / activeMonths : 0;

    // Highest single expense
    const sortedByAmount = [...expenses].sort(
      (a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0)
    );
    const highest = sortedByAmount[0] || null;
    const topExpenses = sortedByAmount.slice(0, 5);

    // Payment method breakdown
    const methodTotals = {
      GPAY_UPI: { key: 'GPAY_UPI', label: 'GPay / UPI', total: 0, count: 0, color: '#0284C7', icon: Smartphone },
      CASH: { key: 'CASH', label: 'Cash', total: 0, count: 0, color: '#16A36A', icon: Banknote },
      UNSPECIFIED: { key: 'UNSPECIFIED', label: 'Not specified', total: 0, count: 0, color: '#667085', icon: HelpCircle },
    };

    expenses.forEach((item) => {
      const amt = Number(item.amount) || 0;
      if (item.paymentMethod === 'GPAY_UPI') {
        methodTotals.GPAY_UPI.total += amt;
        methodTotals.GPAY_UPI.count += 1;
      } else if (item.paymentMethod === 'CASH') {
        methodTotals.CASH.total += amt;
        methodTotals.CASH.count += 1;
      } else {
        methodTotals.UNSPECIFIED.total += amt;
        methodTotals.UNSPECIFIED.count += 1;
      }
    });

    const paymentBreakdown = Object.values(methodTotals)
      .filter((m) => m.count > 0 || m.key !== 'UNSPECIFIED')
      .map((m) => ({
        ...m,
        percent: total > 0 ? Math.round((m.total / total) * 100) : 0,
      }));

    return {
      total,
      monthlyAverage,
      highest,
      activeMonths,
      monthlyData,
      paymentBreakdown,
      topExpenses,
    };
  }, [expenses]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const maxMonthlyVal = Math.max(...analytics.monthlyData.map((d) => d.total), 100);

  return (
    <div>
      <div className="dashboard-welcome">
        <div>
          <h2 className="welcome-title">Spending Analytics</h2>
          <p className="welcome-subtitle">
            Real-time breakdown of monthly spending, payment methods, and top transactions.
          </p>
        </div>
        <div className="dashboard-actions">
          <button onClick={fetchExpenses} className="btn btn-secondary" aria-label="Refresh analytics">
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          <Link to="/expenses?add=1" className="btn btn-primary">
            <PlusCircle size={16} />
            <span>Add Expense</span>
          </Link>
        </div>
      </div>

      {fetchError && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <AlertCircle size={18} />
          <span>{fetchError}</span>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="summary-grid">
        <SummaryCard
          title="Total Recorded"
          value={formatINR(analytics.total)}
          subtext={`Across ${expenses.length} transactions`}
          icon={Wallet}
          color="indigo"
        />
        <SummaryCard
          title="Monthly Average"
          value={formatINR(analytics.monthlyAverage)}
          subtext={`Across ${analytics.activeMonths} active ${analytics.activeMonths === 1 ? 'month' : 'months'}`}
          icon={CalendarDays}
          color="blue"
        />
        <SummaryCard
          title="Highest Expense"
          value={analytics.highest ? formatINR(analytics.highest.amount) : '₹0.00'}
          subtext={analytics.highest ? analytics.highest.description : 'No expenses yet'}
          icon={Award}
          color="amber"
        />
        <SummaryCard
          title="Active Months"
          value={analytics.activeMonths}
          subtext="Months with recorded spend"
          icon={BarChart3}
          color="green"
        />
      </div>

      {expenses.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <BarChart3 size={28} />
            </div>
            <h4 className="empty-state-title">No Analytics Data Yet</h4>
            <p className="empty-state-text">
              Record your first expense to unlock monthly spending charts, payment method insights, and trend analytics.
            </p>
            <Link to="/expenses?add=1" className="btn btn-primary">
              <PlusCircle size={16} />
              <span>Add Your First Expense</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="analytics-grid">
            {/* Monthly Spending Bar Chart */}
            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Monthly Spending</h3>
                  <p className="section-subtitle">Total expenditure per calendar month</p>
                </div>
              </div>

              <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
                <svg
                  viewBox="0 0 540 240"
                  style={{ width: '100%', minWidth: '340px', height: 'auto', display: 'block' }}
                  role="img"
                  aria-label="Monthly spending bar chart"
                >
                  {[0, 0.5, 1].map((ratio, idx) => {
                    const y = 200 - ratio * 165;
                    const labelVal = formatINR(ratio * maxMonthlyVal);
                    return (
                      <g key={idx}>
                        <line
                          x1="70"
                          y1={y}
                          x2="520"
                          y2={y}
                          stroke="var(--border-color)"
                          strokeDasharray="4 4"
                        />
                        <text
                          x="62"
                          y={y + 4}
                          textAnchor="end"
                          fontSize="10"
                          fill="var(--text-light)"
                        >
                          {labelVal}
                        </text>
                      </g>
                    );
                  })}

                  {analytics.monthlyData.map((bar, idx) => {
                    const slotWidth = 440 / analytics.monthlyData.length;
                    const barWidth = Math.min(38, slotWidth * 0.55);
                    const x = 75 + idx * slotWidth + (slotWidth - barWidth) / 2;
                    const barHeight = Math.max(4, (bar.total / maxMonthlyVal) * 165);
                    const y = 200 - barHeight;
                    const isHovered = hoveredBar?.ym === bar.ym;

                    return (
                      <g key={bar.ym}>
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx="6"
                          fill={isHovered ? '#5249F5' : '#635BFF'}
                          style={{ cursor: 'pointer', transition: 'fill 150ms ease' }}
                          onMouseEnter={() => setHoveredBar(bar)}
                          onMouseLeave={() => setHoveredBar(null)}
                        />
                        <text
                          x={x + barWidth / 2}
                          y="222"
                          textAnchor="middle"
                          fontSize="10.5"
                          fill="var(--text-muted)"
                          fontWeight="500"
                        >
                          {bar.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {hoveredBar && (
                  <div
                    style={{
                      marginTop: '0.5rem',
                      padding: '0.45rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-subtle)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      fontSize: '0.825rem',
                    }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{hoveredBar.label}:</span>
                    <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{formatINR(hoveredBar.total)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Method Breakdown */}
            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Payment Method Split</h3>
                  <p className="section-subtitle">Share of spending by payment method</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
                {analytics.paymentBreakdown.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                          <Icon size={16} color={item.color} />
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                            {item.label}
                          </span>
                          <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                            ({item.count} {item.count === 1 ? 'item' : 'items'})
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
                            {formatINR(item.total)}
                          </span>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                            {item.percent}%
                          </span>
                        </div>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Daily Spending Trend */}
          <SpendingChart expenses={expenses} />

          {/* Top 5 Highest Expenses */}
          <div className="card" style={{ marginTop: '1.75rem' }}>
            <div className="section-header">
              <div>
                <h3 className="section-title">Top 5 Highest Expenses</h3>
                <p className="section-subtitle">Largest individual transactions recorded</p>
              </div>
              <Link to="/expenses" className="btn btn-secondary" style={{ fontSize: '0.8125rem' }}>
                View All Transactions
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analytics.topExpenses.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-surface-hover)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--primary-subtle)',
                        color: 'var(--primary-text)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.description}
                      </div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                        {formatDisplayDate(item.date)}
                      </div>
                    </div>
                  </div>
                  <div className="amount-cell" style={{ fontSize: '1rem', whiteSpace: 'nowrap' }}>
                    {formatINR(item.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
