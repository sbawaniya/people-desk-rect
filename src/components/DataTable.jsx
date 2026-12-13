import { useMemo, useState } from "react";
import SearchBar from "./SearchBar.jsx";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";

const columns = [
  { key: "id", label: "Employee ID", value: (employee) => employee.id },
  {
    key: "firstName",
    label: "First name",
    value: (employee) => employee.firstName,
  },
  {
    key: "lastName",
    label: "Last name",
    value: (employee) => employee.lastName,
  },
  { key: "email", label: "Email address", value: (employee) => employee.email },
  { key: "gender", label: "Gender", value: (employee) => employee.gender },
  { key: "age", label: "Age", value: (employee) => employee.age },
  { key: "phone", label: "Phone", value: (employee) => employee.phone },
  {
    key: "department",
    label: "Department",
    value: (employee) => employee.company?.department,
  },
];

function getSearchableText(value) {
  if (value == null) return "";
  if (typeof value !== "object") return String(value);
  return Object.values(value).map(getSearchableText).join(" ");
}

function formatValue(value) {
  return value == null || value === "" ? "—" : value;
}

export default function DataTable({ employees, loading }) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({ key: "id", direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredEmployees = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();
    const filtered = employees.filter((employee) => {
      const matchesQuery =
        !normalizedQuery ||
        getSearchableText(employee).toLowerCase().includes(normalizedQuery);
      const matchesColumns = columns.every(({ key, value }) => {
        const filter = (filters[key] || "").trim().toLowerCase();
        return (
          !filter ||
          String(value(employee) ?? "")
            .toLowerCase()
            .includes(filter)
        );
      });
      return matchesQuery && matchesColumns;
    });

    const column = columns.find(({ key }) => key === sort.key);
    if (!column) return filtered;
    return [...filtered].sort((a, b) => {
      const left = column.value(a);
      const right = column.value(b);
      const comparison =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left ?? "").localeCompare(String(right ?? ""), undefined, {
              numeric: true,
              sensitivity: "base",
            });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [employees, filters, debouncedQuery, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function changeFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  function changeSort(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function resetTable() {
    setQuery("");
    setFilters({});
    setSort({ key: "id", direction: "asc" });
    setPage(1);
  }

  return (
    <section className="table-card" aria-label="Employee directory">
      <div className="table-toolbar">
        <div>
          <h2>Employee directory</h2>
          <p>Browse, search, and manage your people</p>
        </div>
        <div className="table-tools">
          <SearchBar
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
          <button
            type="button"
            className="button button-quiet"
            onClick={resetTable}
          >
            Reset filters
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {columns.map(({ key, label }) => (
                <th key={key} scope="col">
                  <button
                    className="sort-button"
                    type="button"
                    onClick={() => changeSort(key)}
                  >
                    {label}
                    <span className="sort-indicator" aria-hidden="true">
                      {sort.key === key
                        ? sort.direction === "asc"
                          ? "↑"
                          : "↓"
                        : "↕"}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
            <tr className="filter-row">
              {columns.map(({ key, label }) => (
                <th key={key}>
                  <label className="sr-only" htmlFor={`filter-${key}`}>
                    Filter by {label}
                  </label>
                  <input
                    id={`filter-${key}`}
                    type="search"
                    placeholder="Filter"
                    value={filters[key] || ""}
                    onChange={(event) => changeFilter(key, event.target.value)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && employees.length === 0 ? (
              <tr>
                <td className="table-state" colSpan={columns.length}>
                  Loading employee records…
                </td>
              </tr>
            ) : pageEmployees.length > 0 ? (
              pageEmployees.map((employee) => (
                <tr key={employee.id}>
                  {columns.map(({ key, value }) => (
                    <td key={key}>
                      {key === "firstName" ? (
                        <span className="employee-name">
                          <span className="avatar">
                            {employee.firstName?.[0]}
                            {employee.lastName?.[0]}
                          </span>
                          {formatValue(value(employee))}
                        </span>
                      ) : key === "gender" ? (
                        <span
                          className={`gender-pill gender-${String(value(employee)).toLowerCase()}`}
                        >
                          {formatValue(value(employee))}
                        </span>
                      ) : (
                        formatValue(value(employee))
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="table-state empty-state"
                  colSpan={columns.length}
                >
                  <span className="empty-icon" aria-hidden="true">
                    ⌕
                  </span>
                  <strong>No employees found</strong>
                  <span>Try adjusting your search or filters.</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="table-footer">
        <span>
          Showing{" "}
          {filteredEmployees.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}
          –{Math.min(currentPage * pageSize, filteredEmployees.length)} of{" "}
          {filteredEmployees.length} employees
        </span>
        <div className="pagination">
          <label htmlFor="page-size">Rows</label>
          <select
            id="page-size"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
          <button
            type="button"
            className="page-button"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
            aria-label="Previous page"
          >
            ‹
          </button>
          <span className="page-count">
            Page {currentPage} of {pageCount}
          </span>
          <button
            type="button"
            className="page-button"
            disabled={currentPage >= pageCount}
            onClick={() => setPage(currentPage + 1)}
            aria-label="Next page"
          >
            ›
          </button>
        </div>
      </footer>
    </section>
  );
}
