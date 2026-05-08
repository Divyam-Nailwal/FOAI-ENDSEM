import { motion } from 'framer-motion';

export function LoadingSkeleton({ className = '', count = 1 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton rounded-xl ${className}`} />
      ))}
    </>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="skeleton rounded-xl h-44 w-full" />
      <div className="skeleton rounded-lg h-5 w-3/4" />
      <div className="skeleton rounded-lg h-4 w-full" />
      <div className="skeleton rounded-lg h-4 w-2/3" />
      <div className="flex justify-between items-center pt-2">
        <div className="skeleton rounded-lg h-4 w-20" />
        <div className="skeleton rounded-lg h-8 w-24" />
      </div>
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="skeleton rounded-lg h-4 w-24" />
        <div className="skeleton rounded-full h-10 w-10" />
      </div>
      <div className="skeleton rounded-lg h-8 w-20" />
      <div className="skeleton rounded-lg h-3 w-32" />
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="skeleton h-[400px] w-full flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full"
        />
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="flex gap-2 items-end">
      <div className="skeleton rounded-full h-8 w-8 shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="skeleton rounded-2xl h-12 w-3/4" />
      </div>
    </div>
  );
}
