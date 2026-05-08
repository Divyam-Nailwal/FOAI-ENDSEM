import { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Satellite,
  Users,
  Newspaper,
  Gauge,
  MapPin,
  Radio,
  RefreshCw,
} from 'lucide-react';
import useStore from '../store/useStore';
import { useISS } from '../hooks/useISS';
import { useAstros } from '../hooks/useAstros';
import { useNews } from '../hooks/useNews';
import StatCard from '../components/StatCard';
import AstronautList from '../components/AstronautList';
import NewsCard from '../components/NewsCard';
import SpeedChart from '../charts/SpeedChart';
import NewsDistributionChart from '../charts/NewsDistributionChart';
import { StatSkeleton, CardSkeleton } from '../components/LoadingSkeleton';
import ErrorFallback from '../components/ErrorFallback';
import { formatSpeed, formatCoord } from '../utils/formatters';

export default function Dashboard() {
  const {
    issPosition,
    issSpeed,
    locationName,
    issLoading,
    refresh: refreshISS,
  } = useISS();

  const { astronauts, astronautsLoading } = useAstros();
  const { articles, newsLoading, newsError, loadNews, refreshNews } = useNews();

  // Load initial news
  useEffect(() => {
    loadNews('all');
  }, [loadNews]);

  const latestSpeed = issSpeed.length > 0 ? issSpeed[issSpeed.length - 1].speed : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            <span className="gradient-text">Mission Control</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time space intelligence at your fingertips
          </p>
        </div>

        <button
          onClick={refreshISS}
          disabled={issLoading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 transition-all text-sm font-medium disabled:opacity-50 w-fit"
          id="dashboard-refresh"
        >
          <RefreshCw size={16} className={issLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {issLoading && !issPosition ? (
          Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              icon={MapPin}
              label="Latitude"
              value={issPosition ? formatCoord(issPosition.latitude, 'lat') : '--'}
              subtitle="Current ISS latitude"
              color="primary"
              delay={0}
            />
            <StatCard
              icon={MapPin}
              label="Longitude"
              value={issPosition ? formatCoord(issPosition.longitude, 'lon') : '--'}
              subtitle="Current ISS longitude"
              color="cyan"
              delay={0.05}
            />
            <StatCard
              icon={Gauge}
              label="Speed"
              value={`${formatSpeed(latestSpeed)} km/h`}
              subtitle="Estimated orbital speed"
              color="green"
              delay={0.1}
            />
            <StatCard
              icon={Users}
              label="In Space"
              value={astronauts.length || '--'}
              subtitle="People currently in orbit"
              color="purple"
              delay={0.15}
            />
          </>
        )}
      </div>

      {/* Location Banner */}
      {locationName && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center">
            <Radio size={18} className="text-accent-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">ISS Currently Above</p>
            <p className="text-base font-semibold">{locationName.display || 'Calculating...'}</p>
          </div>
        </motion.div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SpeedChart speedData={issSpeed} />
        <NewsDistributionChart articles={articles} />
      </div>

      {/* Astronauts + News Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Astronauts */}
        <div className="lg:col-span-1">
          <AstronautList astronauts={astronauts} loading={astronautsLoading} />
        </div>

        {/* Recent News */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Newspaper size={18} className="text-amber-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                Latest News
              </h3>
            </div>
            <button
              onClick={refreshNews}
              disabled={newsLoading}
              className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 transition-all"
              id="news-refresh-dashboard"
            >
              <RefreshCw size={12} className={newsLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {newsError && !articles.length ? (
            <ErrorFallback error={newsError} onRetry={refreshNews} />
          ) : newsLoading && articles.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {articles.slice(0, 4).map((article, idx) => (
                <NewsCard key={article.id || idx} article={article} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
