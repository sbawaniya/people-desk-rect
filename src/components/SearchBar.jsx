export default function SearchBar({ value, onChange }) {
  return (
    <label className="search-field">
      <span className="search-icon" aria-hidden="true">
        ⌕
      </span>
      <span className="sr-only">Search employees</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by name, email, department..."
      />
      {value && (
        <button
          className="search-clear"
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </label>
  );
}
