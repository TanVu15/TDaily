import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export const GlassCard = ({ children, className = '', hover = true, ...props }) => {
  const { theme } = useTheme();

  return (
    <motion.div
      className={`backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl rounded-2xl overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -5, transition: { duration: 0.2 } } : {}}
      style={{
        boxShadow: `0 8px 32px rgba(0, 0, 0, 0.12), 0 0 0 1px ${theme.primary}20`
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const GlassButton = ({ children, variant = 'primary', className = '', onClick, disabled = false, ...props }) => {
  const { theme } = useTheme();

  const variants = {
    primary: `bg-white/10 hover:bg-white/20 text-white border border-white/20`,
    ghost: `hover:bg-white/5 text-white/70 hover:text-white`,
    danger: `bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/30`
  };

  return (
    <motion.button
      className={`rounded-full px-6 py-2.5 font-semibold backdrop-blur-sm transition-all ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={disabled}
      style={{
        boxShadow: variant === 'primary' ? `0 4px 16px ${theme.primary}30` : 'none'
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
};