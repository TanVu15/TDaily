import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { GlassCard, GlassButton } from '../components/GlassCard';
import { TaskItem } from '../components/TaskItem';
import { TaskModal } from '../components/TaskModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Tasks = () => {
  const { theme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTask, setDeleteTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState({
    status: 'all',
    q: '',
    sort: 'created_desc',
    due_from: '',
    due_to: ''
  });

  useEffect(() => {
    loadTasks();
  }, [filters]);

  const loadTasks = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`${API}/tasks?${params}`);
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
      toast.error('Failed to load tasks');
    }
  };

  const handleCreateOrUpdate = async (formData) => {
    setLoading(true);
    try {
      if (editingTask) {
        await axios.put(`${API}/tasks/${editingTask.id}`, formData);
        toast.success('Task updated successfully!');
      } else {
        await axios.post(`${API}/tasks`, formData);
        toast.success('Task created successfully!');
      }
      setShowModal(false);
      setEditingTask(null);
      loadTasks();
    } catch (error) {
      console.error('Failed to save task:', error);
      toast.error('Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await axios.put(`${API}/tasks/${task.id}`, {
        completed: !task.completed
      });
      loadTasks();
      
      if (!task.completed) {
        toast.success('Task completed! 🎉');
      }
    } catch (error) {
      console.error('Failed to toggle task:', error);
      toast.error('Failed to update task');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTask) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API}/tasks/${deleteTask.id}`);
      toast.success('Task deleted successfully');
      setDeleteTask(null);
      loadTasks();
    } catch (error) {
      console.error('Failed to delete task:', error);
      toast.error('Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      status: 'all',
      q: '',
      sort: 'created_desc',
      due_from: '',
      due_to: ''
    });
  };

  const setToday = () => {
    const today = new Date().toISOString().split('T')[0];
    setFilters(f => ({ ...f, due_from: today, due_to: today }));
  };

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
              Tasks
            </h1>
            <p className="text-white/60">{tasks.length} total tasks</p>
          </div>
          <GlassButton
            onClick={() => {
              setEditingTask(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2"
            data-testid="add-task-btn"
          >
            <Plus className="w-5 h-5" />
            New Task
          </GlassButton>
        </div>

        {/* Filters */}
        <GlassCard className="p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5" />
              Filters
            </h3>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-sm text-white/60 hover:text-white"
            >
              {showFilters ? 'Hide' : 'Show'}
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
                  className="w-full glass-input px-4 py-2 text-white text-sm"
                  data-testid="filter-status"
                >
                  <option value="all">All</option>
                  <option value="open">Open</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">Sort By</label>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters(f => ({ ...f, sort: e.target.value }))}
                  className="w-full glass-input px-4 py-2 text-white text-sm"
                  data-testid="filter-sort"
                >
                  <option value="created_desc">Newest First</option>
                  <option value="created_asc">Oldest First</option>
                  <option value="due_asc">Due Date (Soon)</option>
                  <option value="due_desc">Due Date (Later)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">Due From</label>
                <input
                  type="date"
                  value={filters.due_from}
                  onChange={(e) => setFilters(f => ({ ...f, due_from: e.target.value }))}
                  className="w-full glass-input px-4 py-2 text-white text-sm"
                  data-testid="filter-due-from"
                />
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">Due To</label>
                <input
                  type="date"
                  value={filters.due_to}
                  onChange={(e) => setFilters(f => ({ ...f, due_to: e.target.value }))}
                  className="w-full glass-input px-4 py-2 text-white text-sm"
                  data-testid="filter-due-to"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-white/70 mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    value={filters.q}
                    onChange={(e) => setFilters(f => ({ ...f, q: e.target.value }))}
                    placeholder="Search tasks..."
                    className="w-full glass-input pl-10 pr-4 py-2 text-white text-sm"
                    data-testid="filter-search"
                  />
                </div>
              </div>

              <div className="flex items-end gap-2">
                <GlassButton
                  variant="ghost"
                  onClick={setToday}
                  className="text-sm"
                  data-testid="filter-today-btn"
                >
                  Today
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
          )}
        </GlassCard>

        {/* Tasks List */}
        <AnimatePresence mode="popLayout">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggleComplete}
                onEdit={handleEdit}
                onDelete={setDeleteTask}
              />
            ))
          ) : (
            <GlassCard className="p-12 text-center">
              <p className="text-white/40 text-lg">No tasks found</p>
              <p className="text-white/30 text-sm mt-2">Create your first task to get started!</p>
            </GlassCard>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingTask(null);
        }}
        onSubmit={handleCreateOrUpdate}
        task={editingTask}
        loading={loading}
      />

      <ConfirmDialog
        isOpen={!!deleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTask?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        loading={loading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTask(null)}
      />
    </motion.div>
  );
};