
import {
  Banknote,
  Wallet,
  ArrowLeftRight,
  RotateCcw,
} from "lucide-react";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const cards = [
  {
    key: "total_collected",
    label: "Total Advance Collected",
    description: "All advance receipts recorded since setup",
    icon: Banknote,
  },
  {
    key: "general_available",
    label: "Available General Advance",
    description: "Current unutilized general advance balance",
    icon: Wallet,
  },
  {
    key: "total_utilized",
    label: "Total Advance Utilized",
    description:
      "Advance applied to bills plus amounts transferred to IP Deposit",
    icon: ArrowLeftRight,
  },
  {
    key: "total_refunded",
    label: "Advance Amount Refunded",
    description:
      "General advance refunded to patients; excludes IP deposit refunds",
    icon: RotateCcw,
  },
];

export default function AdvanceKpiCards({ data = {}, dark = false }) {
  return (
    <section
      className={`overflow-hidden rounded-xl border ${
        dark
          ? "border-[#34364F] bg-[#1B1C2B]"
          : "border-[#DFE2F1] bg-white"
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ key, label, description, icon: Icon }, index) => (
          <div
            key={key}
            title={description}
            className={`
              flex min-w-0 items-center gap-3
              px-4 py-3
              min-h-[68px]
              border-b
              ${dark ? "border-[#34364F]" : "border-[#DFE2F1]"}

              sm:[&:nth-child(odd)]:border-r
              sm:[&:nth-child(even)]:border-r-0

              lg:border-r
              lg:[&:nth-child(4n)]:border-r-0
              lg:border-b-0
            `}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                dark
                  ? "bg-[#292B49] text-[#D6D4FF]"
                  : "bg-[#F1F0FF] text-[#3E439C]"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <p
                className={`text-[13px] leading-5 ${
                  dark ? "text-slate-400" : "text-[#657BA2]"
                }`}
              >
                {label}
              </p>

              <p
                className={`mt-0.5 text-[15px] font-semibold leading-5 tabular-nums ${
                  dark ? "text-slate-100" : "text-[#101828]"
                }`}
              >
                {currency(data[key])}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
