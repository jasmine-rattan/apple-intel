import { useState, useMemo } from 'react';
import { useAppleNews } from './hooks/useAppleNews';
import Header from './components/Header';
import FilterToggle from './components/FilterToggle';
import NewsCard from './components/NewsCard';
import ArticleModal from './components/ArticleModal';
import Sidebar from './components/Sidebar';

function groupByDay(articles) {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const todayItems = [];
  const yesterdayItems = [];
  const earlierItems = [];

  articles.forEach(item => {
    const d = new Date(item.date).toDateString();
    if (d === today) todayItems.push(item);
    else if (d === yesterday) yesterdayItems.push(item);
    else earlierItems.push(item);
  });

  return { todayItems, yesterdayItems, earlierItems };
}

export default function App() {
  const { news, leadership, loading, error, lastUpdated } = useAppleNews();
  const [activeFilter, setActiveFilter] = useState('Latest News');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [personFilter, setPersonFilter] = useState(null);
  const [activeTag, setActiveTag] = useState(null);

  const filteredNews = useMemo(() => {
    let items = news;

    // Person filter from leadership widget click
    if (personFilter) {
      const names = personFilter.name.toLowerCase().split(' ');
      items = items.filter(item => {
        const text = `${item.title} ${item.snippet}`.toLowerCase();
        return names.some(n => n.length > 3 && text.includes(n));
      });
    }

    // Tab filter
    if (activeFilter !== 'Latest News') {
      items = items.filter(item => item.category === activeFilter);
    }

    // Tag filter
    if (activeTag) {
      items = items.filter(item =>
        (item.tags || []).some(t => t.label === activeTag)
      );
    }

    return items;
  }, [news, activeFilter, personFilter, activeTag]);

  const handleTagClick = (tagLabel) => {
    setActiveTag(prev => prev === tagLabel ? null : tagLabel);
  };

  const { todayItems, yesterdayItems, earlierItems } = useMemo(
    () => groupByDay(filteredNews),
    [filteredNews]
  );

  const handlePersonClick = (person) => {
    setPersonFilter(prev => prev?.name === person.name ? null : person);
    setActiveFilter('Latest News');
  };

  const renderSection = (label, items) => {
    if (items.length === 0) return null;
    return (
      <>
        <div className="section-header">{label}</div>
        {items.map((article, i) => (
          <NewsCard
            key={article.id}
            article={article}
            isPrimary={i === 0 && label === 'Today'}
            onClick={() => setSelectedArticle(article)}
            activeTag={activeTag}
            onTagClick={handleTagClick}
          />
        ))}
      </>
    );
  };

  return (
    <div className="app-container">
      <Header lastUpdated={lastUpdated} />

      <main className="feed-column">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <FilterToggle active={activeFilter} onChange={(f) => { setActiveFilter(f); setPersonFilter(null); }} />
          {personFilter && (
            <div className="active-filter-chip">
              {personFilter.name}
              <button className="chip-clear" onClick={() => setPersonFilter(null)}>×</button>
            </div>
          )}
          {activeTag && (
            <div className="active-filter-chip">
              #{activeTag}
              <button className="chip-clear" onClick={() => setActiveTag(null)}>×</button>
            </div>
          )}
        </div>

        {error && (
          <div className="error-banner">
            Could not reach the news server. Make sure the API server is running on port 3001.
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Fetching latest Apple news…</span>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="empty-state">
            No articles found{personFilter ? ` mentioning ${personFilter.name}` : ''}
          {activeTag ? ` tagged "${activeTag}"` : ''}.

          </div>
        ) : (
          <>
            {renderSection('Today', todayItems)}
            {renderSection('Yesterday', yesterdayItems)}
            {renderSection('Earlier', earlierItems)}
          </>
        )}
      </main>

      <Sidebar
        leadership={leadership}
        news={news}
        onPersonClick={handlePersonClick}
      />

      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
        />
      )}
    </div>
  );
}
