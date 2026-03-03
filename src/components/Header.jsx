import { timeAgo } from '../utils/time';

export default function Header({ lastUpdated, onRefresh }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-dot">●</span>
        AppleIntel
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {lastUpdated && (
          <span style={{ fontSize: 12, color: '#999' }}>
            Updated {timeAgo(lastUpdated)}
          </span>
        )}
        <div className="live-indicator">
          <div className="live-dot" />
          Real-time Feed
        </div>
      </div>
    </header>
  );
}
