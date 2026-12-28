import React from 'react';
import {
  Pencil,
  Trash2,
  Calendar,
  FileText,
  Smartphone,
  Banknote,
  HelpCircle,
  Tag,
  StickyNote,
} from 'lucide-react';
import { formatINR } from '../utils/currency';
import { formatDisplayDate, formatDisplayTime } from '../utils/date';
import { formatPaymentMethod } from '../utils/paymentMethod';
import { formatCategory, getTransactionType } from '../utils/transactionMeta';

export const ExpenseTable = ({
  expenses = [],
  onEdit,
  onDelete,
  emptyMessage = 'No transactions found matching the criteria.',
}) => {
  if (!expenses || expenses.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <FileText size={26} />
        </div>
        <h4 className="empty-state-title">No Transactions Recorded</h4>
        <p className="empty-state-text">{emptyMessage}</p>
      </div>
    );
  }

  const renderPaymentMethodBadge = (paymentMethod) => {
    if (paymentMethod === 'GPAY_UPI') {
      return (
        <span className="badge badge-gpay" title="Paid via GPay / UPI">
          <Smartphone size={12} />
          <span>GPay / UPI</span>
        </span>
      );
    }
    if (paymentMethod === 'CASH') {
      return (
        <span className="badge badge-cash" title="Paid via Cash">
          <Banknote size={12} />
          <span>Cash</span>
        </span>
      );
    }
    return (
      <span
        className="badge badge-muted"
        title="Payment method not specified (historical record)"
        style={{ fontStyle: 'italic', fontWeight: 500 }}
      >
        <HelpCircle size={12} />
        <span>{formatPaymentMethod(paymentMethod)}</span>
      </span>
    );
  };

  const renderAmount = (expense) => {
    const isIncome = getTransactionType(expense) === 'INCOME';
    return (
      <span
        className="amount-cell"
        style={{ color: isIncome ? 'var(--success)' : 'var(--text-main)' }}
      >
        {isIncome ? `+ ${formatINR(expense.amount)}` : formatINR(expense.amount)}
      </span>
    );
  };

  return (
    <>
      {/* Desktop Table View */}
      <div className="table-container expense-table-desktop">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '135px' }}>Date</th>
              <th>Description</th>
              <th style={{ width: '145px' }}>Category</th>
              <th style={{ width: '140px' }}>Method</th>
              <th style={{ textAlign: 'right', width: '145px' }}>Amount</th>
              <th style={{ textAlign: 'center', width: '95px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                    <Calendar size={14} color="var(--text-muted)" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                        {formatDisplayDate(expense.date)}
                      </span>
                      {expense.transactionTime && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatDisplayTime(expense.transactionTime)}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                      {expense.description}
                    </span>
                    {expense.notes && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                        }}
                        title={expense.notes}
                      >
                        <StickyNote size={11} />
                        <span>{expense.notes}</span>
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span className="badge badge-indigo">
                    <Tag size={11} />
                    <span>{formatCategory(expense.category)}</span>
                  </span>
                </td>
                <td>{renderPaymentMethodBadge(expense.paymentMethod)}</td>
                <td style={{ textAlign: 'right' }}>{renderAmount(expense)}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
                    <button
                      onClick={() => onEdit(expense)}
                      className="btn-icon"
                      title="Edit Transaction"
                      aria-label={`Edit ${expense.description}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => onDelete(expense)}
                      className="btn-icon danger"
                      title="Delete Transaction"
                      aria-label={`Delete ${expense.description}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (shown below 640px) */}
      <div className="expense-cards-mobile" role="list" aria-label="Transactions list">
        {expenses.map((expense) => (
          <div key={expense.id} className="expense-mobile-card" role="listitem">
            <div className="expense-mobile-header">
              <div style={{ minWidth: 0 }}>
                <span className="expense-mobile-desc">{expense.description}</span>
                {expense.notes && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {expense.notes}
                  </div>
                )}
              </div>
              <span className="expense-mobile-amount">{renderAmount(expense)}</span>
            </div>

            <div className="expense-mobile-meta">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calendar size={13} color="var(--text-muted)" />
                <span style={{ fontWeight: 600 }}>
                  {formatDisplayDate(expense.date)}
                  {expense.transactionTime ? ` • ${formatDisplayTime(expense.transactionTime)}` : ''}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span className="badge badge-indigo">
                  <Tag size={11} />
                  <span>{formatCategory(expense.category)}</span>
                </span>
                {renderPaymentMethodBadge(expense.paymentMethod)}
              </div>
            </div>

            <div className="expense-mobile-actions">
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', gap: '0.35rem', minHeight: '36px' }}
                onClick={() => onEdit(expense)}
                aria-label={`Edit ${expense.description}`}
              >
                <Pencil size={13} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{
                  padding: '0.4rem 0.75rem',
                  fontSize: '0.8rem',
                  gap: '0.35rem',
                  minHeight: '36px',
                  color: 'var(--danger)',
                  borderColor: 'var(--danger-border)',
                }}
                onClick={() => onDelete(expense)}
                aria-label={`Delete ${expense.description}`}
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default ExpenseTable;
