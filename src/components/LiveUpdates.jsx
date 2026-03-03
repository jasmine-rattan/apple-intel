import { formatTime, timeAgo } from '../utils/time';

export default function LiveUpdates({ news }) {
  const recent = (news || []).slice(0, 6);

  return (
    <div className="sidebar-widget">
      <h3 className="widget-title">Live Updates</h3>
      {recent.length === 0 ? (
        <p style={{ fontSize: 13, color: '#999' }}>Loading updates...</p>
      ) : (
        recent.map((item, i) => (
          <div key={item.id || i} className="update-ticker">
            <div className="update-time">
              {formatTime(item.date)} · {timeAgo(item.date)}
            </div>
            <a
              href={item.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="update-text"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {item.title.length > 80 ? item.title.slice(0, 80) + '…' : item.title}
            </a>
            <span
              style={{
                display: 'inline-block',
                fontSize: 10,
                color: '#aaa',
                marginLeft: 4,
              }}
            >
              — {item.source}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
