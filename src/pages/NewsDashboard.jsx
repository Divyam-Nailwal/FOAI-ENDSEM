import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  RefreshCw,
  Newspaper,
  SlidersHorizontal,
  Cpu,
  FlaskConical,
} from 'lucide-react';
import { useNews } from '../hooks/useNews';
import NewsCard from '../components/NewsCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import ErrorFallback from '../components/ErrorFallback';

const categories = [
  { key: 'all', label: 'All', icon: Newspaper },
  { key: 'technology', label: 'Technology', icon: Cpu },
  { key: 'science', label: 'Science', icon: FlaskConical },
];

export default function NewsDashboard() {
  const {
    articles,
    newsCategory,
    newsLoading,
    newsError,
    newsSource,
    searchQuery,
    sortBy,
    setSortBy,
    handleSearch,
    changeCategory,
    refreshNews,
    loadNews,
  } = useNews();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [debounceTimer, setDebounceTimer] = useState(null);

  // Load initial news
  useEffect(() => {
    loadNews(newsCategory);
  }, []);

  const onSearchChange = useCallback((e) => {
    const value = e.target.value;
    setLocalSearch(value);

    if (debounceTimer) clearTimeout(debounceTimer);

    const timer = setTimeout(() => {
      handleSearch(value);
    }, 500);

    setDebounceTimer(timer);
  }, [debounceTimer, handleSearch]);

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
            <span className="gradient-text">News Command</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Latest tech & science headlines
            {newsSource && newsSource !== 'cache' && (
              <span className="ml-2 px-2 py-0.5 rounded-md bg-white/5 text-xs">
                via {newsSource}
              </span>
            )}
          </p>
        </div>

        <button
          onClick={refreshNews}
          disabled={newsLoading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 transition-all text-sm font-medium disabled:opacity-50 w-fit"
          id="news-refresh"
        >
          <RefreshCw size={16} className={newsLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </motion.div>

      {/* Search + Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={localSearch}
            onChange={onSearchChange}
            placeholder="Search articles..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-primary-500/50 focus:outline-none text-sm placeholder:text-gray-500 transition-colors"
            id="news-search"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => changeCategory(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                newsCategory === cat.key
                  ? 'bg-primary-500/15 text-primary-400'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
              id={`category-${cat.key}`}
            >
              <cat.icon size={14} />
              <span className="hidden sm:inline">{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-gray-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-primary-500/50 transition-colors cursor-pointer"
            id="news-sort"
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
        </div>
      </motion.div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {articles.length} article{articles.length !== 1 ? 's' : ''} found
          {localSearch && ` for "${localSearch}"`}
        </p>
      </div>

      {/* Articles Grid */}
      {newsError && articles.length === 0 ? (
        <ErrorFallback error={newsError} onRetry={refreshNews} />
      ) : newsLoading && articles.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-2xl p-12 text-center"
        >
          <Newspaper size={48} className="mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400">No articles found</p>
          <p className="text-sm text-gray-600 mt-1">Try a different search or category</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {articles.map((article, idx) => (
            <NewsCard key={article.id || idx} article={article} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
