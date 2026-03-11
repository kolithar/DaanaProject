import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiService } from "../lib/apiService";

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const email = useMemo(() => params.get("email") || localStorage.getItem("pendingVerificationEmail") || "", [params]);
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const navigate = useNavigate();

  const onVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setMessageType("error");
      return setMessage("OTP must be exactly 6 digits.");
    }
    setLoading(true);
    setMessage("");
    setMessageType("");
    try {
      const res = await apiService.verifyOtp(email, otp);
      if (!res.success) throw new Error(res.message || "Verification failed");
      localStorage.removeItem("pendingVerificationEmail");
      setMessageType("success");
      setMessage("Email verified. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setMessageType("error");
      setMessage(err.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (resendCooldown > 0 || resendLoading || !email) return;
    setResendLoading(true);
    setMessage("");
    setMessageType("");
    try {
      const res = await apiService.resendOtp(email);
      setMessageType("success");
      setMessage(res.message || "OTP resent successfully");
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
    } catch (e) {
      setMessageType("error");
      setMessage(e.message || "Resend failed");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-verify">
      <div className="container auth-page-container auth-page-container-verify">
        <div className="verify-panel">
          <h1>Verify your email</h1>
          <p>Enter the 6-digit code sent to your inbox to activate your account.</p>
          <div className="verify-email-preview">{email || "No email found. Please signup again."}</div>
        </div>

        <div className="verify-card">
          <h3>Email Verification</h3>
          <p className="verify-subtitle">We sent a one-time password to your email address.</p>
          {message && (
            <div className={`auth-message ${messageType === "success" ? "auth-message-success" : "auth-message-error"}`}>
              {message}
            </div>
          )}
          <form onSubmit={onVerify} className="verify-form">
            <div className="form-group">
              <label htmlFor="otp">OTP Code</label>
              <input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                className="otp-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                maxLength={6}
                placeholder="000000"
                required
              />
              <small className="verify-help-text">Use the latest OTP email if you requested multiple codes.</small>
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading || otp.length !== 6 || !email}>
              {loading ? "Verifying..." : "Verify Email"}
            </button>
          </form>
          <button
            className="btn btn-outline verify-resend-btn"
            onClick={onResend}
            type="button"
            disabled={resendLoading || resendCooldown > 0 || !email}
          >
            {resendLoading ? "Resending..." : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
          </button>
        </div>
      </div>
    </div>
  );
}
