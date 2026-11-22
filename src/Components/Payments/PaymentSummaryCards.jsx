
import {
  Wallet,
  Banknote,
  ReceiptText,
  ArrowLeftRight,
  CalendarDays,
} from "lucide-react";

import { formatCurrency } from "./paymentUtils";

const paymentMetrics = [
  {
    key: "total_bill_payments",
    label: "Total Bill Payments",
    icon: Wallet,
    type: "currency",
  },
  {
    key: "cash_collections",
    label: "Cash Collections",
    icon: Banknote,
    type: "currency",
  },
  {
    key: "non_cash_collections",
    label: "Non-Cash Collections",
    icon: ReceiptText,
    type: "currency",
  },
  {
    key: "advance_applied",
    label: "Advance Applied to Bills",
    icon: ArrowLeftRight,
    type: "currency",
  },
  {
    key: "transaction_count",
    label: "Total Transactions",
    icon: CalendarDays,
    type: "count",
  },
];

export default function PaymentSummaryCards({
  summary = {},
  dark = false,
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        dark
          ? "border-[#34364F] bg-[#191A2A]"
          : "border-[#DFE2F1] bg-white"
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {paymentMetrics.map((metric, index) => {
          const Icon = metric.icon;

          const value =
            metric.type === "count"
              ? Number(summary[metric.key] || 0).toLocaleString("en-IN")
              : formatCurrency(summary[metric.key] || 0);

          return (
            <div
              key={metric.key}
              className={`
                flex min-w-0 items-center gap-3
                px-4 py-3
                min-h-[76px]
                border-b
                ${dark ? "border-[#34364F]" : "border-[#DFE2F1]"}

                sm:odd:border-r
                sm:even:border-r-0

                lg:border-r
                lg:[&:nth-child(3n)]:border-r-0
                lg:[&:nth-child(n+4)]:border-b-0

                2xl:border-r
                2xl:[&:nth-child(3n)]:border-r
                2xl:[&:nth-child(5n)]:border-r-0
                2xl:border-b-0
              `}
            >
              {/* Icon */}
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  dark
                    ? "bg-[#292B48] text-[#A5A7F5]"
                    : "bg-[#F0EFFF] text-[#4548A8]"
                }`}
              >
                <Icon size={18} strokeWidth={1.8} />
              </div>

              {/* KPI label and value */}
              <div className="min-w-0">
                <p
                  className={`text-[13px] leading-5 ${
                    dark ? "text-slate-400" : "text-[#64748B]"
                  }`}
                >
                  {metric.label}
                </p>

                <p
                  className={`mt-0.5 text-[15px] font-semibold leading-5 tabular-nums ${
                    dark ? "text-slate-100" : "text-[#111827]"
                  }`}
                >
                  {value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
