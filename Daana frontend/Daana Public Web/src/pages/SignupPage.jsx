import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiService } from "../lib/apiService";

export function SignupPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const passwordRules = {
    minLength: form.password.length >= 8,
    hasUpper: /[A-Z]/.test(form.password),
    hasNumber: /\d/.test(form.password),
  };
  const isPasswordValid = passwordRules.minLength && passwordRules.hasUpper && passwordRules.hasNumber;
  const isFormValid =
    form.firstName.trim() &&
    form.lastName.trim() &&
    form.email.trim() &&
    form.password &&
    isPasswordValid;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    setLoading(true);
    setMessage("");
    try {
      const payload = {
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
      };
      const res = await apiService.signup(payload);
      if (!res.success) throw new Error(res.message || "Signup failed");
      localStorage.setItem("pendingVerificationEmail", payload.email);
      navigate(`/verify-email?email=${encodeURIComponent(payload.email)}`);
    } catch (err) {
      setMessage(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-signup">
      <div className="container auth-page-container">
        <div className="signup-panel">
          <h1>Join Daana</h1>
          <p>Create your donor account and start supporting causes you care about.</p>
          <ul>
            <li>Track your donations in one place</li>
            <li>Save your profile for faster giving</li>
            <li>Get updates from campaigns you support</li>
          </ul>
        </div>

        <div className="signup-card">
          <h3>Create Account</h3>
          {message && <div className="auth-message auth-message-error">{message}</div>}
          <form onSubmit={onSubmit} className="signup-form">
            <div className="signup-grid">
              <div className="form-group">
                <label htmlFor="first-name">First Name</label>
                <input
                  id="first-name"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  placeholder="John"
                  autoComplete="given-name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="last-name">Last Name</label>
                <input
                  id="last-name"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  placeholder="Doe"
                  autoComplete="family-name"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="signup-password-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <ul className="signup-password-hints">
                <li className={passwordRules.minLength ? "ok" : ""}>At least 8 characters</li>
                <li className={passwordRules.hasUpper ? "ok" : ""}>One uppercase letter</li>
                <li className={passwordRules.hasNumber ? "ok" : ""}>One number</li>
              </ul>
            </div>

            <button className="btn btn-primary btn-full" type="submit" disabled={loading || !isFormValid}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
          <p className="signup-footer-text">
            Already registered? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
