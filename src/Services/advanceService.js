const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001"
).replace(/\/+$/, "");

function queryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      search.set(key, String(value));
    }
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const type = response.headers.get("content-type") || "";
  const payload = type.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => "");
  if (!response.ok) {
    const detail = payload?.detail;
    throw new Error(Array.isArray(detail)
      ? detail.map((item) => item.msg || "Invalid request").join("; ")
      : typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  return payload;
}

export const advanceService = {
  dashboard: () => request("/api/advances/dashboard"),
  list: (params = {}) => request(`/api/advances${queryString(params)}`),
  get: (id) => request(`/api/advances/${encodeURIComponent(id)}`),
  create: (payload) => request("/api/advances", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  patientBalance: (patientId) => request(`/api/advances/patient/${encodeURIComponent(patientId)}/balance`),
  patientHistory: (patientId) => request(`/api/advances/patient/${encodeURIComponent(patientId)}/history`),
  patientIPAdmissions: (patientId) => request(`/api/advances/patient/${encodeURIComponent(patientId)}/ip-admissions`),
  reports: (params = {}) => request(`/api/advances/reports${queryString(params)}`),
  refunds: (params = {}) => request(`/api/advances/refunds${queryString(params)}`),
  refundDetails: (transactionId) => request(`/api/advances/refunds/${encodeURIComponent(transactionId)}`),
  refund: (id, payload) => request(`/api/advances/${encodeURIComponent(id)}/refund`, {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  async openReceipt(id) {
    const popup = window.open("about:blank", "_blank");
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/api/advances/${encodeURIComponent(id)}/receipt-pdf`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Unable to open advance receipt.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      if (popup) popup.location.href = url;
      else window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      if (popup && !popup.closed) popup.close();
      throw error;
    }
  },
};

export { API_BASE_URL };
