import { getAccessToken } from "./auth";

class ApiService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";
    this.publicBaseURL = `${this.baseURL}/public`;
    this.authBaseURL = `${this.baseURL}/auth`;
    this.timeout = 15000;
  }

  async request(endpoint, options = {}, baseType = "default") {
    const base =
      baseType === "public" ? this.publicBaseURL : baseType === "auth" ? this.authBaseURL : this.baseURL;
    const url = `${base}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await response.json();
      if (!response.ok) {
        const error = new Error(data?.message || `Request failed (${response.status})`);
        error.response = data;
        throw error;
      }
      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  get(path, params = {}, baseType = "default") {
    const qs = new URLSearchParams(params).toString();
    return this.request(qs ? `${path}?${qs}` : path, { method: "GET" }, baseType);
  }

  post(path, data, baseType = "default") {
    return this.request(
      path,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
      baseType
    );
  }

  postForm(path, formData, baseType = "default", auth = false) {
    const headers = {};
    if (auth) {
      const token = getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    return this.request(path, { method: "POST", body: formData, headers }, baseType);
  }

  put(path, data, auth = true) {
    const headers = { "Content-Type": "application/json" };
    if (auth) {
      const token = getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    return this.request(path, { method: "PUT", headers, body: JSON.stringify(data) });
  }

  login(payload) {
    return this.post("/login", payload, "auth");
  }

  signup(payload) {
    return this.post("/register", payload, "auth");
  }

  verifyOtp(email, otpCode) {
    return this.request(`/verify-otp?email=${encodeURIComponent(email)}&otpCode=${otpCode}`, { method: "POST" }, "auth");
  }

  resendOtp(email) {
    return this.request(`/resend-otp?email=${encodeURIComponent(email)}`, { method: "POST" }, "auth");
  }

  forgotPassword(payload) {
    return this.post("/forgot-password", payload, "auth");
  }

  resetPassword(payload) {
    return this.post("/reset-password", payload, "auth");
  }

  getLatestPrograms() {
    return this.get("/programs/latest", {}, "public");
  }

  getTrendingPrograms() {
    return this.get("/programs/trending", {}, "public");
  }

  getCategories() {
    return this.get("/programs/categories", {}, "public");
  }

  getProgramBySlug(slug) {
    return this.get(`/programs/${slug}`, {}, "public");
  }

  filterPrograms(params) {
    return this.get("/programs/filter", params, "public");
  }

  processDonation(formData, authenticated = false) {
    return this.postForm("/programs/donate", formData, "public", authenticated);
  }

  charityRegisterStep1(data) {
    return this.post("/charity/register/step1", data, "public");
  }

  charityRegisterStep2(formData) {
    return this.postForm("/charity/register/step2", formData, "public");
  }

  charityRegisterStep3(data) {
    return this.post("/charity/register/step3", data, "public");
  }

  charityResendOtp(email) {
    return this.request(`/charity/register/resend-otp?email=${encodeURIComponent(email)}`, { method: "POST" }, "public");
  }

  getDonorProfile() {
    const token = getAccessToken();
    return this.request("/donor/profile", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  updateDonorProfile(data) {
    return this.put("/donor/profile", data);
  }

  getDonorDonations(page = 0, size = 10, startDate = null, endDate = null) {
    const token = getAccessToken();
    const params = { page, size };
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const qs = new URLSearchParams(params).toString();
    return this.request(`/donor/donations?${qs}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

export const apiService = new ApiService();
