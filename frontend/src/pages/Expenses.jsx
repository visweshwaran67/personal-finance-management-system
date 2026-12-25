import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Download,
} from 'lucide-react';
import { expenseApi } from '../api/expenseApi';
import ExpenseTable from '../components/ExpenseTable';
import ExpenseFormModal from '../components/ExpenseFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/SkeletonLoader';
import Toast from '../components/Toast';
import { formatINR } from '../utils/currency';
import {
  ALL_CATEGORIES,
  getTransactionType,
  exportTransactionsToCsv,
} from '../utils/transactionMeta';

export const Expenses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Filters and Sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('date-desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals & Action States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Delete State
  const [deleteExpenseItem, setDeleteExpenseItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast State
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
      setFetchError(err.normalizedMessage || 'Failed to load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Open Add Modal if navigated with ?add=1
  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setSelectedExpense(null);
      setModalError(null);
      setIsModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Filtered & Sorted list
  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(
        (item) =>
          (item.description || '').toLowerCase().includes(term) ||
          (item.notes || '').toLowerCase().includes(term)
      );
    }

    if (typeFilter !== 'ALL') {
      result = result.filter((item) => getTransactionType(item) === typeFilter);
    }

    if (categoryFilter !== 'ALL') {
      result = result.filter((item) => (item.category || 'OTHER') === categoryFilter);
    }

    if (startDate) {
      result = result.filter((item) => item.date && item.date >= startDate);
    }

    if (endDate) {
      result = result.filter((item) => item.date && item.date <= endDate);
    }

    if (paymentMethodFilter && paymentMethodFilter !== 'ALL') {
      result = result.filter((item) => item.paymentMethod === paymentMethodFilter);
    }

    result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        const diff = new Date(b.date || 0) - new Date(a.date || 0);
        return diff !== 0 ? diff : (b.id || 0) - (a.id || 0);
      }
      if (sortBy === 'date-asc') {
        const diff = new Date(a.date || 0) - new Date(b.date || 0);
        return diff !== 0 ? diff : (a.id || 0) - (b.id || 0);
      }
      if (sortBy === 'amount-desc') {
        return (Number(b.amount) || 0) - (Number(a.amount) || 0);
      }
      if (sortBy === 'amount-asc') {
        return (Number(a.amount) || 0) - (Number(b.amount) || 0);
      }
      return 0;
    });

    return result;
  }, [expenses, searchTerm, typeFilter, categoryFilter, startDate, endDate, paymentMethodFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, typeFilter, categoryFilter, startDate, endDate, paymentMethodFilter, sortBy]);

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage) || 1;
  const paginatedExpenses = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredExpenses.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredExpenses, currentPage, itemsPerPage]);

  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredExpenses.forEach((item) => {
      const amt = Number(item.amount) || 0;
      if (getTransactionType(item) === 'INCOME') income += amt;
      else expense += amt;
    });
    return { income, expense };
  }, [filteredExpenses]);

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

  const handleExportCsv = () => {
    if (filteredExpenses.length === 0) {
      showToast('No transactions available to export.', 'error');
      return;
    }
    exportTransactionsToCsv(filteredExpenses);
    showToast(`Exported ${filteredExpenses.length} transactions to CSV.`);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('ALL');
    setCategoryFilter('ALL');
    setStartDate('');
    setEndDate('');
    setPaymentMethodFilter('ALL');
    setSortBy('date-desc');
  };

  const hasActiveFilters = Boolean(
    searchTerm ||
    typeFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    startDate ||
    endDate ||
    paymentMethodFilter !== 'ALL' ||
    sortBy !== 'date-desc'
  );

  if (loading) {
    return <TableSkeleton />;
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

      {/* Header and Actions */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Transaction History</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
            <p className="section-subtitle" style={{ margin: 0 }}>
              Showing {filteredExpenses.length} of {expenses.length} total items
            </p>
            {filteredSummary.expense > 0 && (
              <span className="badge badge-indigo">
                Expenses: {formatINR(filteredSummary.expense)}
              </span>
            )}
            {filteredSummary.income > 0 && (
              <span className="badge badge-cash">
                Income: {formatINR(filteredSummary.income)}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={handleExportCsv}
            className="btn btn-secondary"
            title="Export filtered transactions to CSV"
            aria-label="Export to CSV"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={fetchExpenses}
            className="btn btn-secondary"
            title="Refresh data"
            aria-label="Refresh data"
          >
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => {
              setSelectedExpense(null);
              setModalError(null);
              setIsModalOpen(true);
            }}
            className="btn btn-primary"
          >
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

      {/* Filter and Search Controls Bar */}
      <div
        className="card"
        style={{
          padding: '1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '0.85rem',
            alignItems: 'center',
          }}
        >
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search description or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search transactions"
            />
          </div>

          {/* Type Filter */}
          <select
            className="form-control"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by transaction type"
          >
            <option value="ALL">All Types</option>
            <option value="EXPENSE">Expenses Only</option>
            <option value="INCOME">Income Only</option>
          </select>

          {/* Category Filter */}
          <select
            className="form-control"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="ALL">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>

          {/* Payment Method Filter */}
          <select
            className="form-control"
            value={paymentMethodFilter}
            onChange={(e) => setPaymentMethodFilter(e.target.value)}
            aria-label="Filter by payment method"
          >
            <option value="ALL">All Methods</option>
            <option value="GPAY_UPI">GPay / UPI</option>
            <option value="CASH">Cash</option>
          </select>

          {/* Start Date */}
          <input
            type="date"
            className="form-control"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="From date"
            aria-label="Filter from start date"
          />

          {/* End Date */}
          <input
            type="date"
            className="form-control"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="To date"
            aria-label="Filter up to end date"
          />

          {/* Sort */}
          <select
            className="form-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort transactions"
          >
            <option value="date-desc">Date (Newest First)</option>
            <option value="date-asc">Date (Oldest First)</option>
            <option value="amount-desc">Amount (High to Low)</option>
            <option value="amount-asc">Amount (Low to High)</option>
          </select>
        </div>

        {hasActiveFilters && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={clearFilters}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.8125rem',
                color: 'var(--danger)',
                fontWeight: 600,
              }}
              aria-label="Reset all filters"
            >
              <X size={14} />
              <span>Reset all filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Expense Table / Cards */}
      <ExpenseTable
        expenses={paginatedExpenses}
        onEdit={(item) => {
          setSelectedExpense(item);
          setModalError(null);
          setIsModalOpen(true);
        }}
        onDelete={(item) => setDeleteExpenseItem(item)}
        emptyMessage={
          hasActiveFilters
            ? 'No transactions matched your filter criteria. Try resetting filters.'
            : 'No transactions have been recorded yet. Click "Add Transaction" to get started!'
        }
      />

      {/* Pagination Controls */}
      {filteredExpenses.length > itemsPerPage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '1.5rem',
            padding: '0.5rem 0',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Showing {((currentPage - 1) * itemsPerPage) + 1}–{Math.min(currentPage * itemsPerPage, filteredExpenses.length)} of {filteredExpenses.length} transactions
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.825rem' }}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              aria-label="Previous Page"
            >
              <ChevronLeft size={15} />
              <span>Prev</span>
            </button>

            <span
              style={{
                fontSize: '0.825rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                padding: '0.35rem 0.65rem',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              {currentPage} / {totalPages}
            </span>

            <button
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.825rem' }}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              aria-label="Next Page"
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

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
        message="Are you sure you want to delete this transaction record? This action will permanently remove it from your account."
        itemDescription={deleteExpenseItem ? `${deleteExpenseItem.description} (${formatINR(deleteExpenseItem.amount)})` : ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteExpenseItem(null)}
        isConfirming={isDeleting}
        confirmButtonText="Delete"
      />
    </div>
  );
};

export default Expenses;
