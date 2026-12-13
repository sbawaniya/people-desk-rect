import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import DataTable from "../components/DataTable.jsx";
import Loader from "../components/Loader.jsx";
import { useEmployeePolling } from "../hooks/useEmployeePolling.js";
import { selectEmployees } from "../features/employees/employeeSlice.js";

function formatRefreshTime(value) {
  if (!value) return "Waiting for first refresh";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));
}

export default function EmployeeList() {
  useEmployeePolling();
  const location = useLocation();
  const navigate = useNavigate();
  const employees = useSelector(selectEmployees);
  const { fetchStatus, fetchError, lastRefreshed } = useSelector(
    (state) => state.employees,
  );
  const successMessage = location.state?.successMessage;

  useEffect(() => {
    if (!successMessage) return undefined;
    const timeoutId = window.setTimeout(() => {
      navigate(location.pathname, { replace: true, state: null });
    }, 1000);
    return () => window.clearTimeout(timeoutId);
  }, [location.pathname, navigate, successMessage]);

  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">PEOPLE OPERATIONS</div>
          <h1>Employee directory</h1>
          <p>Keep track of your team and their details in one place.</p>
        </div>
        <div className="refresh-status">
          <span
            className={`live-dot ${fetchStatus === "loading" ? "is-refreshing" : ""}`}
          />
          <span>
            <small>LAST UPDATED</small>
            <strong>{formatRefreshTime(lastRefreshed)}</strong>
          </span>
        </div>
      </div>

      <div className="summary-grid">
        <article className="summary-card">
          <div className="summary-icon people-icon">♙</div>
          <div>
            <span>Total employees</span>
            <strong>{employees.length}</strong>
          </div>
          <span className="summary-note">in directory</span>
        </article>
        <article className="summary-card">
          <div className="summary-icon department-icon">▦</div>
          <div>
            <span>Departments</span>
            <strong>
              {
                new Set(
                  employees
                    .map((employee) => employee.company?.department)
                    .filter(Boolean),
                ).size
              }
            </strong>
          </div>
          <span className="summary-note">represented</span>
        </article>
        <article className="summary-card">
          <div className="summary-icon sync-icon">⟳</div>
          <div>
            <span>Data sync</span>
            <strong>{fetchStatus === "loading" ? "Updating" : "Live"}</strong>
          </div>
          <span className="summary-note">auto refresh on</span>
        </article>
      </div>

      {fetchError && (
        <div className="alert alert-error" role="alert">
          <span>
            <strong>Couldn’t refresh employee data.</strong> {fetchError}
          </span>
          {employees.length > 0 && (
            <span className="stale-note">
              Showing the most recently loaded records.
            </span>
          )}
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {fetchStatus === "loading" && employees.length === 0 && <Loader />}
      <DataTable employees={employees} loading={fetchStatus === "loading"} />
    </main>
  );
}
