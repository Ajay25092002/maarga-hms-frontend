import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import AppFooter from "../Components/Layout/AppFooter";

import { useTheme } from "../Context/ThemeContext";
import { useAuth } from "../Context/AuthContext";

import AdvanceKpiCards from "../Components/Advances/AdvanceKpiCards";
import AdvanceFilters from "../Components/Advances/AdvanceFilters";
import AdvancesTable from "../Components/Advances/AdvancesTable";

import { advanceService } from "../Services/advanceService";

const emptyFilters = {
  search: "",
  payment_method: "",
  status: "",
  date_from: "",
  date_to: "",
};

export default function Advances() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth();
  const canCreateAdvance = user?.permissions?.["advances.create"] === true;
  const dark = theme === "dark";

  const [summary, setSummary] = useState({});
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    total_pages: 1,
    page_size: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await advanceService.list({
        page,
        page_size: 10,
        ...filters,
      });

      setSummary(result.summary || {});
      setItems(result.items || []);

      setPagination(
        result.pagination || {
          total: 0,
          total_pages: 1,
          page_size: 10,
        },
      );
    } catch (err) {
      setError(err.message || "Unable to load advances.");
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    load();
  }, [load]);

  const updateFilter = (key, value) => {
    setPage(1);

    setFilters((old) => ({
      ...old,
      [key]: value,
    }));
  };

  const handleRefresh = () => {
    load();
  };

  const openReceipt = async (id) => {
    try {
      await advanceService.openReceipt(id);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className={`min-h-screen min-w-0 ${
        dark ? "bg-[#11121F] text-slate-100" : "bg-[#F6F6FC] text-[#20213A]"
      }`}
    >
      <AppSidebar />

      <div className="min-h-screen min-w-0 md:ml-[72px] lg:ml-[260px]">
        <TopNavbar
          title="Advance Management"
          breadcrumb={["Hospital Management", "Billing", "Advances"]}
        />

        <main className="mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-5 lg:px-6">
          {/* Page Header */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-[#3E439C] dark:text-[#B9B7FF]">
                Patient finance
              </p>

              <h1 className="mt-1 text-2xl font-semibold">
                Advance Management
              </h1>

              <p
                className={`mt-1 text-sm ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Track patient advance collections, available balances and
                utilization.
              </p>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                title="Refresh advances"
                className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition
    disabled:cursor-not-allowed disabled:opacity-50
    ${
      dark
        ? "border-slate-700 bg-[#1B1C2B] text-slate-300 hover:bg-[#292B49]"
        : "border-[#DFE4F2] bg-white text-slate-600 hover:bg-[#F1F0FF] hover:text-[#3E439C]"
    }`}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              {canCreateAdvance && (
                <button
                  type="button"
                  onClick={() => navigate("/advances/new")}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3E439C] px-4 text-sm font-semibold text-white transition hover:bg-[#323780]"
                >
                  <Plus size={16} />
                  Record Advance
                </button>
              )}
            </div>
          </div>

          {/* KPI Cards */}
          <AdvanceKpiCards data={summary} dark={dark} />

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          {/* Filters */}
          <AdvanceFilters
            filters={filters}
            onChange={updateFilter}
            onReset={() => {
              setFilters(emptyFilters);
              setPage(1);
            }}
            dark={dark}
          />

          {/* Advances Table */}
          <AdvancesTable
            items={items}
            loading={loading}
            dark={dark}
            onReceipt={openReceipt}
          />

          {/* Pagination */}
          <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className={dark ? "text-slate-400" : "text-slate-500"}>
              {pagination.total || 0} advance receipts
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => v - 1)}
                className={`h-9 rounded-lg border px-3 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  dark ? "border-slate-700" : "border-slate-200 bg-white"
                }`}
              >
                Previous
              </button>

              <span
                className={`whitespace-nowrap ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Page {page} of {Math.max(1, pagination.total_pages || 1)}
              </span>

              <button
                type="button"
                disabled={page >= (pagination.total_pages || 1) || loading}
                onClick={() => setPage((v) => v + 1)}
                className={`h-9 rounded-lg border px-3 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  dark ? "border-slate-700" : "border-slate-200 bg-white"
                }`}
              >
                Next
              </button>
            </div>
          </div>

          <AppFooter />
        </main>
      </div>
    </div>
  );
}
