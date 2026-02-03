import { motion } from 'framer-motion';
import { DollarSign, Calendar, Trash2, Edit } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ExpenseItem = ({ expense, onEdit, onDelete }) => {
  const { theme } = useTheme();

  const categoryColors = {
    food: '#f59e0b',
    transport: '#3b82f6',
    shopping: '#ec4899',
    bills: '#ef4444',
    entertainment: '#8b5cf6',
    health: '#10b981',
    other: '#6b7280'
  };

  const categoryColor = categoryColors[expense.category?.toLowerCase()] || categoryColors.other;

  return (
    <motion.div
      className="glass-card p-4 mb-3 group"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ scale: 1.01 }}
      layout
      data-testid={`expense-item-${expense.id}`}
    >
      <div className="flex items-center gap-4">
        {/* Category Icon */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${categoryColor}20` }}
        >
          <DollarSign style={{ color: categoryColor }} className="w-6 h-6" />
        </div>

        {/* Expense Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold font-mono" style={{ color: theme.primary }}>
                ${expense.amount.toFixed(2)}
              </h3>
              <p className="text-sm text-white/60 capitalize">{expense.category}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-xs text-white/50">
                <Calendar className="w-3.5 h-3.5" />
                {expense.date}
              </div>
            </div>
          </div>

          {expense.description && (
            <p className="text-sm text-white/50 mt-2">{expense.description}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(expense)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            data-testid={`expense-edit-${expense.id}`}
          >
            <Edit className="w-4 h-4 text-white/60" />
          </button>
          <button
            onClick={() => onDelete(expense)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
            data-testid={`expense-delete-${expense.id}`}
          >
            <Trash2 className="w-4 h-4 text-red-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};