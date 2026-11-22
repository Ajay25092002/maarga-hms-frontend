import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  CalendarDays,
  Users,
  IndianRupee,
  ClipboardList,
  Wallet,
} from "lucide-react";
import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import ReportFilters from "../Components/Reports/ReportFilters";
import ReportTable from "../Components/Reports/ReportTable";
import { useAuth } from "../Context/AuthContext";
import { useTheme } from "../Context/ThemeContext";
import AdvanceReportTable from "../Components/Reports/AdvanceReportTable";
import AppFooter from "../Components/Layout/AppFooter";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001"
).replace(/\/+$/, "");
const REPORTS = [
  {
    key: "patient-registration",
    label: "Patient Registration",
    description: "Registrations by date and source",
    icon: Users,
  },
  {
    key: "op-billing",
    label: "OP Billing",
    description: "Outpatient bills and balances",
    icon: FileSpreadsheet,
  },
  {
    key: "ip-billing",
    label: "IP Billing",
    description: "IP service line items filtered by service date",
    icon: FileSpreadsheet,
  },
  {
    key: "cash-collection",
    label: "Cash Collection",
    description: "Payments collected by staff",
    icon: IndianRupee,
  },
  {
    key: "refunds",
    label: "Refunds",
    description: "Refund transactions and reasons",
    icon: RefreshCw,
  },
  {
    key: "outstanding",
    label: "Outstanding Bills",
    description: "Unpaid and partially paid bills",
    icon: IndianRupee,
  },
  {
    key: "service-wise",
    label: "Service-wise",
    description: "Billed amounts by service",
    icon: ClipboardList,
  },
  {
    key: "service-group-wise",
    label: "Service Group-wise",
    description: "Billed amounts by service group",
    icon: ClipboardList,
  },
  {
    key: "admission-discharge",
    label: "Admission & Discharge",
    description: "IP admissions, discharges and stay",
    icon: CalendarDays,
  },
  {
    key: "source-of-lead",
    label: "Source of Lead",
    description: "Patient acquisition source summary",
    icon: Users,
  },
  {
    key: "accrued-revenue",
    label: "Accrued Revenue",
    description: "Revenue based on bill-item service dates",
    icon: IndianRupee,
  },
  { key: "advance-collections", label: "Advance Collections", description: "Patient advance receipts and collection methods", icon: Wallet, advanceType: "collections" },
  { key: "advance-utilization", label: "Advance Utilization", description: "Advance usage against bills and IP deposits", icon: ClipboardList, advanceType: "utilization" },
  { key: "advance-balances", label: "Advance Balances", description: "Patient-wise general advance and IP deposit balances", icon: IndianRupee, advanceType: "balances" },
  { key: "advance-refunds", label: "Advance Refunds", description: "Refunds from general advance and IP deposits", icon: RefreshCw, advanceType: "refunds" },
];
const BASE_FILTERS = {
  date_from: "",
  date_to: "",
  search: "",
  source: "",
  bill_type: "",
  payment_method: "",
  staff: "",
  service: "",
  service_group: "",
  status: "",
  year: String(new Date().getFullYear()),
  month: String(new Date().getMonth() + 1),
  based_on: "patient-wise",
};

// Use the hospital's Indian calendar day regardless of the browser timezone.
function getDefaultDateRange() {
  const today = new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date()) + "T12:00:00",
  );
  const toDateString = (value) =>
    `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  const from = new Date(today);
  from.setDate(from.getDate() - 6);
  return { date_from: toDateString(from), date_to: toDateString(today) };
}

function todayIndia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function createDefaultFilters() {
  const currentIndiaDate = todayIndia();
  const [year, month] = currentIndiaDate.split("-");
  return {
    ...BASE_FILTERS,
    ...getDefaultDateRange(),
    year,
    month: String(Number(month)),
    based_on: "patient-wise",
  };
}

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(data.detail || "Unable to load report data.");
  return data;
}
function queryString(filters, extra = {}) {
  const params = new URLSearchParams();
  Object.entries({ ...filters, ...extra }).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined)
      params.set(key, String(value));
  });
  return params.toString();
}
export default function Reports() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const dark = theme === "dark";
  const canDownload = user?.permissions?.["reports.download"] === true;
  const canViewAdvanceReports = user?.permissions?.["advances.reports.view"] === true;
  const [activeReport, setActiveReport] = useState("patient-registration");
  const [filters, setFilters] = useState(createDefaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(createDefaultFilters);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [reportTotals, setReportTotals] = useState({});
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const visibleReports = useMemo(() => REPORTS.filter((report) => !report.advanceType || canViewAdvanceReports), [canViewAdvanceReports]);

  const loadReport = useCallback(
    async (
      report = activeReport,
      currentPage = page,
      currentFilters = appliedFilters,
    ) => {
      setLoading(true);
      setError("");
      try {
        const requestFilters =
          report === "accrued-revenue"
            ? { ...currentFilters, date_from: "", date_to: "" }
            : currentFilters;
        const query = queryString(requestFilters, {
          page: currentPage,
          page_size: pageSize,
        });
        const reportConfig = REPORTS.find((item) => item.key === report);
        const endpoint = reportConfig?.advanceType
          ? `${API_BASE}/api/advances/reports?${queryString({ date_from: currentFilters.date_from, date_to: currentFilters.date_to, search: currentFilters.search, report_type: reportConfig.advanceType, page: currentPage, page_size: pageSize })}`
          : `${API_BASE}/api/reports/${report}?${query}`;
        const data = await readResponse(await fetch(endpoint, { credentials: "include", headers: { Accept: "application/json" } }));
        setItems(Array.isArray(data.items) ? data.items : []);
        setTotal(Number(data.total || 0));
        setReportTotals(data.totals || {});
      } catch (err) {
        setError(err.message || "Unable to load this report.");
        setItems([]);
        setTotal(0);
        setReportTotals({});
      } finally {
        setLoading(false);
      }
    },
    [activeReport, page, appliedFilters, pageSize],
  );

  useEffect(() => {
    loadReport(activeReport, page, appliedFilters);
  }, [activeReport, page, appliedFilters, loadReport]);

  function chooseReport(key) {
    const defaults = createDefaultFilters();
    setActiveReport(key);
    setFilters(defaults);
    setAppliedFilters(defaults);
    setPage(1);
    setReportTotals({});
    setItems([]);
    setTotal(0);
    setError("");
  }
  function applyFilters() {
    if (activeReport === "accrued-revenue") {
      if (!filters.year || !filters.month) {
        setError("Select both a year and a month.");
        return;
      }
      const selectedPeriod = `${filters.year}-${String(filters.month).padStart(2, "0")}`;
      if (selectedPeriod > todayIndia().slice(0, 7)) {
        setError("Future report months are not allowed.");
        return;
      }
    } else {
      if (!filters.date_from || !filters.date_to) {
        setError("Select both a From date and a To date.");
        return;
      }
      if (filters.date_from > filters.date_to) {
        setError("The From date must be on or before the To date.");
        return;
      }
      if (filters.date_from > todayIndia() || filters.date_to > todayIndia()) {
        setError("Future report dates are not allowed.");
        return;
      }
    }
    setError("");
    setPage(1);
    setAppliedFilters({ ...filters });
  }
  function resetFilters() {
    const defaults = createDefaultFilters();
    setFilters(defaults);
    setAppliedFilters(defaults);
    setPage(1);
    setError("");
  }

  const hasValidExportFilters =
    activeReport === "accrued-revenue"
      ? Boolean(
          appliedFilters.year &&
          appliedFilters.month &&
          `${appliedFilters.year}-${String(appliedFilters.month).padStart(2, "0")}` <=
            todayIndia().slice(0, 7),
        )
      : Boolean(
          appliedFilters.date_from &&
          appliedFilters.date_to &&
          appliedFilters.date_from <= appliedFilters.date_to &&
          appliedFilters.date_to <= todayIndia(),
        );

  async function exportReport() {
    if (activeReport === "accrued-revenue") {
      if (!appliedFilters.year || !appliedFilters.month) {
        setError(
          "Select a year and month, then apply the filters before downloading.",
        );
        return;
      }
      if (
        `${appliedFilters.year}-${String(appliedFilters.month).padStart(2, "0")}` >
        todayIndia().slice(0, 7)
      ) {
        setError("Future report months are not allowed.");
        return;
      }
    } else {
      if (!appliedFilters.date_from || !appliedFilters.date_to) {
        setError(
          "Select both a From date and a To date, then apply the filters before downloading.",
        );
        return;
      }
      if (
        appliedFilters.date_from > todayIndia() ||
        appliedFilters.date_to > todayIndia()
      ) {
        setError("Future report dates are not allowed.");
        return;
      }
      if (appliedFilters.date_from > appliedFilters.date_to) {
        setError(
          "The From date must be on or before the To date. Apply the corrected date range before downloading.",
        );
        return;
      }
    }
    setDownloading(true);
    setError("");
    try {
      const reportConfig = REPORTS.find((item) => item.key === activeReport);
      if (reportConfig?.advanceType) {
        const exportParams = { date_from: appliedFilters.date_from, date_to: appliedFilters.date_to, search: appliedFilters.search, report_type: reportConfig.advanceType, page: 1, page_size: 100 };
        const firstPage = await readResponse(await fetch(`${API_BASE}/api/advances/reports?${queryString(exportParams)}`, { credentials: "include", headers: { Accept: "application/json" } }));
        const rows = [...(firstPage.items || [])];
        const totalPages = Number(firstPage.total_pages || 1);
        for (let exportPage = 2; exportPage <= totalPages; exportPage += 1) {
          const pageData = await readResponse(await fetch(`${API_BASE}/api/advances/reports?${queryString({ ...exportParams, page: exportPage })}`, { credentials: "include", headers: { Accept: "application/json" } }));
          rows.push(...(pageData.items || []));
        }
        const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
        const csvCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
        const csv = [headers.map(csvCell).join(","), ...rows.map((row) => headers.map((key) => csvCell(row[key])).join(","))].join("\r\n");
        const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
        anchor.href = url; anchor.download = `${activeReport}-report.csv`; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
        return;
      }
      const exportFilters =
        activeReport === "accrued-revenue"
          ? { ...appliedFilters, date_from: "", date_to: "" }
          : appliedFilters;
      const query = queryString(exportFilters);
      const response = await fetch(
        `${API_BASE}/api/reports/${activeReport}/export?${query}`,
        {
          credentials: "include",
          headers: { Accept: "text/csv" },
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Unable to download this report.");
      }

      const blob = await response.blob();
      const contentDisposition =
        response.headers.get("Content-Disposition") || "";
      const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
      const fallbackName = `${(
        REPORTS.find((report) => report.key === activeReport)?.label ||
        activeReport
      )
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-report.csv`;
      const filename = filenameMatch?.[1] || fallbackName;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message || "Unable to download this report.");
    } finally {
      setDownloading(false);
    }
  }

  const selected = useMemo(
    () => visibleReports.find((report) => report.key === activeReport) || visibleReports[0],
    [activeReport, visibleReports],
  );
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="min-h-screen bg-[#F6F6FC] dark:bg-slate-950">
      <AppSidebar />
      <div className="min-h-screen lg:ml-[260px]">
        <TopNavbar
          title="Reports"
          breadcrumb={["Hospital Management", "Billing Operations", "Reports"]}
        />
        <main className="space-y-5 p-4 sm:p-6">
          <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Reports
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                View, filter and download hospital billing and operations
                reports.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              {canDownload && (
                <button
                  onClick={exportReport}
                  disabled={downloading || loading || !hasValidExportFilters}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3E439C] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#30357d] disabled:opacity-60"
                >
                  <Download size={16} />
                  {downloading
                    ? "Preparing full report…"
                    : "Download full report"}
                </button>
              )}
             
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {visibleReports.map(({ key, label, description, icon: Icon }) => (
              <button
                key={key}
                onClick={() => chooseReport(key)}
                className={`rounded-xl border p-3 text-left transition-colors ${activeReport === key ? "border-[#3E439C] bg-[#F1F0FF] ring-1 ring-[#3E439C]/20 dark:bg-indigo-950/40" : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900"}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${activeReport === key ? "bg-white text-[#3E439C] dark:bg-slate-800" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
                  >
                    <Icon size={17} />
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {label}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              </button>
            ))}
          </section>

          <section className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {selected.label}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {selected.description}. Downloads include every record matching
                the applied filters, not just the current page.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              Showing {start}–{end} of{" "}
              {total.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
            </div>
          </section>
          <ReportFilters
            reportType={activeReport}
            filters={filters}
            onChange={setFilters}
            onApply={applyFilters}
            onReset={resetFilters}
            loading={loading}
          />
          {activeReport === "accrued-revenue" && (
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {[
                { label: "Total Monthly Amount", value: reportTotals.Amount },
                { label: "Total Discount", value: reportTotals.Discount },
                {
                  label: "Accrued Revenue (Excl. GST)",
                  value: reportTotals["Accrued Revenue (Excl. GST)"],
                },
                {
                  label: "GST on Accrued Revenue",
                  value: reportTotals["GST on Accrued Revenue"],
                },
                {
                  label: "Accrued Value (Incl. GST)",
                  value: reportTotals["Accrued Value (Incl. GST)"],
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-2 text-xl font-bold tabular-nums text-slate-800 dark:text-slate-100">
                    ₹
                    {Number(card.value || 0).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
              ))}
            </section>
          )}
          {!hasValidExportFilters && (
            <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
              {activeReport === "accrued-revenue"
                ? "Select a valid year and month, then click Apply filters before downloading."
                : "To download, select both dates in a valid range and click Apply filters. The default range is the last 7 calendar days."}
            </p>
          )}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
            >
              {error}
            </div>
          )}
          {REPORTS.find((report) => report.key === activeReport)?.advanceType ? (
            <>
              <AdvanceReportTable items={items} loading={loading} dark={dark} />
              <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
                <p className={dark ? "text-slate-400" : "text-slate-500"}>
                  Showing {start}–{end} of {total} records
                </p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1 || loading} className="h-9 rounded-lg border border-slate-200 bg-white px-3 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900">Previous</button>
                  <span className={dark ? "text-slate-400" : "text-slate-500"}>Page {page} of {Math.max(1, Math.ceil(total / pageSize))}</span>
                  <button type="button" onClick={() => setPage((value) => value + 1)} disabled={page >= Math.ceil(total / pageSize) || loading} className="h-9 rounded-lg border border-slate-200 bg-white px-3 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900">Next</button>
                </div>
              </div>
            </>
          ) : (
            <ReportTable reportType={activeReport} items={items} total={total} page={page} pageSize={pageSize} onPageChange={setPage} loading={loading} />
          )}

          <AppFooter />
        </main>
      </div>
      <style>{`@media print { body { background: white !important; } aside, nav, button, input, select, form { display: none !important; } main { padding: 0 !important; } .lg\\:ml-\\[260px\\] { margin-left: 0 !important; } }`}</style>
    </div>
  );
}
