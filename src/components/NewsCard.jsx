import { motion } from 'framer-motion';
import { ExternalLink, User, Calendar, Globe } from 'lucide-react';
import { formatRelativeTime, truncateText } from '../utils/formatters';

export default function NewsCard({ article, index = 0 }) {
  if (!article) return null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="news-card glass-card rounded-2xl overflow-hidden group hover:scale-[1.01] transition-all duration-300"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary-900/50 to-surface-card">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="news-card-img w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Globe size={48} className="text-gray-600" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-lg bg-primary-500/90 text-white text-xs font-medium backdrop-blur-sm">
            {article.source}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col gap-3">
        <h3 className="text-base font-semibold leading-snug line-clamp-2 group-hover:text-primary-400 transition-colors">
          {article.title}
        </h3>

        {article.description && (
          <p className="text-sm text-gray-400 leading-relaxed line-clamp-3">
            {truncateText(article.description, 150)}
          </p>
        )}

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
          <span className="flex items-center gap-1">
            <User size={12} />
            {truncateText(article.author, 20)}
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            {formatRelativeTime(article.publishedAt)}
          </span>
        </div>

        {/* Read More */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 transition-all text-sm font-medium w-fit"
          id={`read-more-${index}`}
        >
          Read More
          <ExternalLink size={14} />
        </a>
      </div>
    </motion.article>
  );
}
