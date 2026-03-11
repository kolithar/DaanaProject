import { useEffect, useState } from "react";
import { apiService } from "../lib/apiService";

export function DonorProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", gender: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const res = await apiService.getDonorProfile();
      const body = res.body || {};
      setProfile(body);
      setForm({
        firstName: body.firstName || "",
        lastName: body.lastName || "",
        gender: body.gender || "",
      });
    } catch (e) {
      setMessage(e.message || "Failed to load profile");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await apiService.updateDonorProfile(form);
      if (!res.success) throw new Error(res.message || "Update failed");
      setMessage("Profile updated");
      await load();
    } catch (err) {
      setMessage(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 20, maxWidth: 700 }}>
      <h2>Donor Profile</h2>
      {message && <div className="auth-message auth-message-error">{message}</div>}
      {profile && (
        <div style={{ marginBottom: 16 }}>
          <p><b>Email:</b> {profile.email}</p>
          <p><b>Customer ID:</b> {profile.uniqueCustomerId}</p>
        </div>
      )}
      <div className="donation-form">
        <form onSubmit={onSave}>
          <div className="form-group">
            <label>First Name</label>
            <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Gender</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} required>
              <option value="">Select</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <button className="btn btn-primary btn-full" disabled={loading} type="submit">
            {loading ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}
