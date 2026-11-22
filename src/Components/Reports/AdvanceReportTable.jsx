import { useMemo } from "react";
const currencyKeys = new Set(["amount", "total_collected", "general_advance_balance", "ip_deposit_balance", "total_amount", "bill_amount", "deposit_amount"]);
const dateKeys = new Set(["created_at", "collected_at"]);
const labels = {
  receipt_number: "Advance Receipt", transaction_number: "Advance Transaction No.", patient_name: "Patient", patient_uhid: "UHID", mobile: "Mobile",
  amount: "Amount", payment_method: "Payment Method", reference_number: "Reference", collected_at: "Collected At",
  transaction_type: "Transaction", bill_number: "Bill / Admission", bill_type: "Bill Type", created_at: "Date",
  created_by_name: "Processed By", total_collected: "Total Collected", general_advance_balance: "General Advance Balance",
  ip_deposit_balance: "IP Deposit Balance", notes: "Notes", refund_method: "Refund Method",
  refund_reason: "Refund Reason", reference_number: "External Reference",
};
const money = (v) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(v || 0));
export default function AdvanceReportTable({ items = [], loading, dark }) {
  const columns = useMemo(() => {
    if (!items.length) return [];
    const preferred = ["receipt_number", "transaction_number", "patient_name", "patient_uhid", "mobile", "amount", "payment_method", "refund_method", "refund_reason", "reference_number", "collected_at", "transaction_type", "bill_number", "bill_type", "total_collected", "general_advance_balance", "ip_deposit_balance", "created_at", "created_by_name", "notes"];
    return preferred.filter((key) => items.some((row) => row[key] !== undefined && row[key] !== null));
  }, [items]);
  const muted = dark ? "text-slate-400" : "text-slate-500";
  return <div className={`overflow-hidden rounded-xl border ${dark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"}`}>
    <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className={dark ? "bg-slate-800 text-slate-300" : "bg-slate-50 text-slate-600"}><tr>{columns.map((key) => <th key={key} className="px-4 py-3 text-xs font-semibold">{labels[key] || key.replaceAll("_", " ")}</th>)}</tr></thead><tbody>
      {loading ? <tr><td colSpan={Math.max(columns.length, 1)} className={`px-4 py-10 text-center ${muted}`}>Loading report…</td></tr> : !items.length ? <tr><td colSpan={Math.max(columns.length, 1)} className={`px-4 py-10 text-center ${muted}`}>No advance report records found.</td></tr> : items.map((row, index) => <tr key={row.id || row.receipt_number || `${index}`} className={`border-t ${dark ? "border-slate-800 text-slate-200" : "border-slate-100 text-slate-700"}`}>{columns.map((key) => <td key={key} className="max-w-[260px] px-4 py-3 text-xs">{currencyKeys.has(key) ? money(row[key]) : dateKeys.has(key) && row[key] ? new Date(row[key]).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : key === "transaction_type" ? (row[key] === "OP_BILL_PAYMENT" ? "Advance utilized" : row[key] === "IP_DEPOSIT_TRANSFER" ? "Transferred to IP deposit" : row[key] === "IP_DEPOSIT_USED" ? "IP deposit utilized" : row[key] === "IP_DEPOSIT_RETURN" ? "IP deposit returned to general advance" : row[key] === "ADVANCE_REFUND" ? "Advance refunded to patient" : row[key] === "IP_DEPOSIT_REFUND" ? "IP deposit refunded to patient" : String(row[key]).replaceAll("_", " ")) : row[key] ?? "—"}</td>)}</tr>)}
    </tbody></table></div>
  </div>;
}
