import { useEffect, useState, useRef } from 'react';
import { formatDate, timeAgo } from '../utils/time';

function SparkleIcon() {
  return (
    <svg className="ai-label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}

function LoadingDots() {
  return (
    <div className="loading-dots" style={{ display: 'inline-flex', gap: 4 }}>
      <span /><span /><span />
    </div>
  );
}

export default function ArticleModal({ article, onClose }) {
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const overlayRef = useRef(null);

  // Fetch AI summary when article opens
  useEffect(() => {
    if (!article) return;
    setSummary('');
    setSummaryLoading(true);

    fetch('/api/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: article.title, content: article.content || article.snippet }),
    })
      .then(r => r.json())
      .then(data => setSummary(data.summary || ''))
      .catch(() => setSummary(article.snippet || ''))
      .finally(() => setSummaryLoading(false));
  }, [article]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!article) return null;

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  const contentParagraphs = article.content
    ? article.content.split(/\n+/).filter(p => p.trim().length > 20)
    : [];

  return (
    <div
      ref={overlayRef}
      className="article-overlay active"
      onClick={handleOverlayClick}
    >
      <div className="article-modal">
        {/* Header */}
        <div className="modal-header">
          <div className="modal-meta">
            <span className="source-badge">{article.source}</span>
            <span>{formatDate(article.date)}</span>
            <span style={{ color: '#bbb' }}>•</span>
            <span>{timeAgo(article.date)}</span>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* Scrollable content */}
        <div className="modal-content">
          <h1 className="modal-title">{article.title}</h1>

          {/* AI Summary */}
          <div className="ai-summary-box">
            <div className="ai-label">
              <SparkleIcon />
              AI Summary
            </div>
            {summaryLoading ? (
              <div className="ai-summary-loading">
                Generating summary <LoadingDots />
              </div>
            ) : (
              <p className="ai-summary-text">{summary}</p>
            )}
          </div>

          {/* Article body */}
          <div className="article-body">
            {contentParagraphs.length > 1 ? (
              contentParagraphs.map((para, i) => <p key={i}>{para}</p>)
            ) : (
              <p>{article.content || article.snippet}</p>
            )}
          </div>

          <div className="article-divider" />

          {/* Source footer */}
          <div className="source-footer">
            <a
              href={article.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="source-link"
            >
              Read full article on {article.source} →
            </a>
            <div className="source-footer-meta">
              <strong>Source:</strong> {article.source} &nbsp;|&nbsp;
              <strong>Published:</strong> {formatDate(article.date)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
