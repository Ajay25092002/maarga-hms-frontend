import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, FileText, RefreshCw } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import AppFooter from "../Components/Layout/AppFooter";
import { useTheme } from "../Context/ThemeContext";
import { advanceService } from "../Services/advanceService";
import AdvanceTransactionsTable from "../Components/Advances/AdvanceTransactionsTable";

const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value) || 0);
const dateTime = (value) => value ? new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "—";

export default function AdvanceDetails() {
  const { advanceId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const dark = theme === "dark";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const advance = await advanceService.get(advanceId);
      setData(advance);
    }
    catch (err) { setError(err.message || "Unable to load advance details."); }
    finally { setLoading(false); }
  }, [advanceId]);
  useEffect(() => { load(); }, [load]);

  const openReceipt = async () => {
    try { await advanceService.openReceipt(advanceId); }
    catch (err) { setError(err.message); }
  };

  const panel = `rounded-xl border p-4 sm:p-5 ${dark ? "border-slate-700 bg-[#191A2A]" : "border-slate-200 bg-white"}`;
  const muted = dark ? "text-slate-400" : "text-slate-500";

  return (
    <div className={`min-h-screen min-w-0 ${dark ? "bg-[#11121F] text-slate-100" : "bg-[#F6F6FC] text-[#20213A]"}`}>
      <AppSidebar/><div className="min-h-screen min-w-0 md:ml-[72px] lg:ml-[260px]">
        <TopNavbar title="Advance Details" breadcrumb={["Hospital Management", "Billing", "Advances", "Details"]}/>
        <main className="mx-auto max-w-[1400px] space-y-5 px-4 py-5 sm:px-5 lg:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3"><button onClick={() => navigate("/advances")} className={`grid h-9 w-9 place-items-center rounded-lg border ${dark ? "border-slate-700" : "border-slate-200 bg-white"}`}><ArrowLeft size={17}/></button><div><h1 className="text-2xl font-semibold">Advance Details</h1><p className={`mt-1 text-sm ${muted}`}>Collection receipt and complete utilization history.</p></div></div>
            <div className="flex gap-2"><button onClick={load} className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm ${dark ? "border-slate-700" : "border-slate-200 bg-white"}`}><RefreshCw size={15}/> Refresh</button><button onClick={openReceipt} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#3E439C] px-3 text-sm font-semibold text-white"><FileText size={15}/> View Receipt PDF</button></div>
          </div>
          {error && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
          {loading ? <div className={`${panel} py-14 text-center ${muted}`}>Loading advance details…</div> : data && <>
            <section className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className={`text-xs ${muted}`}>Advance Receipt</p><h2 className="mt-1 text-xl font-bold text-[#3E439C] dark:text-[#B9B7FF]">{data.receipt_number}</h2><p className={`mt-1 text-sm ${muted}`}>Collected {dateTime(data.collected_at)}</p></div><p className="text-2xl font-bold">{currency(data.amount)}</p></div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[["Patient", data.patient_name], ["UHID", data.patient_uhid], ["Mobile", data.patient_mobile], ["Collected By", data.collected_by_name || "—"], ["Payment Method", data.payment_method], ["Reference Number", data.reference_number || "—"], ["Collected At", dateTime(data.collected_at)], ["Available Balance", currency(data.available_balance)]].map(([label,value]) => <div key={label}><p className={`text-xs ${muted}`}>{label}</p><p className="mt-1 break-words text-sm font-semibold">{value}</p></div>)}
              </div>
              {data.notes && <p className={`mt-4 border-t pt-3 text-sm ${dark ? "border-slate-700 text-slate-300" : "border-slate-100 text-slate-600"}`}><b>Notes:</b> {data.notes}</p>}
            </section>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[["Original Collected", data.amount], ["Utilized", data.utilized_amount], ["Available General Advance", data.available_balance]].map(([label,value]) => <div key={label} className={panel}><p className={`text-xs ${muted}`}>{label}</p><p className="mt-2 text-xl font-semibold">{currency(value)}</p></div>)}
            </div>
            <section className="space-y-3"><div><h2 className="text-lg font-semibold">Utilization & Transaction History</h2><p className={`mt-1 text-sm ${muted}`}>Every movement associated with this advance receipt.</p></div><AdvanceTransactionsTable transactions={data.transactions || []} dark={dark}/></section>
          </>}
          <AppFooter/>
        </main>
      </div>
    </div>
  );
}
