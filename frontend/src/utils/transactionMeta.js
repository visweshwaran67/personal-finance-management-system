/**
 * Transaction type, category, and CSV export utilities.
 */

export const TRANSACTION_TYPES = [
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'INCOME', label: 'Income' },
];

export const EXPENSE_CATEGORIES = [
  { value: 'FOOD', label: 'Food & Dining' },
  { value: 'GROCERIES', label: 'Groceries' },
  { value: 'TRANSPORT', label: 'Transport' },
  { value: 'SHOPPING', label: 'Shopping' },
  { value: 'BILLS', label: 'Bills & Utilities' },
  { value: 'ENTERTAINMENT', label: 'Entertainment' },
  { value: 'HEALTH', label: 'Health & Medical' },
  { value: 'EDUCATION', label: 'Education' },
  { value: 'TRAVEL', label: 'Travel' },
  { value: 'OTHER', label: 'Other' },
];

export const INCOME_CATEGORIES = [
  { value: 'SALARY', label: 'Salary' },
  { value: 'FREELANCE', label: 'Freelance' },
  { value: 'INVESTMENT', label: 'Investment' },
  { value: 'OTHER', label: 'Other' },
];

export const ALL_CATEGORIES = [
  ...EXPENSE_CATEGORIES.filter((c) => c.value !== 'OTHER'),
  ...INCOME_CATEGORIES,
];

const CATEGORY_LABELS = ALL_CATEGORIES.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

/**
 * Format category enum value into human-readable label.
 *
 * @param {string} category
 * @returns {string}
 */
export function formatCategory(category) {
  if (!category) return 'Other';
  return CATEGORY_LABELS[category] || category;
}

/**
 * Normalize transaction type (defaults legacy null/undefined rows to EXPENSE).
 *
 * @param {object} item
 * @returns {'EXPENSE' | 'INCOME'}
 */
export function getTransactionType(item) {
  return item?.type === 'INCOME' ? 'INCOME' : 'EXPENSE';
}

/**
 * Export an array of transactions to a CSV file and trigger download.
 *
 * @param {Array} transactions
 * @param {string} filename
 */
export function exportTransactionsToCsv(transactions = [], filename = 'financeflow-transactions.csv') {
  const headers = ['ID', 'Date', 'Time', 'Type', 'Category', 'Description', 'Payment Method', 'Amount (INR)', 'Notes'];

  const escapeCsv = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = transactions.map((t) => [
    t.id ?? '',
    t.date ?? '',
    t.transactionTime ?? '',
    getTransactionType(t),
    formatCategory(t.category),
    t.description ?? '',
    t.paymentMethod === 'GPAY_UPI' ? 'GPay / UPI' : t.paymentMethod === 'CASH' ? 'Cash' : 'Not specified',
    Number(t.amount || 0).toFixed(2),
    t.notes ?? '',
  ]);

  const csvContent = [
    headers.map(escapeCsv).join(','),
    ...rows.map((r) => r.map(escapeCsv).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
