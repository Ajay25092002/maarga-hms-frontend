const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value) || 0);
const dateTime = (value) => value ? new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "—";
const labels = {
  OP_BILL_PAYMENT: "Advance utilized",
  IP_DEPOSIT_TRANSFER: "Transferred to IP deposit",
  IP_DEPOSIT_USED: "IP deposit utilized",
  ADVANCE_REFUND: "Advance refund",
  IP_DEPOSIT_REFUND: "IP deposit refund",
  IP_DEPOSIT_RETURN: "IP deposit returned",
  REVERSAL: "Transaction reversal",
};

export default function AdvanceTransactionsTable({ transactions = [], dark }) {
  const muted = dark ? "text-slate-400" : "text-slate-500";
  return (
    <div className={`overflow-hidden rounded-xl border ${dark ? "border-slate-700 bg-[#191A2A]" : "border-slate-200 bg-white"}`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className={dark ? "bg-[#202235] text-slate-300" : "bg-[#FAFAFD] text-slate-500"}><tr>{["Date", "ATN", "Transaction", "Bill / Admission", "From → To", "Amount", "Processed By"].map((h) => <th key={h} className="px-4 py-3 text-xs font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {transactions.length === 0 ? <tr><td colSpan="7" className={`px-4 py-10 text-center ${muted}`}>No utilization transactions recorded yet.</td></tr> : transactions.map((t) => <tr key={t.id} className={`border-t ${dark ? "border-slate-700 text-slate-200" : "border-slate-100 text-slate-700"}`}>
              <td className="px-4 py-3 text-xs">{dateTime(t.created_at)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-[#3E439C] dark:text-[#D6D4FF]">{t.transaction_number || "—"}</td>
              <td className="px-4 py-3 font-medium">{labels[t.transaction_type] || t.transaction_type}</td>
              <td className="px-4 py-3">{t.bill_number || "—"}{t.bill_type ? <span className={`ml-1 text-xs ${muted}`}>({t.bill_type})</span> : ""}</td>
              <td className="px-4 py-3 text-xs">{t.source_account} → {t.destination_account}</td>
              <td className="px-4 py-3 font-semibold">{currency(t.amount)}</td>
              <td className="px-4 py-3">{t.created_by_name || "—"}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
