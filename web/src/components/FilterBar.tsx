interface FilterBarProps {
  query: string;
  city: string;
  cities: string[];
  hasActiveFilters: boolean;
  onQueryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onReset: () => void;
}

export function FilterBar({
  query,
  city,
  cities,
  hasActiveFilters,
  onQueryChange,
  onCityChange,
  onReset,
}: FilterBarProps) {
  return (
    <div className="filters" role="search" aria-label="Filter fresher jobs">
      <label className="field" htmlFor="role-search">
        <span className="field-icon" aria-hidden="true">
          &#x2315;
        </span>
        <input
          id="role-search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search job title, role, or company"
          aria-label="Search job title, role, or company"
          autoComplete="off"
        />
      </label>

      <label className="field" htmlFor="city-filter">
        <span className="field-icon" aria-hidden="true">
          &#x2316;
        </span>
        <select
          id="city-filter"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          aria-label="Filter by city"
        >
          <option value="">All cities</option>
          {cities.map((cityOption) => (
            <option key={cityOption} value={cityOption}>
              {cityOption}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="reset-btn"
        onClick={onReset}
        disabled={!hasActiveFilters}
        aria-label="Clear all filters"
      >
        Reset filters
      </button>
    </div>
  );
}
