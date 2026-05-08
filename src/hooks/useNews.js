import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import useStore from '../store/useStore';
import { fetchAllNews, fetchNews, searchNews } from '../api/newsApi';
import { removeCachedData } from '../utils/cache';

export function useNews() {
  const {
    articles,
    newsCategory,
    newsLoading,
    newsError,
    newsSource,
    setArticles,
    setNewsCategory,
    setNewsLoading,
    setNewsError,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');

  const loadNews = useCallback(async (category, showToast = false) => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      let result;
      if (category === 'all') {
        result = await fetchAllNews();
      } else {
        result = await fetchNews(category);
      }
      setArticles(result.articles, result.source);
      if (showToast) {
        toast.success(`Loaded ${result.articles.length} articles`);
      }
    } catch (error) {
      setNewsError(error.message);
      if (showToast) {
        toast.error(error.message);
      }
    } finally {
      setNewsLoading(false);
    }
  }, [setArticles, setNewsLoading, setNewsError]);

  const handleSearch = useCallback(async (query) => {
    setSearchQuery(query);
    if (!query || query.trim() === '') {
      loadNews(newsCategory);
      return;
    }
    setNewsLoading(true);
    setNewsError(null);
    try {
      const result = await searchNews(query);
      setArticles(result.articles, result.source);
    } catch (error) {
      setNewsError(error.message);
      toast.error(error.message);
    } finally {
      setNewsLoading(false);
    }
  }, [newsCategory, loadNews, setArticles, setNewsLoading, setNewsError]);

  const changeCategory = useCallback((category) => {
    setNewsCategory(category);
    setSearchQuery('');
    loadNews(category, true);
  }, [setNewsCategory, loadNews]);

  const refreshNews = useCallback(() => {
    // Clear cache for current category
    removeCachedData(`news_${newsCategory}`);
    removeCachedData('news_all');
    if (searchQuery) {
      removeCachedData(`news_search_${searchQuery}`);
    }
    if (searchQuery) {
      handleSearch(searchQuery);
    } else {
      loadNews(newsCategory, true);
    }
  }, [newsCategory, searchQuery, loadNews, handleSearch]);

  // Sort articles
  const sortedArticles = [...articles].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    }
    if (sortBy === 'source') {
      return (a.source || '').localeCompare(b.source || '');
    }
    return 0;
  });

  return {
    articles: sortedArticles,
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
  };
}
