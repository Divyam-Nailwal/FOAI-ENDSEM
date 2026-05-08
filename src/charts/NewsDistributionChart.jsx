import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

const COLORS = ['#6366f1', '#06b6d4', '#a855f7', '#f59e0b', '#10b981', '#ec4899', '#f97316', '#14b8a6'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="glass-card rounded-xl p-3 border border-white/10 !bg-opacity-95">
      <p className="text-xs text-gray-400">{payload[0].name}</p>
      <p className="text-sm font-bold" style={{ color: payload[0].payload.fill }}>
        {payload[0].value} article{payload[0].value !== 1 ? 's' : ''}
      </p>
    </div>
  );
};

const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function NewsDistributionChart({ articles = [] }) {
  // Group by source
  const sourceMap = {};
  articles.forEach((article) => {
    const source = article.source || 'Unknown';
    sourceMap[source] = (sourceMap[source] || 0) + 1;
  });

  const data = Object.entries(sourceMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-5">
        <PieIcon size={18} className="text-purple-400" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
          News by Source
        </h3>
      </div>

      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
          <div className="text-center">
            <PieIcon size={32} className="mx-auto mb-2 text-gray-600" />
            <p>No news data available</p>
          </div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              labelLine={false}
              label={CustomLabel}
              animationBegin={200}
              animationDuration={800}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </motion.div>
  );
}
