import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { getNowDateTimeLocalString, toDateTimeLocalInput } from '../utils/date';
import { PAYMENT_METHODS, isValidPaymentMethod } from '../utils/paymentMethod';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  getTransactionType,
} from '../utils/transactionMeta';

export const ExpenseFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isSubmitting = false,
  serverError = null,
}) => {
  const [formData, setFormData] = useState({
    type: 'EXPENSE',
    category: 'FOOD',
    description: '',
    amount: '',
    dateTime: getNowDateTimeLocalString(),
    paymentMethod: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      const resolvedType = getTransactionType(initialData);
      const defaultCat = resolvedType === 'INCOME' ? 'SALARY' : 'OTHER';
      setFormData({
        type: resolvedType,
        category: initialData.category || (initialData.id ? defaultCat : 'FOOD'),
        description: initialData.description || '',
        amount: initialData.amount !== undefined ? String(initialData.amount) : '',
        dateTime: toDateTimeLocalInput(initialData),
        paymentMethod: initialData.paymentMethod || '',
        notes: initialData.notes || '',
      });
    } else {
      setFormData({
        type: 'EXPENSE',
        category: 'FOOD',
        description: '',
        amount: '',
        dateTime: getNowDateTimeLocalString(),
        paymentMethod: '',
        notes: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const categoryOptions =
    formData.type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const validCategories =
      nextType === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const isCurrentValid = validCategories.some((c) => c.value === formData.category);
    setFormData({
      ...formData,
      type: nextType,
      category: isCurrentValid
        ? formData.category
        : nextType === 'INCOME'
        ? 'SALARY'
        : 'FOOD',
    });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.description || !formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (formData.amount === '' || formData.amount === null || formData.amount === undefined) {
      newErrors.amount = 'Amount is required';
    } else {
      const num = Number(formData.amount);
      if (isNaN(num) || num <= 0) {
        newErrors.amount = 'Amount must be greater than zero';
      }
    }

    if (!formData.dateTime || !formData.dateTime.includes('T')) {
      newErrors.dateTime = 'Date and time are required';
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Please select a payment method';
    } else if (!isValidPaymentMethod(formData.paymentMethod)) {
      newErrors.paymentMethod = 'Please choose a valid payment method';
    }

    if (formData.notes && formData.notes.length > 500) {
      newErrors.notes = 'Notes cannot exceed 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const normalizedDateTime = formData.dateTime.slice(0, 16);
    const [datePart] = normalizedDateTime.split('T');

    onSubmit({
      type: formData.type,
      category: formData.category,
      description: formData.description.trim(),
      amount: Number(formData.amount),
      date: datePart,
      dateTime: normalizedDateTime,
      paymentMethod: formData.paymentMethod,
      notes: formData.notes.trim() || null,
    });
  };

  const isEditing = Boolean(initialData && initialData.id);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {isEditing ? 'Edit Transaction' : 'Add New Transaction'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn-icon"
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="modal-form">
          <div className="modal-body">
            {serverError && (
              <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} />
                <span>{serverError}</span>
              </div>
            )}

            {/* Transaction Type Toggle */}
            <div className="form-group">
              <span className="form-label">Transaction Type</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => handleTypeChange('EXPENSE')}
                  disabled={isSubmitting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    border: `2px solid ${formData.type === 'EXPENSE' ? 'var(--danger)' : 'var(--border-color)'}`,
                    backgroundColor: formData.type === 'EXPENSE' ? 'var(--danger-subtle)' : 'var(--bg-surface)',
                    color: formData.type === 'EXPENSE' ? 'var(--danger-text)' : 'var(--text-secondary)',
                  }}
                >
                  <ArrowUpCircle size={16} />
                  <span>Expense</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeChange('INCOME')}
                  disabled={isSubmitting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    border: `2px solid ${formData.type === 'INCOME' ? 'var(--success)' : 'var(--border-color)'}`,
                    backgroundColor: formData.type === 'INCOME' ? 'var(--success-subtle)' : 'var(--bg-surface)',
                    color: formData.type === 'INCOME' ? 'var(--success-text)' : 'var(--text-secondary)',
                  }}
                >
                  <ArrowDownCircle size={16} />
                  <span>Income</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="expense-desc">
                Description <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="expense-desc"
                type="text"
                className={`form-control ${errors.description ? 'error' : ''}`}
                placeholder={formData.type === 'INCOME' ? 'e.g. Monthly Salary, Freelance Payout' : 'e.g. Groceries, Electricity bill, Lunch'}
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (errors.description) setErrors({ ...errors, description: null });
                }}
                autoFocus
                disabled={isSubmitting}
              />
              {errors.description && <span className="form-error">{errors.description}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="expense-amount">
                  Amount (₹) <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span
                    style={{
                      position: 'absolute',
                      left: '0.85rem',
                      color: 'var(--text-muted)',
                      fontWeight: 600,
                    }}
                  >
                    ₹
                  </span>
                  <input
                    id="expense-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    style={{ paddingLeft: '2.1rem' }}
                    className={`form-control ${errors.amount ? 'error' : ''}`}
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => {
                      setFormData({ ...formData, amount: e.target.value });
                      if (errors.amount) setErrors({ ...errors, amount: null });
                    }}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.amount && <span className="form-error">{errors.amount}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expense-datetime">
                  Date & Time <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  id="expense-datetime"
                  type="datetime-local"
                  className={`form-control ${errors.dateTime ? 'error' : ''}`}
                  value={formData.dateTime}
                  onChange={(e) => {
                    setFormData({ ...formData, dateTime: e.target.value });
                    if (errors.dateTime) setErrors({ ...errors, dateTime: null });
                  }}
                  disabled={isSubmitting}
                />
                {errors.dateTime && <span className="form-error">{errors.dateTime}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="expense-category">
                  Category
                </label>
                <select
                  id="expense-category"
                  className="form-control"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  disabled={isSubmitting}
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expense-payment-method">
                  Payment Method <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <select
                  id="expense-payment-method"
                  className={`form-control ${errors.paymentMethod ? 'error' : ''}`}
                  value={formData.paymentMethod}
                  onChange={(e) => {
                    setFormData({ ...formData, paymentMethod: e.target.value });
                    if (errors.paymentMethod) setErrors({ ...errors, paymentMethod: null });
                  }}
                  disabled={isSubmitting}
                >
                  <option value="">-- Select --</option>
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm.value} value={pm.value}>
                      {pm.label}
                    </option>
                  ))}
                </select>
                {errors.paymentMethod && <span className="form-error">{errors.paymentMethod}</span>}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="expense-notes">
                Notes <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
              </label>
              <textarea
                id="expense-notes"
                rows={2}
                maxLength={500}
                className={`form-control ${errors.notes ? 'error' : ''}`}
                placeholder="Add any extra context or receipt notes..."
                value={formData.notes}
                onChange={(e) => {
                  setFormData({ ...formData, notes: e.target.value });
                  if (errors.notes) setErrors({ ...errors, notes: null });
                }}
                disabled={isSubmitting}
                style={{ resize: 'vertical', minHeight: '64px' }}
              />
              {errors.notes && <span className="form-error">{errors.notes}</span>}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Save Transaction'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseFormModal;
