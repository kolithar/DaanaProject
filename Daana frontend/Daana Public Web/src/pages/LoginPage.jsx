import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiService } from "../lib/apiService";
import { setAuthSession } from "../lib/auth";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const isFormValid = email.trim() && password;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    setLoading(true);
    setMessage("");
    try {
      const res = await apiService.login({ email: email.trim().toLowerCase(), password });
      setAuthSession(res);
      navigate("/");
    } catch (err) {
      setMessage(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-login">
      <div className="container auth-page-container auth-page-container-login">
        <div className="login-panel">
          <h1>Welcome back</h1>
          <p>Sign in to continue supporting causes and track your donation impact.</p>
          <ul>
            <li>View your donation history</li>
            <li>Manage profile and preferences</li>
            <li>Support trusted programs faster</li>
          </ul>
        </div>

        <div className="login-card">
          <h3>Login</h3>
          <p className="login-subtitle">Access your donor account in seconds.</p>
          {message && <div className="auth-message auth-message-error">{message}</div>}
          <form onSubmit={onSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="login-password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <div className="form-options">
              <span />
              <Link className="forgot-password" to={`/forgot-password?email=${encodeURIComponent(email.trim())}`}>
                Forgot password?
              </Link>
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading || !isFormValid}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <p className="login-footer-text">
            No account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
