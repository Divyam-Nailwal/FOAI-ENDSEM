import { motion } from 'framer-motion';
import { Users, Rocket } from 'lucide-react';

export default function AstronautList({ astronauts = [], loading = false }) {
  // Group by craft
  const grouped = astronauts.reduce((acc, person) => {
    if (!acc[person.craft]) acc[person.craft] = [];
    acc[person.craft].push(person);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <div className="skeleton rounded-lg h-5 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton rounded-lg h-8 w-full" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Users size={18} className="text-primary-400" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
          People in Space ({astronauts.length})
        </h3>
      </div>

      <div className="space-y-4">
        {Object.entries(grouped).map(([craft, people]) => (
          <div key={craft}>
            <div className="flex items-center gap-2 mb-2">
              <Rocket size={14} className="text-cyan-400" />
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                {craft}
              </span>
              <span className="text-xs text-gray-500">({people.length})</span>
            </div>
            <div className="space-y-1.5">
              {people.map((person, idx) => (
                <motion.div
                  key={person.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {person.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium truncate">{person.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {astronauts.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-4">No data available</p>
      )}
    </motion.div>
  );
}
