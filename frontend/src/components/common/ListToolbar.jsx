import styles from "./ListToolbar.module.css";

// filters: [{ key, value, onChange(value), placeholder, options: [{value,label}], hidden?, disabled? }]
function ListToolbar({
  search,
  onSearchChange,
  placeholder = "Search...",
  filters = [],
  hasFilters,
  onClear,
  fetching,
}) {
  return (
    <div className={styles.toolbar}>
      <input
        type="text"
        className={styles.search}
        placeholder={placeholder}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      {filters
        .filter((filter) => !filter.hidden)
        .map((filter) => (
          <select
            key={filter.key}
            className={styles.select}
            value={filter.value}
            disabled={filter.disabled}
            onChange={(event) => filter.onChange(event.target.value)}
          >
            <option value="">{filter.placeholder}</option>

            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}

      {hasFilters && (
        <button type="button" className={styles.clear} onClick={onClear}>
          Clear
        </button>
      )}

      {fetching && <span className={styles.updating}>Updating...</span>}
    </div>
  );
}

export default ListToolbar;