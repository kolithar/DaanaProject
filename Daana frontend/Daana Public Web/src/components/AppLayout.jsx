import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearAuthSession, getUser, isAuthenticated } from "../lib/auth";
import { assetUrl } from "../lib/image";

export function AppLayout() {
  const user = getUser();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const onLogout = () => {
    clearAuthSession();
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <img
              src={assetUrl("logo/Danna-logo.webp")}
              alt="Daana.lk"
              className="logo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <ul className="nav-menu">
            <li><NavLink className="nav-link" to="/">Home</NavLink></li>
            <li><NavLink className="nav-link" to="/search-programs">Programs</NavLink></li>
            <li><NavLink className="nav-link" to="/charity-registration">Charity Register</NavLink></li>
            {isAuthenticated() ? (
              <>
                <li><NavLink className="nav-link" to="/donor-profile">Profile</NavLink></li>
                <li><NavLink className="nav-link" to="/donation-history">History</NavLink></li>
                <li><button className="btn btn-outline" onClick={onLogout}>Logout</button></li>
              </>
            ) : (
              <li className="nav-auth">
                <Link to="/login" className="btn btn-outline">Login</Link>
                <Link to="/signup" className="btn btn-primary">Sign Up</Link>
              </li>
            )}
            {user?.fullName && <li style={{ marginLeft: 8, fontWeight: 600 }}>{user.fullName}</li>}
          </ul>
        </div>
      </nav>
      <main style={{ marginTop: 90 }}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <img
                src={assetUrl("logo/Danna-logo.webp")}
                alt="Daana.lk"
                className="logo"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <p>
              Daana.lk helps donors discover trusted causes and support meaningful programs across Sri Lanka.
            </p>
            <div className="social-links" aria-label="Social links">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">FB</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">YT</a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/search-programs">Programs</Link></li>
              <li><Link to="/charity-registration">Charity Register</Link></li>
              <li><Link to="/donation-history">Donation History</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact</h4>
            <ul>
              <li><a href="mailto:support@daana.lk">support@daana.lk</a></li>
              <li><a href="tel:+94112345678">+94 11 234 5678</a></li>
              <li>Colombo, Sri Lanka</li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Stay Updated</h4>
            <p>Get new program updates and donation impact stories.</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Enter your email" aria-label="Email address" />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© {currentYear} Daana.lk. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
