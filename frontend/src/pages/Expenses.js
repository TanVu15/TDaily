import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Plus, Calendar as CalendarIcon, TrendingUp } from 'lucide-react';
import { GlassCard, GlassButton } from '../components/GlassCard';
import { ExpenseItem } from '../components/ExpenseItem';
import { ExpenseModal } from '../components/ExpenseModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Expenses = () => {
  const { theme } = useTheme();
  const [expenses, setExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteExpense, setDeleteExpense] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [filters, setFilters] = useState({
    date_from: '',
    date_to: '',
    category: ''
  });

  useEffect(() => {
    loadExpenses();
  }, [filters]);

  const loadExpenses = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`${API}/expenses?${params}`);
      setExpenses(response.data);
    } catch (error) {
      console.error('Failed to load expenses:', error);
      toast.error('Failed to load expenses');
    }
  };

  const handleCreateOrUpdate = async (formData) => {
    setLoading(true);
    try {
      if (editingExpense) {
        await axios.put(`${API}/expenses/${editingExpense.id}`, formData);
        toast.success('Expense updated successfully!');
      } else {
        await axios.post(`${API}/expenses`, formData);
        toast.success('Expense logged successfully!');
      }
      setShowModal(false);
      setEditingExpense(null);
      loadExpenses();
    } catch (error) {
      console.error('Failed to save expense:', error);
      toast.error('Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setShowModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteExpense) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API}/expenses/${deleteExpense.id}`);
      toast.success('Expense deleted successfully');
      setDeleteExpense(null);
      loadExpenses();
    } catch (error) {
      console.error('Failed to delete expense:', error);
      toast.error('Failed to delete expense');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      date_from: '',
      date_to: '',
      category: ''
    });
  };

  const setThisMonth = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    setFilters({ date_from: startOfMonth, date_to: endOfMonth, category: '' });
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Group by category
  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen p-6 md:p-12"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-5xl font-bold mb-2" style={{ color: theme.primary }}>
              Expenses
            </h1>
            <p className="text-white/60">{expenses.length} transactions</p>
          </div>
          <GlassButton
            onClick={() => {
              setEditingExpense(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2"
            data-testid="add-expense-btn"
          >
            <Plus className="w-5 h-5" />
            Log Expense
          </GlassButton>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <GlassCard className="p-6" data-testid="total-expenses-card">
            <p className="text-white/60 text-sm mb-1">Total Expenses</p>
            <h3 className="text-4xl font-bold font-mono" style={{ color: theme.primary }}>
              ${totalExpenses.toFixed(2)}
            </h3>
            <div className="flex items-center gap-2 mt-2 text-sm text-white/50">
              <TrendingUp className="w-4 h-4" />
              <span>{expenses.length} transactions</span>
            </div>
          </GlassCard>

          <GlassCard className="p-6 md:col-span-2">
            <p className="text-white/60 text-sm mb-3">By Category</p>
            <div className="flex flex-wrap gap-3">
              {Object.entries(categoryTotals)
                .sort(([, a], [, b]) => b - a)
                .map(([category, amount]) => (
                  <div
                    key={category}
                    className="bg-white/5 px-4 py-2 rounded-full border border-white/10"
                  >
                    <span className="text-white/80 capitalize text-sm">{category}</span>
                    <span className="ml-2 font-mono font-bold" style={{ color: theme.secondary }}>
                      ${amount.toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          </GlassCard>
        </div>

        {/* Filters */}
        <GlassCard className="p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-white/70 mb-2">From Date</label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters(f => ({ ...f, date_from: e.target.value }))}
                className="w-full glass-input px-4 py-2 text-white text-sm"
                data-testid="filter-date-from"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">To Date</label>
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters(f => ({ ...f, date_to: e.target.value }))}
                className="w-full glass-input px-4 py-2 text-white text-sm"
                data-testid="filter-date-to"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(f => ({ ...f, category: e.target.value }))}
                className="w-full glass-input px-4 py-2 text-white text-sm"
                data-testid="filter-category"
              >
                <option value="">All Categories</option>
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health">Health</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <GlassButton
                variant="ghost"
                onClick={setThisMonth}
                className="text-sm"
                data-testid="filter-this-month-btn"
              >
                This Month
              </GlassButton>
              <GlassButton
                variant="ghost"
                onClick={resetFilters}
                className="text-sm"
                data-testid="filter-reset-btn"
              >
                Reset
              </GlassButton>
            </div>
          </div>
        </GlassCard>

        {/* Expenses List */}
        <AnimatePresence mode="popLayout">
          {expenses.length > 0 ? (
            expenses.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onEdit={handleEdit}
                onDelete={setDeleteExpense}
              />
            ))
          ) : (
            <GlassCard className="p-12 text-center">
              <p className="text-white/40 text-lg">No expenses found</p>
              <p className="text-white/30 text-sm mt-2">Start tracking your expenses!</p>
            </GlassCard>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <ExpenseModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingExpense(null);
        }}
        onSubmit={handleCreateOrUpdate}
        expense={editingExpense}
        loading={loading}
      />

      <ConfirmDialog
        isOpen={!!deleteExpense}
        title="Delete Expense"
        message={`Are you sure you want to delete this $${deleteExpense?.amount.toFixed(2)} expense? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        loading={loading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteExpense(null)}
      />
    </motion.div>
  );
};