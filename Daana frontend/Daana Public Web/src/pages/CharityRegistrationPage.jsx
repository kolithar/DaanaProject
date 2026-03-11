import { useState } from "react";
import { apiService } from "../lib/apiService";
import "./CharityRegistrationPage.css";

export function CharityRegistrationPage() {
  const [step, setStep] = useState(1);
  const [charityId, setCharityId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [step1, setStep1] = useState({
    name: "",
    email: "",
    password: "",
    executionType: "ORGANIZATION",
    website: "",
    description: "",
    mobileNumber: "",
    nicNumberOrRegistrationNumber: "",
    contactPersonName: "",
    contactPersonMobile: "",
    contactPersonEmail: "",
  });
  const [step2, setStep2] = useState({
    documentType: "BUSINESS_REGISTRATION_CERTIFICATE",
    bankName: "",
    branchName: "",
    accountHolderName: "",
    swiftCode: "",
    accountNumber: "",
    documentFile: null,
    logoFile: null,
  });
  const [otpCode, setOtpCode] = useState("");

  const step1OrganizationFields = [
    { key: "name", label: "Organization / Person Name", type: "text", placeholder: "Hope Foundation" },
    { key: "email", label: "Official Email", type: "email", placeholder: "hello@charity.org" },
    { key: "password", label: "Password", type: "password", placeholder: "Create a secure password" },
    { key: "website", label: "Website (Optional)", type: "url", placeholder: "https://charity.org", optional: true },
    { key: "description", label: "Description", type: "textarea", placeholder: "Tell us about your mission and impact." },
    { key: "mobileNumber", label: "Mobile Number", type: "tel", placeholder: "94771234567", inputMode: "numeric" },
    {
      key: "nicNumberOrRegistrationNumber",
      label: "NIC / Registration Number",
      type: "text",
      placeholder: "PV12345 or NIC number",
    },
  ];

  const step1ContactFields = [
    { key: "contactPersonName", label: "Contact Person Name", type: "text", placeholder: "Jane Doe" },
    { key: "contactPersonMobile", label: "Contact Person Mobile", type: "tel", placeholder: "94770001122", inputMode: "numeric" },
    { key: "contactPersonEmail", label: "Contact Person Email", type: "email", placeholder: "jane@charity.org" },
  ];

  const step2BankFields = [
    { key: "bankName", label: "Bank Name", placeholder: "Commercial Bank" },
    { key: "branchName", label: "Branch Name", placeholder: "Colombo Main Branch" },
    { key: "accountHolderName", label: "Account Holder Name", placeholder: "Hope Foundation" },
    { key: "swiftCode", label: "SWIFT Code", placeholder: "ABCDLKLX" },
    { key: "accountNumber", label: "Account Number", placeholder: "1234567890" },
  ];

  const setSuccess = (text) => {
    setMessageType("success");
    setMessage(text);
  };

  const setError = (text) => {
    setMessageType("error");
    setMessage(text);
  };

  const submitStep1 = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const payload = {
        ...step1,
        mobileNumber: Number(step1.mobileNumber),
        contactPersonMobile: Number(step1.contactPersonMobile),
      };
      const res = await apiService.charityRegisterStep1(payload);
      if (!res.success) throw new Error(res.message || "Step 1 failed");
      setCharityId(res.body?.id);
      setStep(2);
      setSuccess("Step 1 completed. Continue with banking and verification documents.");
    } catch (e1) {
      setError(e1.message || "Step 1 failed");
    } finally {
      setLoading(false);
    }
  };

  const submitStep2 = async (e) => {
    e.preventDefault();
    if (!charityId) return setError("Missing charity ID from step 1");
    setMessage("");
    setLoading(true);
    try {
      const form = new FormData();
      form.append("id", charityId);
      form.append("documentType", step2.documentType);
      form.append("bankName", step2.bankName);
      form.append("branchName", step2.branchName);
      form.append("accountHolderName", step2.accountHolderName);
      form.append("swiftCode", step2.swiftCode);
      form.append("accountNumber", step2.accountNumber);
      if (step2.documentFile) form.append("documentFile", step2.documentFile);
      if (step2.logoFile) form.append("logoFile", step2.logoFile);
      const res = await apiService.charityRegisterStep2(form);
      if (!res.success) throw new Error(res.message || "Step 2 failed");
      setStep(3);
      setSuccess("Step 2 completed. Enter the OTP sent to your email.");
    } catch (e2) {
      setError(e2.message || "Step 2 failed");
    } finally {
      setLoading(false);
    }
  };

  const submitStep3 = async (e) => {
    e.preventDefault();
    if (!charityId) return setError("Missing charity ID");
    setLoading(true);
    try {
      const res = await apiService.charityRegisterStep3({ id: charityId, otpCode });
      if (!res.success) throw new Error(res.message || "Verification failed");
      setSuccess("Registration completed successfully. Your request is under review.");
      setStep(4);
    } catch (e3) {
      setError(e3.message || "Step 3 failed");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setResendingOtp(true);
    try {
      const res = await apiService.charityResendOtp(step1.email);
      setSuccess(res.message || "OTP resent");
    } catch (e) {
      setError(e.message || "Failed to resend OTP");
    } finally {
      setResendingOtp(false);
    }
  };

  return (
    <div className="auth-page charity-register-page">
      <div className="container charity-register-container">
        <aside className="charity-register-panel">
          <h1>Charity Onboarding</h1>
          <p>Complete 3 quick steps to submit your organization for review.</p>
          <ul>
            <li>Provide organization and contact information</li>
            <li>Add banking details with required documents</li>
            <li>Verify your email with a one-time code</li>
          </ul>
        </aside>

        <section className="charity-register-card">
          <div className="charity-register-header">
            <h2>Charity Registration</h2>
            <p>Step {Math.min(step, 3)} of 3</p>
          </div>

          <div className="charity-register-progress" aria-label="Registration steps">
            <span className={`progress-chip ${step >= 1 ? "active" : ""}`}>1. Organization</span>
            <span className={`progress-chip ${step >= 2 ? "active" : ""}`}>2. Bank & Documents</span>
            <span className={`progress-chip ${step >= 3 ? "active" : ""}`}>3. Email Verification</span>
          </div>

          {message && <div className={`auth-message ${messageType === "success" ? "auth-message-success" : "auth-message-error"}`}>{message}</div>}

          {step === 1 && (
            <form onSubmit={submitStep1} className="charity-register-form">
              <h3>Organization Details</h3>
              <div className="charity-grid">
                <div className="form-group">
                  <label htmlFor="executionType">Execution Type</label>
                  <select
                    id="executionType"
                    value={step1.executionType}
                    onChange={(e) => setStep1({ ...step1, executionType: e.target.value })}
                  >
                    <option value="ORGANIZATION">Organization</option>
                    <option value="PERSON">Person</option>
                  </select>
                </div>

                {step1OrganizationFields.map((field) => (
                  <div className={`form-group ${field.type === "textarea" ? "full-width" : ""}`} key={field.key}>
                    <label htmlFor={field.key}>{field.label}</label>
                    {field.type === "textarea" ? (
                      <textarea
                        id={field.key}
                        value={step1[field.key]}
                        onChange={(e) => setStep1({ ...step1, [field.key]: e.target.value })}
                        placeholder={field.placeholder}
                        required={!field.optional}
                        rows={4}
                      />
                    ) : (
                      <input
                        id={field.key}
                        type={field.type}
                        inputMode={field.inputMode}
                        value={step1[field.key]}
                        onChange={(e) => setStep1({ ...step1, [field.key]: e.target.value })}
                        placeholder={field.placeholder}
                        autoComplete="off"
                        required={!field.optional}
                      />
                    )}
                  </div>
                ))}
              </div>

              <h3>Contact Person</h3>
              <div className="charity-grid">
                {step1ContactFields.map((field) => (
                  <div className="form-group" key={field.key}>
                    <label htmlFor={field.key}>{field.label}</label>
                    <input
                      id={field.key}
                      type={field.type}
                      inputMode={field.inputMode}
                      value={step1[field.key]}
                      onChange={(e) => setStep1({ ...step1, [field.key]: e.target.value })}
                      placeholder={field.placeholder}
                      autoComplete="off"
                      required
                    />
                  </div>
                ))}
              </div>

              <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
                {loading ? "Saving details..." : "Continue"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={submitStep2} className="charity-register-form">
              <h3>Banking & Documents</h3>
              <div className="charity-grid">
                <div className="form-group">
                  <label htmlFor="documentType">Document Type</label>
                  <select
                    id="documentType"
                    value={step2.documentType}
                    onChange={(e) => setStep2({ ...step2, documentType: e.target.value })}
                  >
                    <option value="BUSINESS_REGISTRATION_CERTIFICATE">Business Registration Certificate</option>
                    <option value="ID_CARD">ID Card</option>
                  </select>
                </div>

                {step2BankFields.map((field) => (
                  <div className="form-group" key={field.key}>
                    <label htmlFor={field.key}>{field.label}</label>
                    <input
                      id={field.key}
                      value={step2[field.key]}
                      onChange={(e) => setStep2({ ...step2, [field.key]: e.target.value })}
                      placeholder={field.placeholder}
                      autoComplete="off"
                      required
                    />
                  </div>
                ))}

                <div className="form-group full-width">
                  <label htmlFor="documentFile">Document File</label>
                  <input
                    id="documentFile"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setStep2({ ...step2, documentFile: e.target.files?.[0] || null })}
                    required
                  />
                  <small className="file-hint">{step2.documentFile ? `Selected: ${step2.documentFile.name}` : "Accepted: PDF, JPG, JPEG, PNG"}</small>
                </div>

                <div className="form-group full-width">
                  <label htmlFor="logoFile">Logo File (Optional)</label>
                  <input
                    id="logoFile"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) => setStep2({ ...step2, logoFile: e.target.files?.[0] || null })}
                  />
                  <small className="file-hint">{step2.logoFile ? `Selected: ${step2.logoFile.name}` : "Accepted: JPG, JPEG, PNG, WEBP"}</small>
                </div>
              </div>

              <div className="charity-register-actions">
                <button className="btn btn-outline" type="button" onClick={() => setStep(1)}>
                  Back
                </button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? "Uploading..." : "Continue"}
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={submitStep3} className="charity-register-form">
              <h3>Email Verification</h3>
              <p className="otp-help">Enter the 6-digit code sent to {step1.email || "your email"}.</p>
              <div className="form-group">
                <label htmlFor="otpCode">OTP Code</label>
                <input
                  id="otpCode"
                  className="otp-field"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  required
                />
              </div>
              <div className="charity-register-actions">
                <button className="btn btn-outline" type="button" onClick={() => setStep(2)}>
                  Back
                </button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? "Verifying..." : "Complete"}
                </button>
                <button className="btn btn-outline" type="button" onClick={resendOtp} disabled={resendingOtp}>
                  {resendingOtp ? "Resending..." : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="charity-register-complete">
              <h3>Registration Completed</h3>
              <p>Thanks for registering your charity. Our team will review your details and contact you soon.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
