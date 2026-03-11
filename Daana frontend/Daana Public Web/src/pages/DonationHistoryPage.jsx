import { useEffect, useState } from "react";
import { apiService } from "../lib/apiService";

export function DonationHistoryPage() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");

  const load = async (targetPage = 0) => {
    setMessage("");
    try {
      const res = await apiService.getDonorDonations(
        targetPage,
        10,
        startDate ? startDate.replaceAll("-", "/") : null,
        endDate ? endDate.replaceAll("-", "/") : null
      );
      setData(res.body || null);
      setPage(targetPage);
    } catch (e) {
      setMessage(e.message || "Failed to load donations");
    }
  };

  useEffect(() => {
    load(0);
  }, []);

  const list = data?.content || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="container" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <h2>Donation History</h2>
      {message && <div className="auth-message auth-message-error">{message}</div>}
      <div className="donation-form" style={{ marginBottom: 16 }}>
        <div className="form-group">
          <label>Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label>End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => load(0)}>Apply</button>
      </div>

      <div className="testimonials-grid">
        {list.map((d) => (
          <div className="testimonial-card" key={d.donationId}>
            <div className="testimonial-content">
              <h4>{d.campaignTitle}</h4>
              <p>Status: {d.status}</p>
              <p>Amount: Rs. {Number(d.actualDonationAmount || 0).toLocaleString()}</p>
              <p>Payment: {d.paymentMethod}</p>
              <p>Ref: {d.paymentReferenceNumber}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <button className="btn btn-outline" disabled={page <= 0} onClick={() => load(page - 1)}>Prev</button>
        <span>Page {page + 1} / {Math.max(totalPages, 1)}</span>
        <button className="btn btn-outline" disabled={page >= totalPages - 1} onClick={() => load(page + 1)}>Next</button>
      </div>
    </div>
  );
}
