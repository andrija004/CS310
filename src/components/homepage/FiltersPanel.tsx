import { useFiltersStore } from "../../stores/filtersStore";

const FiltersPanel = () => {
  const { filters, setSearch, setGenre, setDateFrom, setDateTo, setOnlyAvailable, resetFilters } =
    useFiltersStore();

  return (
    <section>
      <h3 style={{ marginTop: 0, marginBottom: 12 }}>Filteri</h3>

      <div className="filters-grid">
        <input
          placeholder="Pretraga po nazivu filma..."
          value={filters.search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={filters.genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">Svi zanrovi</option>
          <option value="Akcija">Akcija</option>
          <option value="Komedija">Komedija</option>
          <option value="Drama">Drama</option>
          <option value="Horor">Horor</option>
          <option value="Naucna fantastika">Naucna fantastika</option>
          <option value="Animirani">Animirani</option>
        </select>

        <input type="date" value={filters.dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input type="date" value={filters.dateTo} onChange={(e) => setDateTo(e.target.value)} />

        <label className="checkbox-wrap">
          <input
            type="checkbox"
            checked={filters.onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
          />
          Samo veceri sa slobodnim mestima
        </label>
      </div>

      <div className="reset-row">
        <button type="button" className="ghost-btn" onClick={resetFilters}>
          Reset filtera
        </button>
      </div>
    </section>
  );
};

export default FiltersPanel;
