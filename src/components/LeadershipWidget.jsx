import { timeAgo } from '../utils/time';

export default function LeadershipWidget({ leadership, onPersonClick }) {
  if (!leadership || leadership.length === 0) {
    return (
      <div className="sidebar-widget">
        <h3 className="widget-title">Leadership Updates</h3>
        <p style={{ fontSize: 13, color: '#999' }}>Loading leadership data...</p>
      </div>
    );
  }

  return (
    <div className="sidebar-widget">
      <h3 className="widget-title">Key People & Leadership</h3>
      <ul className="people-list">
        {leadership.map(person => {
          const hasRecent = !!person.latestMention;
          const lastSeen = hasRecent ? timeAgo(person.latestMention.date) : null;

          return (
            <li key={person.name}>
              <div
                className="person-item"
                onClick={() => onPersonClick && onPersonClick(person)}
                title={hasRecent ? `Latest: ${person.latestMention.title}` : person.name}
              >
                <div
                  className={`avatar ${hasRecent ? 'avatar-active' : ''}`}
                  style={{ backgroundColor: person.color }}
                >
                  {person.initials}
                </div>
                <div className="person-info">
                  <h4>{person.name}</h4>
                  <p>
                    {person.role}
                    {lastSeen && (
                      <span style={{ color: '#999' }}> · {lastSeen}</span>
                    )}
                  </p>
                  {hasRecent && (
                    <p
                      style={{
                        fontSize: 11,
                        color: '#888',
                        marginTop: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: 180,
                      }}
                    >
                      {person.latestMention.title}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
