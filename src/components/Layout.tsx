import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { APP_VERSION } from '../config';
import { trackPage } from '../core/analytics';
import { storageAvailable } from '../core/storage';

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    trackPage(pathname);
  }, [pathname]);
  const canStore = storageAvailable();

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link to="/" className="brand" aria-label="Campus Compass home">
            <span className="brand-mark" aria-hidden="true">◈</span> Campus Compass
          </Link>
          <nav aria-label="Main">
            <NavLink to="/dashboard">My guide</NavLink>
            <NavLink to="/explore">Explore</NavLink>
            <NavLink to="/plan">My plan</NavLink>
          </nav>
        </div>
      </header>
      {!canStore && (
        <div className="banner" role="status">
          Your browser is blocking local storage (private mode?). You can browse, but saved items and your profile won't be kept.
        </div>
      )}
      <main id="main" className="wrap">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="wrap">
          <p>
            <strong>Independent student project.</strong> Not affiliated with or endorsed by the University of Illinois.
            Always confirm details on the official page and with your advisor.
          </p>
          <p className="footer-links">
            <Link to="/feedback">Feedback</Link> · <Link to="/privacy">Privacy</Link> · <Link to="/settings">Settings</Link> ·{' '}
            <span>{APP_VERSION}</span>
          </p>
        </div>
      </footer>
    </>
  );
}
