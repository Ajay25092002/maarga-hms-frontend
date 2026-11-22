import { useEffect, useState } from "react";
import { Search, Wallet, AlertCircle } from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8001").replace(/\/+$/, "");
const inputClass = (dark) => `h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-[#3E439C] ${dark ? "border-slate-700 bg-[#11121F] text-slate-100" : "border-slate-200 bg-white text-slate-800"}`;
const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(value) || 0);

async function searchPatients(query) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE}/api/patients?search=${encodeURIComponent(query)}&page=1&page_size=8`, {
    credentials: "include", headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Unable to search patients.");
  return data.items || [];
}

export default function AdvanceForm({ dark, onSubmit, submitting, error, onCancel }) {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const muted = dark ? "text-slate-400" : "text-slate-500";

  useEffect(() => {
    if (!query.trim() || selected) { setPatients([]); return; }
    let active = true;
    const timer = window.setTimeout(async () => {
      setSearching(true); setSearchError("");
      try { const rows = await searchPatients(query.trim()); if (active) setPatients(rows); }
      catch (err) { if (active) setSearchError(err.message); }
      finally { if (active) setSearching(false); }
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query, selected]);

  const submit = (event) => {
    event.preventDefault();
    if (!selected) return;
    onSubmit({
      patient_id: selected.id,
      amount: Number(Number(amount).toFixed(2)),
      payment_method: paymentMethod,
      reference_number: referenceNumber.trim() || null,
      notes: notes.trim() || null,
    });
  };

  return (
    <form onSubmit={submit} className={`space-y-5 rounded-xl border p-4 sm:p-6 ${dark ? "border-slate-700 bg-[#191A2A]" : "border-slate-200 bg-white"}`}>
      <section>
        <h2 className={`text-sm font-semibold ${dark ? "text-slate-100" : "text-slate-900"}`}>Patient details</h2>
        <p className={`mt-1 text-xs ${muted}`}>Advance is collected against the patient, not against a bill.</p>
        {selected ? (
          <div className={`mt-3 flex items-center justify-between rounded-lg border p-3 ${dark ? "border-slate-700 bg-[#11121F]" : "border-indigo-100 bg-indigo-50/50"}`}>
            <div><p className="font-semibold">{selected.name}</p><p className={`mt-1 text-xs ${muted}`}>{selected.patient_id} · {selected.mobile}</p></div>
            <button type="button" onClick={() => { setSelected(null); setQuery(""); }} className="text-xs font-semibold text-[#3E439C]">Change</button>
          </div>
        ) : (
          <div className="relative mt-3">
            <Search size={16} className="absolute left-3 top-3 text-slate-400"/>
            <input className={`${inputClass(dark)} pl-9`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patient by name, UHID or mobile…" autoComplete="off"/>
            {(searching || patients.length > 0 || searchError) && (
              <div className={`absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border shadow-lg ${dark ? "border-slate-700 bg-[#202235]" : "border-slate-200 bg-white"}`}>
                {searching && <p className={`p-3 text-sm ${muted}`}>Searching patients…</p>}
                {searchError && <p className="p-3 text-sm text-rose-600">{searchError}</p>}
                {!searching && !searchError && patients.length === 0 && <p className={`p-3 text-sm ${muted}`}>No patients found.</p>}
                {patients.map((patient) => <button type="button" key={patient.id} onClick={() => { setSelected(patient); setQuery(""); setPatients([]); }} className={`block w-full border-b px-3 py-2.5 text-left last:border-0 ${dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-100 hover:bg-slate-50"}`}><span className="block text-sm font-medium">{patient.name}</span><span className={`mt-0.5 block text-xs ${muted}`}>{patient.patient_id} · {patient.mobile}</span></button>)}
              </div>
            )}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#F1F0FF] text-[#3E439C]"><Wallet size={16}/></span><div><h2 className={`text-sm font-semibold ${dark ? "text-slate-100" : "text-slate-900"}`}>Advance collection</h2><p className={`text-xs ${muted}`}>Enter the amount and original collection method.</p></div></div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label><span className={`mb-1.5 block text-xs font-medium ${muted}`}>Advance amount (₹) *</span><input required type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass(dark)} placeholder="0.00"/></label>
          <label><span className={`mb-1.5 block text-xs font-medium ${muted}`}>Payment method *</span><select required value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={inputClass(dark)}><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option><option>Cheque</option></select></label>
          <label><span className={`mb-1.5 block text-xs font-medium ${muted}`}>Transaction / reference number</span><input maxLength={150} value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} className={inputClass(dark)} placeholder="Optional for cash"/></label>
          <label className="md:col-span-2"><span className={`mb-1.5 block text-xs font-medium ${muted}`}>Notes</span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass(dark)} h-auto py-2`} placeholder="Optional collection notes"/></label>
        </div>
      </section>
      {error && <div role="alert" className="flex gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"><AlertCircle size={16}/>{error}</div>}
      <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
        <button type="button" onClick={onCancel} disabled={submitting} className={`h-10 rounded-lg border px-5 text-sm font-semibold ${dark ? "border-slate-700 text-slate-200" : "border-slate-200 text-slate-700"}`}>Cancel</button>
        <button type="submit" disabled={submitting || !selected || !amount || Number(amount) <= 0} className="h-10 rounded-lg bg-[#3E439C] px-5 text-sm font-semibold text-white disabled:opacity-50">{submitting ? "Recording…" : "Record Advance"}</button>
      </div>
    </form>
  );
}
