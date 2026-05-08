import { motion } from 'framer-motion';

export default function StatCard({ icon: Icon, label, value, subtitle, color = 'primary', delay = 0 }) {
  const colorMap = {
    primary: {
      bg: 'bg-primary-500/10',
      text: 'text-primary-400',
      glow: 'shadow-primary-500/10',
    },
    cyan: {
      bg: 'bg-cyan-500/10',
      text: 'text-cyan-400',
      glow: 'shadow-cyan-500/10',
    },
    green: {
      bg: 'bg-accent-500/10',
      text: 'text-accent-400',
      glow: 'shadow-accent-500/10',
    },
    amber: {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      glow: 'shadow-amber-500/10',
    },
    purple: {
      bg: 'bg-purple-500/10',
      text: 'text-purple-400',
      glow: 'shadow-purple-500/10',
    },
  };

  const c = colorMap[color] || colorMap.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card rounded-2xl p-5 hover:scale-[1.02] transition-transform duration-300"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          {label}
        </span>
        <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shadow-lg ${c.glow}`}>
          {Icon && <Icon size={18} className={c.text} />}
        </div>
      </div>
      <div className="text-2xl font-bold mb-1 font-mono">{value}</div>
      {subtitle && (
        <p className="text-xs text-gray-500">{subtitle}</p>
      )}
    </motion.div>
  );
}
