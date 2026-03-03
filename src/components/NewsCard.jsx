import { timeAgo } from '../utils/time';

export default function NewsCard({ article, onClick, isPrimary, activeTag, onTagClick }) {
  const { title, snippet, source, date, tags = [] } = article;

  const handleTagClick = (e, tagLabel) => {
    e.stopPropagation(); // don't open the article modal
    onTagClick?.(tagLabel);
  };

  return (
    <article className="news-card" onClick={onClick}>
      <div className="card-meta">
        <span className="source-badge">{source}</span>
        <span>•</span>
        <time>{timeAgo(date)}</time>
      </div>
      <h2 className="card-title">{title}</h2>
      {tags.length > 0 && (
        <div className="tags-row">
          {tags.map(tag => (
            <button
              key={tag.label}
              className={`tag tag-btn ${activeTag === tag.label ? 'tag-active' : ''}`}
              style={{ color: tag.color, background: tag.bg }}
              onClick={(e) => handleTagClick(e, tag.label)}
              title={`Filter by ${tag.label}`}
            >
              {tag.label}
            </button>
          ))}
        </div>
      )}
      {snippet && <p className="card-snippet">{snippet}</p>}
      <button className={`action-pill ${isPrimary ? '' : 'secondary'}`}>
        {isPrimary ? 'Read Summary' : 'Details'}
      </button>
    </article>
  );
}
