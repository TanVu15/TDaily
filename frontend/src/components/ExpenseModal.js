import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { GlassButton } from './GlassCard';
import { useTheme } from '../context/ThemeContext';

const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Other'
];

export const ExpenseModal = ({ isOpen, onClose, onSubmit, expense, loading }) => {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (expense) {
      setFormData({
        amount: expense.amount.toString(),
        category: expense.category || 'Food',
        description: expense.description || '',
        date: expense.date || new Date().toISOString().split('T')[0]
      });
    } else {
      setFormData({
        amount: '',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
    }
    setError('');
  }, [expense, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const amount = parseFloat(formData.amount);

    if (!formData.amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    onSubmit({
      ...formData,
      amount
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-lg glass-card p-6"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            data-testid="expense-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: theme.primary }}>
                {expense ? 'Edit Expense' : 'New Expense'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                data-testid="expense-modal-close"
              >
                <X className="w-5 h-5 text-white/60" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-500/20 border border-red-500/30 text-red-200 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Amount *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 font-mono text-lg">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full glass-input pl-8 pr-4 py-3 text-white placeholder:text-white/40 font-mono text-lg"
                    placeholder="0.00"
                    data-testid="expense-amount-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full glass-input px-4 py-3 text-white"
                  data-testid="expense-category-input"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full glass-input px-4 py-3 text-white placeholder:text-white/40"
                  placeholder="What was this expense for?"
                  data-testid="expense-description-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full glass-input px-4 py-3 text-white"
                  data-testid="expense-date-input"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-white/10">
                <GlassButton
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  disabled={loading}
                  data-testid="expense-modal-cancel"
                >
                  Cancel
                </GlassButton>
                <GlassButton
                  type="submit"
                  disabled={loading}
                  data-testid="expense-modal-submit"
                >
                  {loading ? 'Saving...' : expense ? 'Update' : 'Create'}
                </GlassButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};