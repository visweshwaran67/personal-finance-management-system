import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  Smartphone,
  Banknote,
  HelpCircle,
  RefreshCw,
  AlertCircle,
  PlusCircle,
  Tag,
} from 'lucide-react';
import { expenseApi } from '../api/expenseApi';
import SummaryCard from '../components/SummaryCard';
import SpendingChart from '../components/SpendingChart';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import { formatCategory, getTransactionType } from '../utils/transactionMeta';

function formatMonthLabel(yearMonth) {
  if (!yearMonth || !yearMonth.includes('-')) return yearMonth;
  const [y, m] = yearMonth.split('-');
  const date = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export const Analytics = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await expenseApi.getAllExpenses();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      setFetchError(err.normalizedMessage || 'Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const expenseRecords = useMemo(
    () => transactions.filter((item) => getTransactionType(item) === 'EXPENSE'),
    [transactions]
  );

  const analytics = useMemo(() => {
    if (!transactions.length) {
      return {
        totalIncome: 0,
        totalExpenses: 0,
        monthlyAverageExpense: 0,
        highestExpense: null,
        monthlyData: [],
        categoryBreakdown: [],
        paymentBreakdown: [],
        topExpenses: [],
      };
    }

    let totalIncome = 0;
    let totalExpenses = 0;

    const monthMap = new Map();
    const categoryMap = new Map();

    transactions.forEach((item) => {
      const amt = Number(item.amount) || 0;
      const isIncome = getTransactionType(item) === 'INCOME';

      if (isIncome) {
        totalIncome += amt;
      } else {
        totalExpenses += amt;
        const cat = item.category || 'OTHER';
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + amt);
      }

      if (item.date && item.date.length >= 7) {
        const ym = item.date.substring(0, 7);
        const current = monthMap.get(ym) || { income: 0, expense: 0 };
        if (isIncome) current.income += amt;
        else current.expense += amt;
        monthMap.set(ym, current);
      }
    });

    const monthlyData = Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-8)
      .map(([ym, vals]) => ({
        ym,
        label: formatMonthLabel(ym),
        income: vals.income,
        expense: vals.expense,
      }));

    const activeExpenseMonths = monthlyData.filter((m) => m.expense > 0).length;
    const monthlyAverageExpense =
      activeExpenseMonths > 0 ? totalExpenses / activeExpenseMonths : 0;

    const sortedExpenses = [...expenseRecords].sort(
      (a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0)
    );
    const highestExpense = sortedExpenses[0] || null;
    const topExpenses = sortedExpenses.slice(0, 5);

    const categoryBreakdown = Array.from(categoryMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat, sum]) => ({
        key: cat,
        label: formatCategory(cat),
        total: sum,
        percent: totalExpenses > 0 ? Math.round((sum / totalExpenses) * 100) : 0,
      }));

    const methodTotals = {
      GPAY_UPI: { key: 'GPAY_UPI', label: 'GPay / UPI', total: 0, count: 0, color: '#0284C7', icon: Smartphone },
      CASH: { key: 'CASH', label: 'Cash', total: 0, count: 0, color: '#16A36A', icon: Banknote },
      UNSPECIFIED: { key: 'UNSPECIFIED', label: 'Not specified', total: 0, count: 0, color: '#667085', icon: HelpCircle },
    };

    expenseRecords.forEach((item) => {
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
        percent: totalExpenses > 0 ? Math.round((m.total / totalExpenses) * 100) : 0,
      }));

    return {
      totalIncome,
      totalExpenses,
      monthlyAverageExpense,
      highestExpense,
      monthlyData,
      categoryBreakdown,
      paymentBreakdown,
      topExpenses,
    };
  }, [transactions, expenseRecords]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const maxMonthlyVal = Math.max(
    ...analytics.monthlyData.map((d) => Math.max(d.income, d.expense)),
    100
  );

  return (
    <div>
      <div className="dashboard-welcome">
        <div>
          <h2 className="welcome-title">Financial Analytics</h2>
          <p className="welcome-subtitle">
            Real-time income vs. expense comparisons, category breakdown, and spending trends.
          </p>
        </div>
        <div className="dashboard-actions">
          <button onClick={fetchExpenses} className="btn btn-secondary" aria-label="Refresh analytics">
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          <Link to="/expenses?add=1" className="btn btn-primary">
            <PlusCircle size={16} />
            <span>Add Transaction</span>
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
          title="Total Income"
          value={formatINR(analytics.totalIncome)}
          subtext="All recorded income"
          icon={TrendingUp}
          color="green"
        />
        <SummaryCard
          title="Total Expenses"
          value={formatINR(analytics.totalExpenses)}
          subtext={`Across ${expenseRecords.length} expenses`}
          icon={TrendingDown}
          color="indigo"
        />
        <SummaryCard
          title="Avg Monthly Spend"
          value={formatINR(analytics.monthlyAverageExpense)}
          subtext="Per active spending month"
          icon={BarChart3}
          color="blue"
        />
        <SummaryCard
          title="Highest Expense"
          value={analytics.highestExpense ? formatINR(analytics.highestExpense.amount) : '₹0.00'}
          subtext={analytics.highestExpense ? analytics.highestExpense.description : 'No expenses yet'}
          icon={Award}
          color="amber"
        />
      </div>

      {transactions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <BarChart3 size={28} />
            </div>
            <h4 className="empty-state-title">No Analytics Data Yet</h4>
            <p className="empty-state-text">
              Record your first income or expense to unlock monthly comparison charts, category insights, and trend analytics.
            </p>
            <Link to="/expenses?add=1" className="btn btn-primary">
              <PlusCircle size={16} />
              <span>Add Your First Transaction</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="analytics-grid">
            {/* Monthly Income vs Expense Bar Chart */}
            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Monthly Income vs. Expenses</h3>
                  <p className="section-subtitle">Side-by-side comparison per month</p>
                </div>
                <div style={{ display: 'flex', gap: '0.85rem', fontSize: '0.75rem', fontWeight: 600 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#16A36A' }} />
                    Income
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#635BFF' }} />
                    Expenses
                  </span>
                </div>
              </div>

              <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
                <svg
                  viewBox="0 0 540 240"
                  style={{ width: '100%', minWidth: '340px', height: 'auto', display: 'block' }}
                  role="img"
                  aria-label="Monthly income versus expenses bar chart"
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
                    const barWidth = Math.min(20, slotWidth * 0.34);
                    const groupCenter = 75 + idx * slotWidth + slotWidth / 2;
                    const incH = bar.income > 0 ? Math.max(4, (bar.income / maxMonthlyVal) * 165) : 0;
                    const expH = bar.expense > 0 ? Math.max(4, (bar.expense / maxMonthlyVal) * 165) : 0;

                    return (
                      <g
                        key={bar.ym}
                        onMouseEnter={() => setHoveredBar(bar)}
                        onMouseLeave={() => setHoveredBar(null)}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={groupCenter - barWidth - 2}
                          y={200 - incH}
                          width={barWidth}
                          height={incH}
                          rx="4"
                          fill="#16A36A"
                        />
                        <rect
                          x={groupCenter + 2}
                          y={200 - expH}
                          width={barWidth}
                          height={expH}
                          rx="4"
                          fill="#635BFF"
                        />
                        <text
                          x={groupCenter}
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
                      gap: '0.85rem',
                      fontSize: '0.825rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>{hoveredBar.label}</span>
                    <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                      Income: {formatINR(hoveredBar.income)}
                    </span>
                    <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                      Expenses: {formatINR(hoveredBar.expense)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Category-Wise Expense Breakdown */}
            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Category Breakdown</h3>
                  <p className="section-subtitle">Where your expenses are going</p>
                </div>
              </div>

              {analytics.categoryBreakdown.length === 0 ? (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  No expense categories recorded yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {analytics.categoryBreakdown.slice(0, 6).map((cat) => (
                    <div key={cat.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '0.875rem' }}>
                          <Tag size={14} color="var(--primary)" />
                          <span>{cat.label}</span>
                        </span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                          {formatINR(cat.total)} <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>({cat.percent}%)</span>
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${cat.percent}%`, backgroundColor: 'var(--primary)' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Payment Method Split */}
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <div className="section-header">
              <div>
                <h3 className="section-title">Payment Method Split</h3>
                <p className="section-subtitle">Share of expenses by payment method</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
              {analytics.paymentBreakdown.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Icon size={16} color={item.color} />
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.label}</span>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '0.875rem', fontVariantNumeric: 'tabular-nums' }}>
                        {formatINR(item.total)} ({item.percent}%)
                      </span>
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

          {/* Daily Spending Trend */}
          <SpendingChart expenses={expenseRecords} />

          {/* Top 5 Highest Expenses */}
          {analytics.topExpenses.length > 0 && (
            <div className="card" style={{ marginTop: '1.75rem' }}>
              <div className="section-header">
                <div>
                  <h3 className="section-title">Top 5 Highest Expenses</h3>
                  <p className="section-subtitle">Largest individual expense transactions</p>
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
                          {formatDisplayDate(item.date)} • {formatCategory(item.category)}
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
          )}
        </>
      )}
    </div>
  );
};

export default Analytics;
