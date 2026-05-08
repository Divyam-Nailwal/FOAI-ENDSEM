import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Activity } from 'lucide-react';
import { formatChartTime } from '../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="glass-card rounded-xl p-3 border border-white/10 !bg-opacity-95">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-sm font-bold text-primary-400">
        {Math.round(payload[0].value).toLocaleString()} km/h
      </p>
    </div>
  );
};

export default function SpeedChart({ speedData = [] }) {
  const chartData = speedData.map((d, i) => ({
    time: formatChartTime(d.timestamp),
    speed: Math.round(d.speed),
    index: i,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="glass-card rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-5">
        <Activity size={18} className="text-cyan-400" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
          ISS Speed Over Time
        </h3>
      </div>

      {chartData.length < 2 ? (
        <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
          <div className="text-center">
            <Activity size={32} className="mx-auto mb-2 text-gray-600" />
            <p>Collecting speed data...</p>
            <p className="text-xs text-gray-600 mt-1">
              Data updates every 15 seconds
            </p>
          </div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="time"
              stroke="#475569"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
            />
            <YAxis
              stroke="#475569"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="speed"
              stroke="#06b6d4"
              strokeWidth={2}
              fill="url(#speedGradient)"
              dot={false}
              activeDot={{ r: 5, fill: '#06b6d4', stroke: '#0a0e1a', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </motion.div>
  );
}
