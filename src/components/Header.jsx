import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart.js";
import { useAuth } from "../hooks/useAuth.js";
import { useInstallPrompt } from "../hooks/useInstallPrompt.js";

function Header() {
  const { count } = useCart();
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const { canInstall, install } = useInstallPrompt();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    setAccountOpen(false);
    navigate("/");
  }

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };
  const linkClass = ({ isActive }) =>
    isActive ? "nav-link is-active" : "nav-link";

  const roleLinks = [
    role === "student" && { to: "/become-vendor", label: "Sell food" },
    role === "vendor" && { to: "/dashboard", label: "Dashboard" },
    role === "admin" && { to: "/admin", label: "Admin" },
  ].filter(Boolean);

  return (
    <header className="app-header">
      <div className="app-header-inner">
        {/* LEFT: text wordmark only (no logo/icon) */}
        <NavLink to="/" className="brand" onClick={closeMenus}>
          Campus<span>Eats</span>
        </NavLink>

        {/* CENTER: primary navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          {canInstall && (
            <button type="button" className="link install-btn" onClick={install}>
              Install app
            </button>
          )}
          <NavLink to="/" end className={linkClass}>Vendors</NavLink>
          <NavLink to="/orders" className={linkClass}>My Orders</NavLink>
          {roleLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* RIGHT: utilities */}
        <div className="header-actions">
          <NavLink
            to="/cart"
            className="icon-button cart-button"
            aria-label={`Cart, ${count} items`}
          >
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
              <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21 7H6" />
            </svg>
            {count > 0 && <span className="cart-count">{count}</span>}
          </NavLink>

          {user ? (
            <div className="account-menu">
              <button
                type="button"
                className="icon-button avatar-button"
                aria-label="Account menu"
                aria-haspopup="true"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((open) => !open)}
              >
                <span className="avatar">
                  {(user.displayName || user.email || "?").charAt(0).toUpperCase()}
                </span>
              </button>
              {accountOpen && (
                <div className="account-dropdown" role="menu">
                  <p className="account-email" title={user.displayName || user.email}>
                    {user.displayName || user.email}
                  </p>
                  <NavLink to="/orders" className="account-link" onClick={closeMenus} role="menuitem">My Orders</NavLink>
                  {roleLinks.map((link) => (
                    <NavLink key={link.to} to={link.to} className="account-link" onClick={closeMenus} role="menuitem">
                      {link.label}
                    </NavLink>
                  ))}
                  <button type="button" className="account-link logout" onClick={handleLogout} role="menuitem">
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/login" className="login-button">Log in</NavLink>
          )}

          <button
            type="button"
            className="icon-button menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {canInstall && (
            <button type="button" className="link install-btn" onClick={install}>
              Install app
            </button>
          )}
          <NavLink to="/" end className={linkClass} onClick={closeMenus}>Vendors</NavLink>
          <NavLink to="/orders" className={linkClass} onClick={closeMenus}>My Orders</NavLink>
          <NavLink to="/cart" className={linkClass} onClick={closeMenus}>Cart ({count})</NavLink>
          {roleLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} onClick={closeMenus}>
              {link.label}
            </NavLink>
          ))}
          <div className="mobile-account">
            {user ? (
              <>
                <span className="mobile-user" title={user.displayName || user.email}>
                  {user.displayName || user.email}
                </span>
                <button type="button" className="logout-button" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <NavLink to="/login" className="login-button" onClick={closeMenus}>Log in</NavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;
