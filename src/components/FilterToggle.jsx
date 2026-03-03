const FILTERS = ['Latest News', 'Analysis', 'Rumors'];

export default function FilterToggle({ active, onChange }) {
  return (
    <div className="filter-toggle">
      {FILTERS.map(filter => (
        <div
          key={filter}
          className={`filter-option ${active === filter ? 'active' : ''}`}
          onClick={() => onChange(filter)}
        >
          {filter}
        </div>
      ))}
    </div>
  );
}
