import { Search, X } from "lucide-react";

const inputClass = (dark) => `h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-[#3E439C] ${dark ? "border-slate-700 bg-[#11121F] text-slate-100" : "border-slate-200 bg-white text-slate-800"}`;

export default function AdvanceFilters({ filters, onChange, onReset, dark }) {
  return (
    <div className={`grid grid-cols-1 gap-3 rounded-xl border p-4 sm:grid-cols-2 xl:grid-cols-6 ${dark ? "border-slate-700 bg-[#191A2A]" : "border-slate-200 bg-white"}`}>
      <label className="relative sm:col-span-2">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input className={`${inputClass(dark)} pl-9`} placeholder="Search receipt, patient, UHID..." value={filters.search} onChange={(e) => onChange("search", e.target.value)}/>
      </label>
      <select className={inputClass(dark)} value={filters.payment_method} onChange={(e) => onChange("payment_method", e.target.value)}>
        <option value="">All payment modes</option><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option><option>Cheque</option>
      </select>
      <select className={inputClass(dark)} value={filters.status} onChange={(e) => onChange("status", e.target.value)}>
        <option value="">All statuses</option><option>Available</option><option>Partially Utilized</option><option>Fully Utilized</option>
      </select>
      <input aria-label="From date" type="date" className={inputClass(dark)} value={filters.date_from} onChange={(e) => onChange("date_from", e.target.value)}/>
      <div className="flex gap-2">
        <input aria-label="To date" type="date" className={inputClass(dark)} value={filters.date_to} onChange={(e) => onChange("date_to", e.target.value)}/>
        <button type="button" onClick={onReset} title="Clear filters" className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border ${dark ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-600"}`}><X size={16}/></button>
      </div>
    </div>
  );
}
