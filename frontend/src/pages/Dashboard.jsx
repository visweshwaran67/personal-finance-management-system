import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Receipt,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CalendarCheck,
  Calendar,
  PlusCircle,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { expenseApi } from '../api/expenseApi';
import { useAuth } from '../context/AuthContext';
import SummaryCard from '../components/SummaryCard';
import SpendingChart from '../components/SpendingChart';
import ExpenseTable from '../components/ExpenseTable';
import ExpenseFormModal from '../components/ExpenseFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import Toast from '../components/Toast';
import { formatINR } from '../utils/currency';
import {
  formatDisplayDate,
  compareExpensesByDateDesc,
  getTodayString,
  isToday,
  getCurrentMonthName,
  getCurrentYearMonth,
} from '../utils/date';
import { getTransactionType } from '../utils/transactionMeta';

export const Dashboard = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Selected date for date-wise expense tracking (defaults to today's local date)
  const [selectedDate, setSelectedDate] = useState(() => getTodayString());

  // Modal and action states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Delete dialog state
  const [deleteExpenseItem, setDeleteExpenseItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await expenseApi.getAllExpenses();
      setExpenses(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err.normalizedMessage || 'Failed to load financial records. Please try again.';
      setFetchError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Separate expense-only records for spending chart & daily expense tracker
  const expenseOnlyRecords = useMemo(
    () => expenses.filter((item) => getTransactionType(item) === 'EXPENSE'),
    [expenses]
  );

  // Compute Summary Card Metrics based strictly on actual backend data
  const summaryMetrics = useMemo(() => {
    const currentYearMonth = getCurrentYearMonth();
    const monthName = getCurrentMonthName();

    let totalIncome = 0;
    let totalExpenses = 0;
    let monthIncome = 0;
    let monthExpenses = 0;

    expenses.forEach((item) => {
      const amt = Number(item.amount) || 0;
      const isIncome = getTransactionType(item) === 'INCOME';
      const isThisMonth = Boolean(item.date && item.date.startsWith(currentYearMonth));

      if (isIncome) {
        totalIncome += amt;
        if (isThisMonth) monthIncome += amt;
      } else {
        totalExpenses += amt;
        if (isThisMonth) monthExpenses += amt;
      }
    });

    const totalBalance = totalIncome - totalExpenses;
    const monthlySavings = monthIncome - monthExpenses;
    const savingsRate =
      monthIncome > 0 ? Math.round((monthlySavings / monthIncome) * 100) : null;

    return {
      totalBalance: formatINR(totalBalance),
      balanceSub: `${expenses.length} total ${expenses.length === 1 ? 'transaction' : 'transactions'}`,
      totalIncome: formatINR(totalIncome),
      incomeSub: `${monthName}: ${formatINR(monthIncome)}`,
      totalExpenses: formatINR(totalExpenses),
      expenseSub: `${monthName}: ${formatINR(monthExpenses)}`,
      monthlySavings: formatINR(monthlySavings),
      savingsSub:
        savingsRate !== null
          ? `${savingsRate}% savings rate (${monthName})`
          : `${monthName} net cashflow`,
    };
  }, [expenses]);

  // Derived Date-Wise Calculations (for expenses on selected date)
  const isSelectedDateToday = isToday(selectedDate);
  const selectedDateFormatted = formatDisplayDate(selectedDate);
  const selectedDateHeaderDisplay = isSelectedDateToday
    ? `Today, ${selectedDateFormatted}`
    : selectedDateFormatted;

  const selectedDateExpenses = useMemo(() => {
    return expenseOnlyRecords
      .filter((item) => item.date === selectedDate)
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [expenseOnlyRecords, selectedDate]);

  const selectedDateTotal = useMemo(() => {
    return selectedDateExpenses.reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0
    );
  }, [selectedDateExpenses]);

  // Recent 5 transactions (both income and expense) sorted by date descending
  const recentTransactions = useMemo(() => {
    return [...expenses].sort(compareExpensesByDateDesc).slice(0, 5);
  }, [expenses]);

  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    setModalError(null);
    try {
      if (selectedExpense && selectedExpense.id) {
        await expenseApi.updateExpense(selectedExpense.id, formData);
        showToast('Transaction updated successfully!');
      } else {
        await expenseApi.createExpense(formData);
        showToast('Transaction saved successfully!');
      }
      setIsModalOpen(false);
      setSelectedExpense(null);
      await fetchExpenses();
    } catch (err) {
      setModalError(err.normalizedMessage || 'Failed to save transaction. Please check input values.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteExpenseItem) return;
    setIsDeleting(true);
    try {
      await expenseApi.deleteExpense(deleteExpenseItem.id);
      showToast('Transaction deleted successfully!');
      setDeleteExpenseItem(null);
      await fetchExpenses();
    } catch (err) {
      showToast(err.normalizedMessage || 'Failed to delete transaction.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const openAddModal = () => {
    setSelectedExpense(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openAddModalForDate = (date) => {
    setSelectedExpense({ date, type: 'EXPENSE' });
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (expense) => {
    setSelectedExpense(expense);
    setModalError(null);
    setIsModalOpen(true);
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div>
      {toast && (
        <div className="toast-container">
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}

      {/* Top Welcome & Action Bar */}
      <div className="dashboard-welcome">
        <div>
          <h2 className="welcome-title">Welcome back, {user?.username || 'User'}</h2>
          <p className="welcome-subtitle">Real-time financial overview from your recorded transactions.</p>
        </div>
        <div className="dashboard-actions">
          <button
            onClick={fetchExpenses}
            className="btn btn-secondary"
            title="Refresh dashboard data"
            aria-label="Refresh dashboard data"
          >
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          <button onClick={openAddModal} className="btn btn-primary">
            <PlusCircle size={16} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {fetchError && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <AlertCircle size={18} />
          <span>{fetchError}</span>
        </div>
      )}

      {/* 4 Financial Summary Cards */}
      <div className="summary-grid">
        <SummaryCard
          title="Net Balance"
          value={summaryMetrics.totalBalance}
          subtext={summaryMetrics.balanceSub}
          icon={Wallet}
          color="indigo"
        />

        <SummaryCard
          title="Total Income"
          value={summaryMetrics.totalIncome}
          subtext={summaryMetrics.incomeSub}
          icon={TrendingUp}
          color="green"
        />

        <SummaryCard
          title="Total Expenses"
          value={summaryMetrics.totalExpenses}
          subtext={summaryMetrics.expenseSub}
          icon={TrendingDown}
          color="amber"
        />

        <SummaryCard
          title="Monthly Savings"
          value={summaryMetrics.monthlySavings}
          subtext={summaryMetrics.savingsSub}
          icon={PiggyBank}
          color="blue"
        />
      </div>

      {/* Date-Wise Expense Tracking Section */}
      <div className="date-wise-wrapper">
        <div className="section-header">
          <div>
            <h3 className="section-title">
              {isSelectedDateToday ? "Today's Expenses" : `Expenses for ${selectedDateFormatted}`}
            </h3>
            <p className="section-subtitle">
              {isSelectedDateToday
                ? `Today, ${selectedDateFormatted}`
                : `Showing expenses recorded on ${selectedDateFormatted}`}
            </p>
          </div>

          <div className="date-wise-controls">
            <div className="date-wise-input-group" title="Choose a date to track expenses">
              <Calendar size={15} color="var(--text-muted)" />
              <input
                type="date"
                className="date-wise-date-input"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                aria-label="Filter expenses by date"
              />
            </div>

            <button
              type="button"
              className={`btn ${isSelectedDateToday ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.45rem 0.95rem', fontSize: '0.825rem' }}
              onClick={() => setSelectedDate(getTodayString())}
              title="Return to today's date"
            >
              Today
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.95rem', fontSize: '0.825rem' }}
              onClick={() => openAddModalForDate(selectedDate)}
              title={`Add new expense for ${selectedDateFormatted}`}
            >
              <PlusCircle size={14} />
              <span>Add for Date</span>
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Layout: Expense List & Total for Selected Day */}
        <div className="date-wise-container">
          <div className="date-wise-list">
            {selectedDateExpenses.length === 0 ? (
              <div
                className="empty-state"
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '2.5rem 1.5rem',
                }}
              >
                <div className="empty-state-icon">
                  <Calendar size={26} />
                </div>
                <h4 className="empty-state-title">No expenses recorded for this date</h4>
                <p className="empty-state-text">
                  No expenses were logged for <strong>{selectedDateHeaderDisplay}</strong>. You can record a new transaction or view today's expenses.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={() => openAddModalForDate(selectedDate)}
                    className="btn btn-primary"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <PlusCircle size={14} />
                    <span>Add Expense for {selectedDateFormatted}</span>
                  </button>
                  {!isSelectedDateToday && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(getTodayString())}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem' }}
                    >
                      Return to Today's Expenses
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <ExpenseTable
                expenses={selectedDateExpenses}
                onEdit={openEditModal}
                onDelete={(item) => setDeleteExpenseItem(item)}
              />
            )}
          </div>

          <div className="date-wise-summary">
            <div className="date-wise-summary-card">
              <div className="date-wise-summary-top">
                <div>
                  <span className="summary-card-title">Total for Selected Day</span>
                  <div className="date-wise-amount">{formatINR(selectedDateTotal)}</div>
                </div>
                <div className="summary-card-icon indigo">
                  <CalendarCheck size={20} />
                </div>
              </div>

              <div className="date-wise-meta">
                <div className="date-wise-meta-row">
                  <span className="date-wise-meta-label">
                    <Calendar size={14} />
                    <span>Selected Date</span>
                  </span>
                  <span className="date-wise-meta-value">{selectedDateHeaderDisplay}</span>
                </div>

                <div className="date-wise-meta-row">
                  <span className="date-wise-meta-label">
                    <Receipt size={14} />
                    <span>Expenses</span>
                  </span>
                  <span className="date-wise-meta-value">
                    {selectedDateExpenses.length} {selectedDateExpenses.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', fontSize: '0.85rem', marginTop: '0.25rem' }}
                onClick={() => openAddModalForDate(selectedDate)}
              >
                <PlusCircle size={14} />
                <span>Add Expense for Date</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Spending Over Time Visualization */}
      <SpendingChart expenses={expenseOnlyRecords} />

      {/* Recent Transactions Section */}
      <div style={{ marginTop: '2.25rem' }}>
        <div className="section-header">
          <div>
            <h3 className="section-title">Recent Transactions</h3>
            <p className="section-subtitle">Your latest 5 recorded activities</p>
          </div>
          {expenses.length > 5 && (
            <Link
              to="/expenses"
              className="btn btn-secondary"
              style={{ fontSize: '0.8125rem', padding: '0.45rem 0.9rem', gap: '0.4rem' }}
            >
              <span>View All Transactions</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        <ExpenseTable
          expenses={recentTransactions}
          onEdit={openEditModal}
          onDelete={(item) => setDeleteExpenseItem(item)}
          emptyMessage="No recent transactions to display. Click 'Add Transaction' above to log your first entry."
        />
      </div>

      <ExpenseFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedExpense(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={selectedExpense}
        isSubmitting={isSubmitting}
        serverError={modalError}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteExpenseItem)}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction record? This will permanently remove it from your account and update your dashboard totals."
        itemDescription={deleteExpenseItem ? `${deleteExpenseItem.description} (${formatINR(deleteExpenseItem.amount)})` : ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteExpenseItem(null)}
        isConfirming={isDeleting}
        confirmButtonText="Delete"
      />
    </div>
  );
};

export default Dashboard;
