import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Plus, CheckCircle, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { GlassCard, GlassButton } from '../components/GlassCard';
import { StreakWidget } from '../components/StreakWidget';
import { TaskModal } from '../components/TaskModal';
import { ExpenseModal } from '../components/ExpenseModal';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Dashboard = () => {
  const { theme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [streak, setStreak] = useState(null);
  const [stats, setStats] = useState({ todayTasks: 0, totalExpenses: 0, completedTasks: 0 });
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [tasksRes, expensesRes, streakRes] = await Promise.all([
        axios.get(`${API}/tasks`),
        axios.get(`${API}/expenses?date_from=${startOfMonth}`),
        axios.get(`${API}/streak`)
      ]);

      const allTasks = tasksRes.data;
      setTasks(allTasks);
      setExpenses(expensesRes.data);
      setStreak(streakRes.data);

      // Calculate stats
      const todayTasks = allTasks.filter(t => t.due_date === today).length;
      const completedTasks = allTasks.filter(t => t.completed).length;
      const totalExpenses = expensesRes.data.reduce((sum, e) => sum + e.amount, 0);

      setStats({ todayTasks, totalExpenses, completedTasks });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    }
  };

  const handleCreateTask = async (formData) => {
    setLoading(true);
    try {
      await axios.post(`${API}/tasks`, formData);
      toast.success('Task created successfully!');
      setShowTaskModal(false);
      loadDashboardData();
    } catch (error) {
      console.error('Failed to create task:', error);
      toast.error('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExpense = async (formData) => {
    setLoading(true);
    try {
      await axios.post(`${API}/expenses`, formData);
      toast.success('Expense logged successfully!');
      setShowExpenseModal(false);
      loadDashboardData();
    } catch (error) {
      console.error('Failed to create expense:', error);
      toast.error('Failed to create expense');
    } finally {
      setLoading(false);
    }
  };

  const todaysTasks = tasks.filter(t => t.due_date === today);
  const recentExpenses = expenses.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen p-6 md:p-12"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2" style={{ color: theme.primary }}>
            Welcome back
          </h1>
          <p className="text-white/60 text-lg">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Streak Widget */}
          <div className="lg:col-span-1">
            <StreakWidget streak={streak} />
          </div>

          {/* Stats Cards */}
          <GlassCard className="p-6" data-testid="stat-today-tasks">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm mb-1">Today's Tasks</p>
                <h3 className="text-4xl font-bold" style={{ color: theme.primary }}>
                  {stats.todayTasks}
                </h3>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                <Calendar className="w-7 h-7 text-blue-400" />
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6" data-testid="stat-completed-tasks">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm mb-1">Completed</p>
                <h3 className="text-4xl font-bold" style={{ color: theme.primary }}>
                  {stats.completedTasks}
                </h3>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-green-400" />
              </div>
            </div>
          </GlassCard>

          {/* Quick Actions */}
          <GlassCard className="p-6 lg:col-span-2">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
            <div className="flex flex-wrap gap-3">
              <GlassButton
                onClick={() => setShowTaskModal(true)}
                className="flex items-center gap-2"
                data-testid="quick-add-task-btn"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </GlassButton>
              <GlassButton
                onClick={() => setShowExpenseModal(true)}
                className="flex items-center gap-2"
                data-testid="quick-add-expense-btn"
              >
                <Plus className="w-4 h-4" />
                Log Expense
              </GlassButton>
            </div>
          </GlassCard>

          {/* Monthly Expenses */}
          <GlassCard className="p-6 lg:col-span-1" data-testid="stat-monthly-expenses">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white/60 text-sm mb-1">This Month</p>
                <h3 className="text-3xl font-bold font-mono" style={{ color: theme.primary }}>
                  ${stats.totalExpenses.toFixed(2)}
                </h3>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center">
                <DollarSign className="w-7 h-7 text-purple-400" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/50">
              <TrendingUp className="w-4 h-4" />
              <span>Total expenses</span>
            </div>
          </GlassCard>

          {/* Today's Tasks */}
          <GlassCard className="p-6 lg:col-span-2">
            <h3 className="text-xl font-bold text-white mb-4">Today's Tasks</h3>
            {todaysTasks.length > 0 ? (
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {todaysTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-green-500' : 'bg-orange-500'}`} />
                    <span className={`flex-1 ${task.completed ? 'line-through text-white/40' : 'text-white'}`}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-white/40 text-center py-8">No tasks due today</p>
            )}
          </GlassCard>

          {/* Recent Expenses */}
          <GlassCard className="p-6 lg:col-span-3">
            <h3 className="text-xl font-bold text-white mb-4">Recent Expenses</h3>
            {recentExpenses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentExpenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex items-center gap-3 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <p className="font-bold font-mono text-lg" style={{ color: theme.primary }}>
                        ${expense.amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-white/60 capitalize">{expense.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-white/40 text-center py-8">No expenses this month</p>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleCreateTask}
        loading={loading}
      />
      <ExpenseModal
        isOpen={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        onSubmit={handleCreateExpense}
        loading={loading}
      />
    </motion.div>
  );
};