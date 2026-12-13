import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import EmployeeList from "./pages/EmployeeList.jsx";
import AddEmployee from "./pages/AddEmployee.jsx";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink
            to="/employees"
            className="brand"
            aria-label="PeopleDesk home"
          >
            <BrandMark />
            <span>
              people<span className="brand-accent">desk</span>
            </span>
          </NavLink>
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink
              to="/employees"
              end
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Employees
            </NavLink>
            <NavLink
              to="/employees/add"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Add employee
            </NavLink>
          </nav>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Navigate to="/employees" replace />} />
        <Route path="/employees" element={<EmployeeList />} />
        <Route path="/employees/add" element={<AddEmployee />} />
        <Route path="*" element={<Navigate to="/employees" replace />} />
      </Routes>
      <footer className="app-footer">
        <span>© {new Date().getFullYear()} PeopleDesk</span>
        <span>Employee data refreshes automatically every minute</span>
      </footer>
    </div>
  );
}
