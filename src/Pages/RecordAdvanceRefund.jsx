import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import AppFooter from "../Components/Layout/AppFooter";
import { useTheme } from "../Context/ThemeContext";
import { advanceService, API_BASE_URL } from "../Services/advanceService";
const methods = ["Cash", "UPI", "Card", "Bank Transfer", "Cheque"];
const money = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    Number(v) || 0,
  );
async function searchPatients(q) {
  const token = localStorage.getItem("token");
  const r = await fetch(
    `${API_BASE_URL}/api/patients?search=${encodeURIComponent(q)}&page=1&page_size=8`,
    {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
  );
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.detail || "Patient search failed.");
  return Array.isArray(d) ? d : d.items || d.patients || [];
}
export default function RecordAdvanceRefund() {
  const navigate = useNavigate(),
    { theme } = useTheme(),
    dark = theme === "dark";
  const [query, setQuery] = useState(""),
    [patients, setPatients] = useState([]),
    [patient, setPatient] = useState(null);
  const [receipts, setReceipts] = useState([]),
    [receiptId, setReceiptId] = useState("");
  const [amount, setAmount] = useState(""),
    [method, setMethod] = useState("Cash"),
    [reference, setReference] = useState(""),
    [reason, setReason] = useState(""),
    [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      if (patient || query.trim().length < 2) {
        setPatients([]);
        return;
      }
      setLoading(true);
      try {
        const rows = await searchPatients(query.trim());
        if (live) setPatients(rows);
      } catch (e) {
        if (live) setError(e.message);
      } finally {
        if (live) setLoading(false);
      }
    }, 300);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query, patient]);
  useEffect(() => {
    if (!patient) return;
    let live = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const h = await advanceService.patientHistory(patient.id);
        if (live)
          setReceipts(
            (h.advances || []).filter((a) => Number(a.available_balance) > 0),
          );
      } catch (e) {
        if (live) setError(e.message);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [patient]);
  const selected = useMemo(
    () => receipts.find((r) => String(r.id) === String(receiptId)),
    [receipts, receiptId],
  );
  const available = Number(selected?.available_balance || 0);
  async function submit(e) {
    e.preventDefault();
    setError("");
    const n = Number(amount);
    if (!patient || !selected) {
      setError("Select a patient and an advance receipt.");
      return;
    }
    if (!Number.isFinite(n) || n <= 0 || n > available) {
      setError(
        `Refund must be greater than zero and cannot exceed ${money(available)}.`,
      );
      return;
    }
    if (reason.trim().length < 3) {
      setError("Enter a refund reason.");
      return;
    }
    setSaving(true);
    try {
      await advanceService.refund(selected.id, {
        amount: n,
        refund_method: method,
        reference_number: reference.trim() || null,
        reason: reason.trim(),
        notes: notes.trim() || null,
      });
      navigate("/advance-refunds", {
        replace: true,
        state: { notice: "Advance refund recorded successfully." },
      });
    } catch (e) {
      setError(e.message || "Unable to record advance refund.");
    } finally {
      setSaving(false);
    }
  }
  const input = `mt-1.5 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#3E439C] ${dark ? "border-slate-700 bg-[#1B1C2B] text-slate-100" : "border-slate-200 bg-white text-slate-800"}`;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  return (
    <div
      className={`min-h-screen ${dark ? "bg-[#11121F] text-slate-100" : "bg-[#F6F6FC] text-[#20213A]"}`}
    >
      <AppSidebar />
      <div className="min-h-screen md:ml-[72px] lg:ml-[260px]">
        <TopNavbar
          title="Record Advance Refund"
          breadcrumb={["Billing", "Advance Refunds", "Record Refund"]}
        />
        <main className="space-y-5 px-3 py-5 sm:px-4 lg:px-5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/advance-refunds")}
              className={`rounded-md border p-2 ${dark ? "border-slate-700" : "border-slate-200 bg-white"}`}
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <h1 className="text-lg font-normal">Record Advance Refund</h1>
              <p className={`text-sm ${muted}`}>
                Refund unused balance from a specific advance receipt.
              </p>
            </div>
          </div>
          <form
            onSubmit={submit}
            className={`space-y-5 rounded-lg border p-4 sm:p-5 ${dark ? "border-slate-700 bg-[#1B1C2B]" : "border-slate-200 bg-white"}`}
          >
            <section>
              <p className="text-sm">Patient</p>
              {patient ? (
                <div
                  className={`mt-2 flex items-center justify-between rounded-md border p-3 ${dark ? "border-slate-700" : "border-slate-200"}`}
                >
                  <div>
                    <p className="text-sm">{patient.name}</p>
                    <p className={`text-xs ${muted}`}>
                      UHID: {patient.patient_id || patient.uhid || "—"} ·{" "}
                      {patient.mobile || "—"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPatient(null);
                      setReceipts([]);
                      setReceiptId("");
                      setAmount("");
                    }}
                    className="text-sm text-[#3E439C]"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="relative mt-2">
                  <Search
                    size={16}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search patient name, mobile or UHID"
                    className={`${input} mt-0 pl-9`}
                  />
                  {(loading || patients.length > 0) && (
                    <div
                      className={`absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border shadow ${dark ? "border-slate-700 bg-[#1B1C2B]" : "border-slate-200 bg-white"}`}
                    >
                      {loading && <p className="p-3 text-sm">Searching…</p>}
                      {patients.map((p) => (
                        <button
                          type="button"
                          key={p.id}
                          onClick={() => {
                            setPatient(p);
                            setPatients([]);
                            setQuery("");
                            setReceipts([]);
                            setReceiptId("");
                          }}
                          className="block w-full border-b px-3 py-2 text-left text-sm hover:bg-indigo-50 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <span>{p.name}</span>
                          <span className={`block text-xs ${muted}`}>
                            {p.patient_id || p.uhid || "—"} · {p.mobile || "—"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
            {patient && (
              <section>
                <label className="block text-sm">
                  Advance Receipt
                  <select
                    value={receiptId}
                    onChange={(e) => {
                      setReceiptId(e.target.value);
                      setAmount("");
                    }}
                    className={input}
                  >
                    <option value="">
                      Select receipt with available balance
                    </option>
                    {receipts.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.receipt_number} · Available{" "}
                        {money(r.available_balance)}
                      </option>
                    ))}
                  </select>
                </label>
                {!loading && receipts.length === 0 && (
                  <p className={`mt-2 text-sm ${muted}`}>
                    No advance receipts have a refundable general advance
                    balance.
                  </p>
                )}
                {selected && (
                  <div
                    className={`mt-3 rounded-md border p-3 ${dark ? "border-indigo-900 bg-indigo-950/20" : "border-indigo-100 bg-indigo-50"}`}
                  >
                    <p className={`text-xs ${muted}`}>
                      Available balance in {selected.receipt_number}
                    </p>
                    <p className="mt-1 text-xl">{money(available)}</p>
                  </div>
                )}
              </section>
            )}
            <section>
              <p className="mb-3 text-sm">Refund Information</p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <label className="text-sm">
                  Refund Amount (₹)
                  <input
                    type="number"
                    min="0.01"
                    max={available}
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className={input}
                    required
                  />
                  <span className={`mt-1 block text-xs ${muted}`}>
                    Maximum refundable: {money(available)}
                  </span>
                </label>
                <label className="text-sm">
                  Refund Method
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className={input}
                  >
                    {methods.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Reference Number
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className={input}
                    placeholder="Optional"
                  />
                </label>
                <label className="text-sm md:col-span-2 xl:col-span-3">
                  Refund Reason
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    minLength={3}
                    maxLength={500}
                    className={input}
                    placeholder="Enter refund reason"
                    required
                  />
                </label>
                <label className="text-sm md:col-span-2 xl:col-span-3">
                  Notes
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className={`mt-1.5 min-h-[85px] w-full rounded-md border p-3 text-sm ${dark ? "border-slate-700 bg-[#1B1C2B]" : "border-slate-200 bg-white"}`}
                    placeholder="Optional notes"
                  />
                </label>
              </div>
            </section>
            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}
            <div
              className={`flex justify-end gap-2 border-t pt-4 ${dark ? "border-slate-700" : "border-slate-100"}`}
            >
              <button
                type="button"
                onClick={() => navigate("/advance-refunds")}
                className="h-10 rounded-md border px-4 text-sm"
              >
                Cancel
              </button>
              <button
                disabled={
                  saving || !patient || !selected || !amount || available <= 0
                }
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[#3E439C] px-4 text-sm text-white disabled:opacity-50"
              >
                <RotateCcw size={15} />
                {saving ? "Recording…" : "Record Advance Refund"}
              </button>
            </div>
          </form>
          <AppFooter />
        </main>
      </div>
    </div>
  );
}
