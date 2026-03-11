import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiService } from "../lib/apiService";

export function ForgotPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const defaultEmail = useMemo(() => params.get("email") || "", [params]);
  const [email, setEmail] = useState(defaultEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const canSubmitEmail = email.trim().length > 0;
  const canSubmitReset =
    otp.length === 6 && newPassword.length >= 8 && confirmPassword.length >= 8 && newPassword === confirmPassword;

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  const startCooldown = () => {
    setResendCooldown(30);
    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!canSubmitEmail) return;

    setLoading(true);
    showMessage("", "");
    try {
      const payload = { email: email.trim().toLowerCase() };
      const res = await apiService.forgotPassword(payload);
      if (!res.success) throw new Error(res.message || "Failed to send reset code");
      showMessage(res.message || "Reset code sent successfully", "success");
      setStep(2);
      startCooldown();
    } catch (err) {
      showMessage(err.message || "Failed to send reset code", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || resendLoading || !email.trim()) return;

    setResendLoading(true);
    showMessage("", "");
    try {
      const payload = { email: email.trim().toLowerCase() };
      const res = await apiService.forgotPassword(payload);
      if (!res.success) throw new Error(res.message || "Failed to resend reset code");
      showMessage(res.message || "Reset code resent successfully", "success");
      startCooldown();
    } catch (err) {
      showMessage(err.message || "Failed to resend reset code", "error");
    } finally {
      setResendLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!canSubmitReset) return;

    setLoading(true);
    showMessage("", "");
    try {
      const payload = {
        email: email.trim().toLowerCase(),
        otpCode: otp,
        newPassword,
      };
      const res = await apiService.resetPassword(payload);
      if (!res.success) throw new Error(res.message || "Failed to reset password");
      showMessage(res.message || "Password reset successful. Redirecting to login...", "success");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      showMessage(err.message || "Failed to reset password", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-login">
      <div className="container auth-page-container auth-page-container-login">
        <div className="login-panel">
          <h1>Forgot your password?</h1>
          <p>Reset your account password and continue supporting causes you care about.</p>
          <ul>
            <li>Enter your registered donor email</li>
            <li>Use the 6-digit code from your inbox</li>
            <li>Create a new secure password</li>
          </ul>
        </div>

        <div className="login-card">
          <h3>{step === 1 ? "Reset Password" : "Verify & Reset"}</h3>
          <p className="login-subtitle">
            {step === 1
              ? "We will send a one-time code to your email."
              : "Enter the OTP and create your new password."}
          </p>

          {message && (
            <div className={`auth-message ${messageType === "success" ? "auth-message-success" : "auth-message-error"}`}>
              {message}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendCode} className="login-form">
              <div className="form-group">
                <label htmlFor="forgot-email">Email</label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={loading || !canSubmitEmail}>
                {loading ? "Sending code..." : "Send Reset Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="login-form">
              <div className="form-group">
                <label htmlFor="reset-email">Email</label>
                <input id="reset-email" type="email" value={email} readOnly />
              </div>
              <div className="form-group">
                <label htmlFor="reset-otp">OTP Code</label>
                <input
                  id="reset-otp"
                  inputMode="numeric"
                  className="otp-input"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  maxLength={6}
                  placeholder="000000"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="new-password">New Password</label>
                <div className="login-password-wrap">
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    minLength={8}
                    autoComplete="new-password"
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
              <div className="form-group">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={loading || !canSubmitReset}>
                {loading ? "Resetting password..." : "Reset Password"}
              </button>
              <button
                className="btn btn-outline verify-resend-btn"
                onClick={handleResendCode}
                type="button"
                disabled={resendLoading || resendCooldown > 0}
              >
                {resendLoading ? "Resending..." : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
              </button>
            </form>
          )}

          <p className="login-footer-text">
            Remembered your password? <Link to="/login">Back to login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
