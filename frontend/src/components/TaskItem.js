import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Calendar, Trash2, Edit } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const TaskItem = ({ task, onToggle, onEdit, onDelete }) => {
  const { theme } = useTheme();

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !task.completed;

  const priorityColors = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981'
  };

  return (
    <motion.div
      className="glass-card p-4 mb-3 group"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ scale: 1.01 }}
      layout
      data-testid={`task-item-${task.id}`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task)}
          className="mt-0.5 flex-shrink-0"
          data-testid={`task-toggle-${task.id}`}
        >
          {task.completed ? (
            <CheckCircle2
              className="w-6 h-6 transition-transform hover:scale-110"
              style={{ color: theme.primary }}
            />
          ) : (
            <Circle
              className="w-6 h-6 text-white/40 hover:text-white/60 transition-colors"
            />
          )}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-lg font-semibold ${
                task.completed ? 'line-through text-white/40' : 'text-white'
              }`}
            >
              {task.title}
            </h3>
            <div
              className="w-2 h-2 rounded-full flex-shrink-0 mt-2"
              style={{ backgroundColor: priorityColors[task.priority] }}
              title={`Priority: ${task.priority}`}
            />
          </div>

          {task.description && (
            <p className="text-sm text-white/60 mt-1">{task.description}</p>
          )}

          <div className="flex items-center gap-4 mt-2">
            {task.due_date && (
              <div
                className={`flex items-center gap-1 text-xs ${
                  isOverdue ? 'text-red-400' : 'text-white/50'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                {task.due_date}
              </div>
            )}
            {task.category && (
              <span className="text-xs text-white/50 bg-white/5 px-2 py-0.5 rounded-full">
                {task.category}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            data-testid={`task-edit-${task.id}`}
          >
            <Edit className="w-4 h-4 text-white/60" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
            data-testid={`task-delete-${task.id}`}
          >
            <Trash2 className="w-4 h-4 text-red-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};