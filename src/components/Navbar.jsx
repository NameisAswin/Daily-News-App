import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Plus, Search, Menu, X } from 'lucide-react';
import './Navbar.css';

const CATEGORIES = ['Latest', 'Technology', 'Sports', 'Politics', 'Health', 'Business', 'Science', 'World'];

export default function Navbar({ onSearch, onCategorySelect }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [activeCategory, setActiveCategory] = useState('Latest');

  const handleLogout = () => { logout(); navigate('/'); };
  const handleSearch = (e) => {
    setSearchVal(e.target.value);
    onSearch?.(e.target.value);
  };

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    onCategorySelect?.(cat);
  };

  return (
    <nav className="navbar">
      {/* ── Top bar ── */}
      <div className="navbar-top">
        <div className="navbar-top-inner">
          {/* Brand */}
          <Link to="/" className="navbar-brand">
            <span className="brand-daily">DAILY</span>
            <span className="brand-news">NEWS</span>
          </Link>

          {/* Search */}
          <div className="navbar-search">
            <Search size={13} className="search-icon" />
            <input
              id="navbar-search-input"
              type="text"
              className="search-input"
              placeholder="Search stories…"
              value={searchVal}
              onChange={handleSearch}
            />
          </div>

          {/* Actions */}
          <div className="navbar-actions">
            {user ? (
              <>
                <Link to="/create" id="navbar-write-btn" className="btn btn-primary btn-sm">
                  <Plus size={14} /> Write
                </Link>
                <div className="navbar-user">
                  <div className="navbar-avatar" title={user.name}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="navbar-username">{user.name}</span>
                </div>
                <Link to="/my-articles" className="btn btn-ghost btn-sm">
                  My Articles
                </Link>
                <button
                  id="navbar-logout-btn"
                  className="btn btn-ghost btn-sm"
                  onClick={handleLogout}
                >
                  <LogOut size={13} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" id="navbar-login-link" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" id="navbar-register-link" className="btn btn-primary btn-sm">
                  Join Free
                </Link>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button
            className="navbar-hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* ── Category strip ── */}
      <div className="navbar-strip">
        <div className="navbar-strip-inner">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`nav-cat${activeCategory === cat ? ' nav-cat-active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="navbar-mobile animate-fadeIn">
          <div className="mobile-search-wrap">
            <Search size={13} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search stories…"
              value={searchVal}
              onChange={handleSearch}
            />
          </div>
          {user ? (
            <>
              <div className="mobile-user-row">
                <div className="navbar-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                <span>{user.name}</span>
              </div>
              <Link to="/my-articles" className="btn btn-ghost w-full" onClick={() => setMobileOpen(false)}>
                My Articles
              </Link>
              <Link to="/create" className="btn btn-primary w-full" onClick={() => setMobileOpen(false)}>
                <Plus size={14} /> Write Story
              </Link>
              <button className="btn btn-ghost w-full" onClick={handleLogout}>
                <LogOut size={13} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost w-full" onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary w-full" onClick={() => setMobileOpen(false)}>Join Free</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
