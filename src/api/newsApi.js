import axios from 'axios';
import { getCachedData, setCachedData } from '../utils/cache';

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const GNEWS_API_KEY = import.meta.env.VITE_GNEWS_API_KEY;

const NEWS_API_BASE = 'https://newsapi.org/v2';
const GNEWS_API_BASE = 'https://gnews.io/api/v4';
const SPACEFLIGHT_API_BASE = 'https://api.spaceflightnewsapi.net/v4';

// ==================== NewsAPI (Primary) ====================

async function fetchFromNewsAPI(category = 'technology', pageSize = 5) {
  if (!NEWS_API_KEY || NEWS_API_KEY === 'your_news_api_key') {
    throw new Error('NewsAPI key not configured');
  }
  const response = await axios.get(`${NEWS_API_BASE}/top-headlines`, {
    params: {
      country: 'us',
      category,
      pageSize,
      apiKey: NEWS_API_KEY,
    },
  });
  return response.data.articles.map(normalizeNewsAPIArticle);
}

async function searchFromNewsAPI(query, pageSize = 10) {
  if (!NEWS_API_KEY || NEWS_API_KEY === 'your_news_api_key') {
    throw new Error('NewsAPI key not configured');
  }
  const response = await axios.get(`${NEWS_API_BASE}/everything`, {
    params: {
      q: query,
      pageSize,
      sortBy: 'publishedAt',
      apiKey: NEWS_API_KEY,
    },
  });
  return response.data.articles.map(normalizeNewsAPIArticle);
}

function normalizeNewsAPIArticle(article) {
  return {
    id: article.url,
    title: article.title || 'Untitled',
    description: article.description || '',
    image: article.urlToImage || null,
    author: article.author || 'Unknown',
    source: article.source?.name || 'Unknown',
    publishedAt: article.publishedAt,
    url: article.url,
  };
}

// ==================== GNews (Fallback 1) ====================

async function fetchFromGNews(category = 'technology', max = 5) {
  if (!GNEWS_API_KEY || GNEWS_API_KEY === 'your_gnews_api_key') {
    throw new Error('GNews key not configured');
  }
  const response = await axios.get(`${GNEWS_API_BASE}/top-headlines`, {
    params: {
      category,
      lang: 'en',
      max,
      apikey: GNEWS_API_KEY,
    },
  });
  return response.data.articles.map(normalizeGNewsArticle);
}

async function searchFromGNews(query, max = 10) {
  if (!GNEWS_API_KEY || GNEWS_API_KEY === 'your_gnews_api_key') {
    throw new Error('GNews key not configured');
  }
  const response = await axios.get(`${GNEWS_API_BASE}/search`, {
    params: {
      q: query,
      lang: 'en',
      max,
      apikey: GNEWS_API_KEY,
    },
  });
  return response.data.articles.map(normalizeGNewsArticle);
}

function normalizeGNewsArticle(article) {
  return {
    id: article.url,
    title: article.title || 'Untitled',
    description: article.description || '',
    image: article.image || null,
    author: article.source?.name || 'Unknown',
    source: article.source?.name || 'Unknown',
    publishedAt: article.publishedAt,
    url: article.url,
  };
}

// ==================== Spaceflight News API (Fallback 2 — FREE, no key) ====================

async function fetchFromSpaceflightAPI(limit = 10) {
  const response = await axios.get(`${SPACEFLIGHT_API_BASE}/articles`, {
    params: {
      limit,
      ordering: '-published_at',
    },
  });
  return response.data.results.map(normalizeSpaceflightArticle);
}

async function searchFromSpaceflightAPI(query, limit = 10) {
  const response = await axios.get(`${SPACEFLIGHT_API_BASE}/articles`, {
    params: {
      search: query,
      limit,
      ordering: '-published_at',
    },
  });
  return response.data.results.map(normalizeSpaceflightArticle);
}

function normalizeSpaceflightArticle(article) {
  return {
    id: String(article.id),
    title: article.title || 'Untitled',
    description: article.summary || '',
    image: article.image_url || null,
    author: article.news_site || 'Unknown',
    source: article.news_site || 'Unknown',
    publishedAt: article.published_at,
    url: article.url,
  };
}

// ==================== Public API with cascading fallback ====================

/**
 * Fetch news articles with cascading fallback:
 * NewsAPI → GNews → Spaceflight News API (free)
 */
export async function fetchNews(category = 'technology') {
  const cacheKey = `news_${category}`;
  const cached = getCachedData(cacheKey);
  if (cached) return { articles: cached, source: 'cache' };

  // Try NewsAPI
  try {
    const articles = await fetchFromNewsAPI(category, 5);
    setCachedData(cacheKey, articles);
    return { articles, source: 'newsapi' };
  } catch (e1) {
    console.warn('NewsAPI failed:', e1.message);
  }

  // Try GNews
  try {
    const articles = await fetchFromGNews(category, 5);
    setCachedData(cacheKey, articles);
    return { articles, source: 'gnews' };
  } catch (e2) {
    console.warn('GNews failed:', e2.message);
  }

  // Fallback to Spaceflight News API (free, no key needed)
  try {
    const articles = await fetchFromSpaceflightAPI(10);
    setCachedData(cacheKey, articles);
    return { articles, source: 'spaceflight' };
  } catch (e3) {
    console.error('All news APIs failed:', e3.message);
    throw new Error('Unable to fetch news. Please try again later.');
  }
}

/**
 * Fetch combined news (tech + science), with free fallback.
 */
export async function fetchAllNews() {
  const cacheKey = 'news_all';
  const cached = getCachedData(cacheKey);
  if (cached) return { articles: cached, source: 'cache' };

  // Try fetching from primary sources first
  try {
    const [tech, science] = await Promise.allSettled([
      fetchFromNewsAPI('technology', 5),
      fetchFromNewsAPI('science', 5),
    ]);

    const techArticles = tech.status === 'fulfilled' ? tech.value : [];
    const scienceArticles = science.status === 'fulfilled' ? science.value : [];
    const combined = [...techArticles, ...scienceArticles];

    if (combined.length > 0) {
      const unique = Array.from(new Map(combined.map((a) => [a.id, a])).values());
      setCachedData(cacheKey, unique);
      return { articles: unique, source: 'newsapi' };
    }
  } catch {
    // continue to fallback
  }

  // Try GNews
  try {
    const [tech, science] = await Promise.allSettled([
      fetchFromGNews('technology', 5),
      fetchFromGNews('science', 5),
    ]);

    const techArticles = tech.status === 'fulfilled' ? tech.value : [];
    const scienceArticles = science.status === 'fulfilled' ? science.value : [];
    const combined = [...techArticles, ...scienceArticles];

    if (combined.length > 0) {
      const unique = Array.from(new Map(combined.map((a) => [a.id, a])).values());
      setCachedData(cacheKey, unique);
      return { articles: unique, source: 'gnews' };
    }
  } catch {
    // continue to fallback
  }

  // Free fallback: Spaceflight News API
  try {
    const articles = await fetchFromSpaceflightAPI(10);
    setCachedData(cacheKey, articles);
    return { articles, source: 'spaceflight' };
  } catch (error) {
    throw new Error('Unable to fetch news. Please try again later.');
  }
}

/**
 * Search news with cascading fallback.
 */
export async function searchNews(query) {
  if (!query || query.trim() === '') {
    return fetchAllNews();
  }

  const cacheKey = `news_search_${query}`;
  const cached = getCachedData(cacheKey);
  if (cached) return { articles: cached, source: 'cache' };

  // Try NewsAPI
  try {
    const articles = await searchFromNewsAPI(query, 10);
    setCachedData(cacheKey, articles);
    return { articles, source: 'newsapi' };
  } catch {
    // fall through
  }

  // Try GNews
  try {
    const articles = await searchFromGNews(query, 10);
    setCachedData(cacheKey, articles);
    return { articles, source: 'gnews' };
  } catch {
    // fall through
  }

  // Spaceflight News API
  try {
    const articles = await searchFromSpaceflightAPI(query, 10);
    setCachedData(cacheKey, articles);
    return { articles, source: 'spaceflight' };
  } catch {
    throw new Error('Search failed. Please try again.');
  }
}
