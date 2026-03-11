import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../lib/apiService";
import { assetUrl, resolveImageUrl } from "../lib/image";
import "./SearchProgramsPage.css";

export function SearchProgramsPage() {
  const PAGE_SIZE = 12;
  const [searchText, setSearchText] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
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

  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      const res = await apiService.getCategories();
      setCategories(res.body || []);
    } catch {
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const search = async (targetPage = 0, overrides = {}) => {
    const currentSearchText = (overrides.searchText ?? searchText).trim();
    const currentCategoryId = String(overrides.categoryId ?? categoryId);
    const currentSubCategoryId = String(overrides.subCategoryId ?? subCategoryId);

    setMessage("");
    setLoadingPrograms(true);
    try {
      const params = {
        page: targetPage,
        size: PAGE_SIZE,
      };

      if (currentSearchText) params.searchText = currentSearchText;
      if (currentCategoryId) params.categoryId = currentCategoryId;
      if (currentCategoryId && currentSubCategoryId) params.subCategoryId = currentSubCategoryId;

      const res = await apiService.filterPrograms({
        ...params,
      });

      if (res?.success === false) {
        throw new Error(res.message || "Failed to search programs");
      }

      const body = res.body || {};
      const nextPrograms = Array.isArray(body.content) ? body.content : [];
      setPrograms(nextPrograms);
      setPage(typeof body.number === "number" ? body.number : targetPage);
      setTotalPages(typeof body.totalPages === "number" ? body.totalPages : 0);
      setTotalElements(typeof body.totalElements === "number" ? body.totalElements : nextPrograms.length);

      if (nextPrograms.length === 0) {
        setMessage("No programs found for your filters. Try another keyword or category.");
      }
    } catch (e) {
      setMessage(e.message || "Failed to search programs");
      setPrograms([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoadingPrograms(false);
    }
  };

  useEffect(() => {
    loadCategories();
    search();
  }, []);

  const selected = useMemo(
    () => categories.find((c) => String(c.id) === String(categoryId)),
    [categories, categoryId]
  );

  const onSubmit = async (e) => {
    e.preventDefault();
    await search(0);
  };

  const onReset = async () => {
    setSearchText("");
    setCategoryId("");
    setSubCategoryId("");
    await search(0, { searchText: "", categoryId: "", subCategoryId: "" });
  };

  return (
    <div className="container search-programs-page">
      <section className="search-programs-hero">
        <span className="search-programs-kicker">Discover verified campaigns</span>
        <h2>Search Programs</h2>
        <p>
          Find programs by category, subcategory, or keyword, then open details to donate securely.
        </p>
      </section>

      <section className="search-programs-filter-card">
        <form className="search-programs-form" onSubmit={onSubmit}>
          <div className="form-group search-programs-field search-programs-field-keyword">
            <label>Keyword</label>
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Try title, description, or program name"
            />
          </div>
          <div className="form-group search-programs-field">
            <label>Category</label>
            <select
              value={categoryId}
              disabled={loadingCategories}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setSubCategoryId("");
              }}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group search-programs-field">
            <label>Subcategory</label>
            <select
              value={subCategoryId}
              disabled={!categoryId}
              onChange={(e) => setSubCategoryId(e.target.value)}
            >
              <option value="">All subcategories</option>
              {(selected?.subCategories || []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="search-programs-actions">
            <button className="btn btn-primary" type="submit" disabled={loadingPrograms}>
              {loadingPrograms ? "Searching..." : "Search"}
            </button>
            <button className="btn btn-outline" type="button" onClick={onReset} disabled={loadingPrograms}>
              Reset
            </button>
          </div>
        </form>
      </section>

      <section className="search-programs-results-head">
        <div>
          <h3>Results</h3>
          <p>
            {loadingPrograms
              ? "Loading programs..."
              : `${totalElements} program${totalElements === 1 ? "" : "s"} found`}
          </p>
        </div>
        <div className="search-programs-page-indicator">
          Page {page + 1} of {Math.max(totalPages, 1)}
        </div>
      </section>

      {message && <div className="auth-message auth-message-error">{message}</div>}

      <div className="search-programs-grid">
        {programs.map((p) => {
          const targetAmount = Number(p.targetDonationAmount || 0);
          const raisedAmount = Number(p.raised || 0);
          const fundedPercent =
            targetAmount > 0 ? Math.min(100, Math.round((raisedAmount / targetAmount) * 100)) : 0;
          const slug = p.urlSlug || p.urlName;

          return (
            <article className="search-programs-card" key={`${p.programId}-${p.programName}`}>
              <img
                src={resolveImageUrl(p.programImageUrl || p.programImage || p.image)}
                alt={p.programName}
                className="search-programs-card-image"
                onError={(e) => {
                  e.currentTarget.src = assetUrl("slider/youtube thumbnail.webp");
                }}
              />
              <div className="search-programs-card-content">
                {p.subCategoryName && <span className="search-programs-tag">{p.subCategoryName}</span>}
                <h4>{p.programTitle || p.programName}</h4>
                <p>{p.programDescription || p.description || "No description available."}</p>
                <div className="search-programs-meta">
                  <span>{p.location || p.programLocation || "Location not provided"}</span>
                  <span>{fundedPercent}% funded</span>
                </div>
                <div className="search-programs-progress">
                  <div className="search-programs-progress-fill" style={{ width: `${fundedPercent}%` }} />
                </div>
                <div className="search-programs-money-row">
                  <small>Raised: {moneyFormatter.format(raisedAmount)}</small>
                  <small>Target: {moneyFormatter.format(targetAmount)}</small>
                </div>
              </div>
              <div className="search-programs-card-actions">
                <button
                  className="btn btn-primary btn-full"
                  type="button"
                  onClick={() =>
                    slug ? navigate(`/program/${encodeURIComponent(slug)}`) : navigate("/search-programs")
                  }
                >
                  View Program
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!loadingPrograms && programs.length === 0 && (
        <div className="search-programs-empty">
          No matching programs right now. Change filters or search using different keywords.
        </div>
      )}

      <div className="search-programs-pagination">
        <button
          className="btn btn-outline"
          disabled={loadingPrograms || page <= 0}
          onClick={() => search(page - 1)}
        >
          Previous
        </button>
        <button
          className="btn btn-outline"
          disabled={loadingPrograms || totalPages <= 1 || page >= totalPages - 1}
          onClick={() => search(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
