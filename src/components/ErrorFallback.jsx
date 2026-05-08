import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorFallback({ error, onRetry, message }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-4"
    >
      <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center">
        <AlertTriangle size={28} className="text-red-400" />
      </div>
      <div>
        <h3 className="text-lg font-semibold mb-1">Something went wrong</h3>
        <p className="text-sm text-gray-400 max-w-md">
          {message || error || 'An unexpected error occurred. Please try again.'}
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500/15 text-primary-400 hover:bg-primary-500/25 transition-all text-sm font-medium"
          id="retry-button"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      )}
    </motion.div>
  );
}
