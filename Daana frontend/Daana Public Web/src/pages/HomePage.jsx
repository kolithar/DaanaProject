import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../lib/apiService";
import { isAuthenticated } from "../lib/auth";
import { assetUrl, resolveImageUrl } from "../lib/image";
import { redirectToPayHere } from "../lib/payhere";
import "./HomePage.css";

export function HomePage() {
  const heroSlides = useMemo(
    () => [
      assetUrl("slider/youtube thumbnail.webp"),
      assetUrl("slider/youtube thumbnail-1.webp"),
      assetUrl("slider/youtube thumbnail-2.webp"),
    ],
    []
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [latest, setLatest] = useState([]);
  const [donation, setDonation] = useState({ amount: "", campaignId: "", paymentMethod: "CARD" });
  const [programQuery, setProgramQuery] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const moneyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-LK", {
        style: "currency",
        currency: "LKR",
        maximumFractionDigits: 0,
      }),
    []
  );

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, trendRes, latestRes] = await Promise.all([
          apiService.getCategories(),
          apiService.getTrendingPrograms(),
          apiService.getLatestPrograms(),
        ]);
        setCategories(catRes?.body || []);
        setTrending(trendRes?.body || []);
        setLatest(latestRes?.body || []);
      } catch (e) {
        setMessage(e.message || "Failed to load home data");
      }
    };
    load();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const programs = useMemo(() => [...trending, ...latest], [trending, latest]);
  const selectablePrograms = useMemo(() => {
    const uniquePrograms = new Map();
    programs.forEach((program) => {
      const id = String(program?.programId || "");
      if (!id || uniquePrograms.has(id)) return;
      uniquePrograms.set(id, program);
    });
    return Array.from(uniquePrograms.values());
  }, [programs]);
  const featuredCampaigns = useMemo(() => {
    const DAY_MS = 1000 * 60 * 60 * 24;

    return programs
      .map((program) => {
        const targetAmount = Number(program.targetDonationAmount || program.targetAmount || 0);
        const raisedAmount = Number(program.raised || program.currentAmount || 0);
        const fundedPercent =
          targetAmount > 0 ? Math.min(100, Math.round((raisedAmount / targetAmount) * 100)) : 0;
        const endDateRaw = program.endDate || program.programEndDate;
        const endDate = endDateRaw ? new Date(endDateRaw) : null;
        const daysLeft =
          endDate && Number.isFinite(endDate.getTime())
            ? Math.max(0, Math.ceil((endDate.getTime() - Date.now()) / DAY_MS))
            : null;

        return {
          ...program,
          targetAmount,
          raisedAmount,
          fundedPercent,
          daysLeft,
        };
      })
      .sort((a, b) => {
        if (a.daysLeft === null && b.daysLeft === null) return 0;
        if (a.daysLeft === null) return 1;
        if (b.daysLeft === null) return -1;
        return a.daysLeft - b.daysLeft;
      })
      .slice(0, 6);
  }, [programs]);
  const successStories = useMemo(
    () => [
      {
        id: "school-lunch",
        title: "School meal support for rural students",
        beforeImage: assetUrl("slider/youtube thumbnail.webp"),
        afterImage: assetUrl("slider/youtube thumbnail-1.webp"),
        testimonial:
          "Before this campaign, many children came to class without breakfast. With donor support, attendance improved and students can focus on learning.",
        person: "Community coordinator, Monaragala",
      },
      {
        id: "medical-relief",
        title: "Medical relief for low-income families",
        beforeImage: assetUrl("slider/youtube thumbnail-1.webp"),
        afterImage: assetUrl("slider/youtube thumbnail-2.webp"),
        testimonial:
          "Emergency treatment became possible for families who had no immediate funds. Donations helped them access medicine and follow-up care quickly.",
        person: "Local volunteer team, Kurunegala",
      },
    ],
    []
  );

  const onDonateQuick = async (e) => {
    e.preventDefault();
    if (!donation.amount || Number(donation.amount) < 100) {
      setMessage("Minimum donation amount is 100");
      return;
    }
    if (!donation.campaignId) {
      setMessage("Please select a valid program");
      return;
    }
    const form = new FormData();
    form.append("campaignId", donation.campaignId);
    form.append("actualDonationAmount", donation.amount);
    form.append("paymentMethod", donation.paymentMethod);
    form.append("comments", "Quick donation from React app");
    try {
      const res = await apiService.processDonation(form, isAuthenticated());
      const checkout = res?.body?.payHereCheckout;
      if (donation.paymentMethod === "CARD" && checkout) {
        redirectToPayHere(checkout);
        return;
      }
      setMessage(res?.message || "Donation submitted successfully");
    } catch (e1) {
      setMessage(e1.message || "Donation failed");
    }
  };

  const onViewProgram = (program) => {
    const slug = program?.urlSlug || program?.urlName;
    if (!slug) {
      navigate("/search-programs");
      return;
    }
    navigate(`/program/${encodeURIComponent(slug)}`);
  };
  const onProgramQueryChange = (value) => {
    setProgramQuery(value);
    const normalized = value.trim().toLowerCase();
    if (!normalized) {
      setDonation((d) => ({ ...d, campaignId: "" }));
      return;
    }
    const matchedProgram = selectablePrograms.find(
      (program) => (program?.programName || "").trim().toLowerCase() === normalized
    );
    setDonation((d) => ({ ...d, campaignId: matchedProgram ? String(matchedProgram.programId) : "" }));
  };

  return (
    <div className="container home-page">
      <section className="home-hero">
        <div className="home-hero-media">
          <img
            src={heroSlides[activeSlide]}
            alt={`Daana slider ${activeSlide + 1}`}
            className="home-hero-image"
            onError={(e) => {
              e.currentTarget.src = assetUrl("slider/youtube thumbnail.webp");
            }}
          />
          <div className="home-hero-overlay" />
          <div className="home-hero-content">
            <span className="home-hero-kicker">Trusted community giving</span>
            <h1>Support meaningful causes across Sri Lanka</h1>
            <p>
              Discover verified programs, donate securely, and help people and communities in need.
            </p>
            <div className="home-hero-actions">
              <button className="btn btn-primary" onClick={() => navigate("/search-programs")}>
                Explore Programs
              </button>
              <a className="btn btn-secondary" href="#donate">
                Donate Now
              </a>
            </div>
          </div>
          <div className="home-hero-dots">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveSlide(index)}
                className={`home-hero-dot ${activeSlide === index ? "is-active" : ""}`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="home-intro section-header">
        <h2>Give with confidence through Daana.lk</h2>
        <p>
          Browse top campaigns, discover new causes, and make your contribution in a few clicks.
        </p>
      </section>

      {message && <div className="auth-message auth-message-error">{message}</div>}

      <section className="categories home-section">
        <div className="section-header">
          <h2>Categories</h2>
          <p>{categories.length} available categories</p>
        </div>
        <div className="home-categories-grid">
          {categories.slice(0, 6).map((c) => (
            <div key={c.id} className="home-category-card">
              <div className="home-category-icon">{(c.name || "C").charAt(0).toUpperCase()}</div>
              <div>
                <div className="home-category-name">{c.name}</div>
                <div className="home-category-count">{c.subCategories?.length || 0} subcategories</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>Featured Campaigns</h2>
          <p>Urgent campaigns to support right now</p>
        </div>
        <div className="home-programs-grid">
          {featuredCampaigns.map((p) => (
            <div className="home-program-card" key={`${p.programId}-${p.programName}`}>
              <img
                src={resolveImageUrl(p.programImageUrl || p.programImage || p.image)}
                alt={p.programName}
                className="home-program-image"
                onError={(e) => {
                  e.currentTarget.src = assetUrl("slider/youtube thumbnail.webp");
                }}
              />
              <div className="home-program-content">
                <h4>{p.programName}</h4>
                <p>{p.programDescription || p.description || "No description available yet."}</p>
                <div className="home-campaign-meta">
                  <span>{p.fundedPercent}% funded</span>
                  <span>{p.daysLeft === null ? "Timeline unavailable" : `${p.daysLeft} days left`}</span>
                </div>
                <div className="home-campaign-progress">
                  <div className="home-campaign-progress-fill" style={{ width: `${p.fundedPercent}%` }} />
                </div>
                <div className="home-campaign-money">
                  <small>Raised: {moneyFormatter.format(p.raisedAmount)}</small>
                  <small>Target: {moneyFormatter.format(p.targetAmount)}</small>
                </div>
              </div>
              <div className="home-program-actions">
                <button className="btn btn-primary" onClick={() => onViewProgram(p)}>
                  View Program
                </button>
              </div>
            </div>
          ))}
        </div>
        {featuredCampaigns.length === 0 && (
          <div className="home-empty">
            No programs available right now. Please check back soon.
          </div>
        )}
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>Select a cause, donate securely, and receive your donation update.</p>
        </div>
        <div className="home-steps-grid">
          <article className="home-step-card">
            <span className="home-step-number">1</span>
            <h4>Select a cause</h4>
            <p>Explore verified campaigns and choose the program that matches your values.</p>
          </article>
          <article className="home-step-card">
            <span className="home-step-number">2</span>
            <h4>Donate securely</h4>
            <p>Use trusted payment options through our protected checkout process.</p>
          </article>
          <article className="home-step-card">
            <span className="home-step-number">3</span>
            <h4>Get update and receipt</h4>
            <p>Track campaign progress and keep a clear record of your contribution.</p>
          </article>
        </div>
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>Success Stories</h2>
          <p>Real impact from donors and community partners.</p>
        </div>
        <div className="home-stories-grid">
          {successStories.map((story) => (
            <article key={story.id} className="home-story-card">
              <h4>{story.title}</h4>
              <div className="home-story-images">
                <div className="home-story-image-wrap">
                  <span>Before</span>
                  <img src={story.beforeImage} alt={`${story.title} before`} />
                </div>
                <div className="home-story-image-wrap">
                  <span>After</span>
                  <img src={story.afterImage} alt={`${story.title} after`} />
                </div>
              </div>
              <p className="home-story-text">"{story.testimonial}"</p>
              <small>{story.person}</small>
            </article>
          ))}
        </div>
      </section>

      <section id="donate" className="donate home-section">
        <div className="home-donate-layout">
          <div className="home-donate-copy">
            <h2>Quick Donation</h2>
            <p>
              Contribute in minutes and support the program you care about most. Every donation helps
              communities move forward.
            </p>
            <ul>
              <li>Secure payment methods</li>
              <li>Choose any active program</li>
              <li>Minimum contribution: 100</li>
            </ul>
          </div>
          <div className="donation-form">
            <h3>Donate now</h3>
            <form onSubmit={onDonateQuick}>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  min="100"
                  value={donation.amount}
                  onChange={(e) => setDonation((d) => ({ ...d, amount: e.target.value }))}
                  placeholder="Enter amount"
                  required
                />
              </div>
              <div className="form-group">
                <label>Program</label>
                <input
                  type="text"
                  list="donation-program-list"
                  value={programQuery}
                  onChange={(e) => onProgramQueryChange(e.target.value)}
                  placeholder="Search and select program"
                  required
                />
                <datalist id="donation-program-list">
                  {selectablePrograms.map((p) => (
                    <option key={p.programId} value={p.programName} />
                  ))}
                </datalist>
                <small className="home-form-help">
                  {selectablePrograms.length} active program{selectablePrograms.length === 1 ? "" : "s"} available
                </small>
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select
                  value={donation.paymentMethod}
                  onChange={(e) => setDonation((d) => ({ ...d, paymentMethod: e.target.value }))}
                >
                  <option value="CARD">Card (PayHere)</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>
              <button className="btn btn-primary btn-full" type="submit">Donate</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
