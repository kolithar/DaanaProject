import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiService } from "../lib/apiService";
import { isAuthenticated } from "../lib/auth";
import { assetUrl, resolveImageUrl } from "../lib/image";
import { redirectToPayHere } from "../lib/payhere";
import "./ProgramDetailsPage.css";

export function ProgramDetailsPage() {
  const { slug } = useParams();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CARD");
  const [comments, setComments] = useState("");
  const [slip, setSlip] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setLoadError("");
        const res = await apiService.getProgramBySlug(slug);
        setProgram(res.body || null);
      } catch (e) {
        setLoadError(e.message || "Unable to load program");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const progress = useMemo(() => {
    if (!program) return 0;
    const raised = Number(program.raised || 0);
    const target = Number(program.targetDonationAmount || 0);
    if (!target) return 0;
    return Math.min(100, Math.round((raised / target) * 100));
  }, [program]);

  const amounts = useMemo(() => [1000, 2500, 5000, 10000], []);
  const campaignId = program?.campaignId ?? program?.programId ?? program?.id ?? null;

  const moneyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-LK", {
        style: "currency",
        currency: "LKR",
        maximumFractionDigits: 0,
      }),
    []
  );

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-LK", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    []
  );

  const targetAmount = Number(program?.targetDonationAmount || 0);
  const raisedAmount = Number(program?.raised || 0);
  const remainingAmount = Math.max(0, targetAmount - raisedAmount);
  const startDate = program?.startDate ? new Date(program.startDate) : null;
  const endDate = program?.endDate ? new Date(program.endDate) : null;
  const cleanPhone = String(program?.contactPersonMobile || "").replace(/\s+/g, "");

  const daysLeft = useMemo(() => {
    if (!endDate || !Number.isFinite(endDate.getTime())) return null;
    return Math.max(0, Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
  }, [endDate]);

  const dateText = (date) => {
    if (!date || !Number.isFinite(date.getTime())) return "N/A";
    return dateFormatter.format(date);
  };

  const youtubeEmbedUrl = useMemo(() => {
    const raw = (program?.programVideo || "").trim();
    if (!raw) return "";

    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.replace("www.", "");
      let videoId = "";

      if (host === "youtube.com" || host === "m.youtube.com") {
        if (parsed.pathname === "/watch") {
          videoId = parsed.searchParams.get("v") || "";
        } else if (parsed.pathname.startsWith("/shorts/")) {
          videoId = parsed.pathname.split("/")[2] || "";
        } else if (parsed.pathname.startsWith("/embed/")) {
          videoId = parsed.pathname.split("/")[2] || "";
        }
      } else if (host === "youtu.be") {
        videoId = parsed.pathname.slice(1);
      }

      if (!videoId) return "";
      return `https://www.youtube.com/embed/${videoId}`;
    } catch {
      return "";
    }
  }, [program?.programVideo]);

  const relatedDocuments = useMemo(
    () => [program?.relatedDocument1, program?.relatedDocument2, program?.relatedDocument3].filter(Boolean),
    [program?.relatedDocument1, program?.relatedDocument2, program?.relatedDocument3]
  );

  const submitDonation = async (e) => {
    e.preventDefault();

    if (!campaignId) {
      setFeedback("Program ID is missing in API response. Please contact support.");
      return;
    }

    if (!amount || Number(amount) < 100) {
      setFeedback("Minimum amount is 100");
      return;
    }

    const form = new FormData();
    form.append("campaignId", String(campaignId));
    form.append("actualDonationAmount", amount);
    form.append("paymentMethod", paymentMethod);
    form.append("comments", comments);
    if (paymentMethod !== "CARD" && slip) form.append("paymentSlipUrl", slip);

    try {
      const res = await apiService.processDonation(form, isAuthenticated());
      const checkout = res?.body?.payHereCheckout;
      if (paymentMethod === "CARD" && checkout) {
        redirectToPayHere(checkout);
        return;
      }
      setFeedback(res.message || "Donation submitted");
    } catch (error) {
      setFeedback(error.message || "Donation failed");
    }
  };

  if (loading) {
    return <div className="container program-loading">Loading program details...</div>;
  }

  if (!program) {
    return <div className="container program-loading">{loadError || "Program not found"}</div>;
  }

  return (
    <div className="container program-details-page">
      <section className="program-hero">
        <img
          src={resolveImageUrl(program.programImage || program.programImageUrl)}
          alt={program.programName}
          className="program-hero-image"
          onError={(e) => {
            e.currentTarget.src = assetUrl("slider/youtube thumbnail.webp");
          }}
        />
        <div className="program-hero-overlay" />
        <div className="program-hero-content">
          <span className="program-kicker">
            {program.category?.name || "Community Support"}
            {program.subCategory?.name ? ` / ${program.subCategory.name}` : ""}
          </span>
          <h1>{program.title || program.programName}</h1>
          <p>{program.programName}</p>
          <div className="program-hero-meta">
            <span>{program.programLocation || "Location not specified"}</span>
            <span>{daysLeft === null ? "Timeline unavailable" : `${daysLeft} days left`}</span>
          </div>
        </div>
      </section>

      <section className="program-progress-card">
        <div>
          <h3>{moneyFormatter.format(raisedAmount)} raised</h3>
          <p>
            Target: {moneyFormatter.format(targetAmount)} | Remaining: {moneyFormatter.format(remainingAmount)}
          </p>
        </div>
        <div className="program-progress-right">
          <span>{progress}% funded</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <div className="program-layout">
        <main className="program-main">
          <section className="program-card">
            <h2>About this program</h2>
            <p>{program.description || "No description available."}</p>
            <div className="program-info-grid">
              <div>
                <strong>Start Date</strong>
                <span>{dateText(startDate)}</span>
              </div>
              <div>
                <strong>End Date</strong>
                <span>{dateText(endDate)}</span>
              </div>
              <div>
                <strong>Category</strong>
                <span>{program.category?.name || "N/A"}</span>
              </div>
              <div>
                <strong>Subcategory</strong>
                <span>{program.subCategory?.name || "N/A"}</span>
              </div>
            </div>
          </section>

          {youtubeEmbedUrl && (
            <section className="program-card">
              <h2>Program video</h2>
              <div className="program-video-wrap">
                <iframe
                  src={youtubeEmbedUrl}
                  title={`${program.programName} video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </section>
          )}

          {relatedDocuments.length > 0 && (
            <section className="program-card">
              <h2>Related documents</h2>
              <div className="program-doc-list">
                {relatedDocuments.map((doc, idx) => (
                  <a key={`${doc}-${idx}`} href={doc} target="_blank" rel="noreferrer" className="program-doc-link">
                    View document {idx + 1}
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className="program-card">
            <h2>Charity details</h2>
            <div className="program-charity-row">
              <img
                src={resolveImageUrl(program.charity?.charityLogo)}
                alt={program.charity?.name || "Charity logo"}
                className="program-charity-logo"
                onError={(e) => {
                  e.currentTarget.src = assetUrl("slider/youtube thumbnail.webp");
                }}
              />
              <div>
                <h4>{program.charity?.name || "Charity name unavailable"}</h4>
                <p>{program.charity?.charityDescription || "No charity description available."}</p>
                <small>Representative: {program.charity?.charityRepresentPerson || "N/A"}</small>
              </div>
            </div>
          </section>
        </main>

        <aside className="program-side">
          {loadError && <div className="auth-message auth-message-error">{loadError}</div>}
          {feedback && <div className="auth-message auth-message-error">{feedback}</div>}

          <div className="donation-form program-donation-form">
            <h3>Donate to this program</h3>
            {!campaignId && (
              <div className="auth-message auth-message-error">
                This response does not include campaignId, so donation submit cannot be completed yet.
              </div>
            )}
            <div className="program-amount-chips">
              {amounts.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`program-amount-chip ${String(item) === amount ? "is-active" : ""}`}
                  onClick={() => setAmount(String(item))}
                >
                  {moneyFormatter.format(item)}
                </button>
              ))}
            </div>
            <form onSubmit={submitDonation}>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  min="100"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  placeholder="Minimum 100"
                />
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="CARD">Card (PayHere)</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>
              <div className="form-group">
                <label>Comments</label>
                <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={3} />
              </div>
              {paymentMethod !== "CARD" && (
                <div className="form-group">
                  <label>Payment Slip (optional)</label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setSlip(e.target.files?.[0] || null)} />
                </div>
              )}
              <button className="btn btn-primary btn-full" type="submit" disabled={!campaignId}>
                Donate
              </button>
            </form>
          </div>

          <div className="program-card">
            <h3>Contact person</h3>
            <div className="program-contact-list">
              <p>{program.contactPersonName || "N/A"}</p>
              {program.contactPersonEmail ? (
                <a href={`mailto:${program.contactPersonEmail}`}>{program.contactPersonEmail}</a>
              ) : (
                <span>Email not available</span>
              )}
              {cleanPhone ? <a href={`tel:${cleanPhone}`}>{program.contactPersonMobile}</a> : <span>Phone not available</span>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
