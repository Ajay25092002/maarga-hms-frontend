import { useNavigate } from "react-router-dom";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const dateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export default function AdvancesTable({ items = [], loading, dark }) {
  const navigate = useNavigate();

  const border = dark ? "border-slate-700" : "border-slate-100";
  const muted = dark ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        dark ? "border-slate-700 bg-[#191A2A]" : "border-slate-200 bg-white"
      }`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] text-left text-sm">
          <thead
            className={
              dark
                ? "bg-[#202235] text-slate-300"
                : "bg-[#FAFAFD] text-slate-500"
            }
          >
            <tr>
              {[
                "Receipt",
                "Patient",
                "Collected On",
                "Payment Mode",
                "Collected",
                "Utilized",
                "Refunded",
                "Available",
                "Status",
                "Actions",
              ].map((heading) => (
                <th key={heading} className="px-4 py-3 text-xs font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10" className={`px-4 py-12 text-center ${muted}`}>
                  Loading advance collections…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan="10" className={`px-4 py-12 text-center ${muted}`}>
                  No advance collections found.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const balance = Number(item.available_balance) || 0;
                const utilized = Number(item.utilized_amount) || 0;
                const refunded = Number(item.refunded_amount) || 0;

                const status =
                  balance > 0
                    ? utilized > 0 || refunded > 0
                      ? "Partially Utilized"
                      : "Available"
                    : utilized > 0
                      ? "Fully Utilized"
                      : refunded > 0
                        ? "Refunded"
                        : "Fully Utilized";

                return (
                  <tr
                    key={item.id}
                    className={`border-t ${border} ${
                      dark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {/* Receipt Number */}
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/advances/${item.id}`)}
                        className="font-semibold text-[#3E439C] transition hover:underline dark:text-[#B9B7FF]"
                      >
                        {item.receipt_number}
                      </button>
                    </td>

                    {/* Patient */}
                    <td className="px-4 py-3">
                      <p className="font-medium">{item.patient_name}</p>
                      <p className={`mt-0.5 text-xs ${muted}`}>
                        {item.patient_uhid} · {item.patient_mobile || "—"}
                      </p>
                    </td>

                    {/* Collected On */}
                    <td className="px-4 py-3 text-xs">
                      {dateTime(item.collected_at)}
                    </td>

                    {/* Payment Mode */}
                    <td className="px-4 py-3">{item.payment_method}</td>

                    {/* Collected */}
                    <td className="px-4 py-3 font-semibold">
                      {currency(item.amount)}
                    </td>

                    {/* Utilized */}
                    <td className="px-4 py-3 font-semibold">
                      {currency(utilized)}
                    </td>

                    {/* Refunded */}
                    <td className="px-4 py-3 font-semibold">
                      {currency(refunded)}
                    </td>

                    {/* Available */}
                    <td className="px-4 py-3 font-semibold">
                      {currency(balance)}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                          status === "Available"
                            ? "bg-emerald-50 text-emerald-700"
                            : status === "Fully Utilized"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/advances/${item.id}`)}
                        className={`inline-flex h-8 min-w-[76px] items-center justify-center rounded-md border px-4 text-xs font-semibold transition-colors ${
                          dark
                            ? "border-[#454875] bg-[#292B42] text-[#C5C6F5] hover:border-[#6265A5] hover:bg-[#343752]"
                            : "border-[#E4E4F5] bg-[#F5F5FC] text-[#4A4D9B] hover:border-[#C9C9EB] hover:bg-[#EEEEFA]"
                        }`}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
