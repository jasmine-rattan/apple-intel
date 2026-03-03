import LeadershipWidget from './LeadershipWidget';
import LiveUpdates from './LiveUpdates';

export default function Sidebar({ leadership, news, onPersonClick, onArticleClick }) {
  return (
    <aside className="sidebar">
      <LeadershipWidget leadership={leadership} onPersonClick={onPersonClick} />
      <LiveUpdates news={news} />
    </aside>
  );
}
