import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

const links = [
  { to: '/upload', label: 'Upload', icon: 'bi-cloud-arrow-up' },
  { to: '/search', label: 'Search', icon: 'bi-search' },
  { to: '/admin', label: 'Admin', icon: 'bi-person-gear' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { userId, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar navbar-expand-md navbar-dark app-navbar px-3 sticky-top">
      <span className="navbar-brand fw-bold"><i className="bi bi-folder2-open me-2" />DMS</span>
      <button className="navbar-toggler border-0" aria-label="Toggle navigation" onClick={() => setOpen((o) => !o)}>
        <span className="navbar-toggler-icon" />
      </button>

      <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
        <ul className="navbar-nav me-auto gap-md-1 mt-2 mt-md-0">
          {links.map((l) => (
            <li key={l.to} className="nav-item">
              <NavLink to={l.to} onClick={() => setOpen(false)}
                       className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <i className={`bi ${l.icon} me-1`} />{l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">
          {/*<span className="avatar">{(userId ?? 'U').slice(-2).toUpperCase()}</span>*/}
          <button className="btn btn-sm btn-light" onClick={() => { logout(); navigate('/login', { replace: true }); }}>
            <i className="bi bi-box-arrow-right me-1" />Logout
          </button>
        </div>
      </div>
    </nav>
  );
}