
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Phone,
  ClipboardList,
  Wallet,
  TrendingUp,
  ReceiptText,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import AppFooter from "../Components/Layout/AppFooter";
import { useTheme } from "../Context/ThemeContext";
import { advanceService } from "../Services/advanceService";

const getValue = (...values) => {
  const value = values.find(
    (item) => item !== undefined && item !== null && item !== ""
  );
  return value ?? "—";
};

const getPatientName = (patient) => patient?.name?.trim() || "Patient";
const getPatientId = (patient) => getValue(patient?.patient_id);

const getAge = (patient) => {
  if (!patient?.date_of_birth) return "—";

  const birthDate = new Date(patient.date_of_birth);
  if (Number.isNaN(birthDate.getTime())) return "—";

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();

  const birthdayNotReached =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());

  if (birthdayNotReached) age -= 1;

  return age >= 0 ? `${age} years` : "—";
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

// Information field
const InfoField = ({ label, value, dark }) => (
  <div className="min-w-0 space-y-1.5">
    <p
      className={`text-xs font-medium ${
        dark ? "text-slate-400" : "text-slate-500"
      }`}
    >
      {label}
    </p>

    <p
      className={`break-words text-sm font-normal ${
        dark ? "text-slate-200" : "text-slate-700"
      }`}
    >
      {getValue(value)}
    </p>
  </div>
);

// Information section
const DetailSection = ({
  title,
  description,
  icon: Icon,
  children,
  dark,
}) => (
  <section
    className={`rounded-xl border p-4 sm:p-5 ${
      dark
        ? "border-slate-800 bg-[#171827]"
        : "border-slate-200/80 bg-white shadow-sm"
    }`}
  >
    <div className="mb-4 flex items-center gap-3">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          dark
            ? "bg-[#303253] text-[#C8C6FF]"
            : "bg-[#F1F0FF] text-[#3E439C]"
        }`}
      >
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div>
        <h2
          className={`text-sm font-semibold ${
            dark ? "text-slate-100" : "text-slate-800"
          }`}
        >
          {title}
        </h2>

        {description && (
          <p
            className={`mt-0.5 text-xs ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {description}
          </p>
        )}
      </div>
    </div>

    <div className="grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
      {children}
    </div>
  </section>
);

// Financial KPI card
const FinancialCard = ({
  title,
  value,
  description,
  icon: Icon,
  tone,
  dark,
  loading,
}) => {
  const tones = {
    balance: dark
      ? "bg-[#29284B] text-[#C8C6FF]"
      : "bg-[#F1F0FF] text-[#3E439C]",

    added: dark
      ? "bg-emerald-950/50 text-emerald-300"
      : "bg-emerald-50 text-emerald-700",

    utilized: dark
      ? "bg-amber-950/50 text-amber-300"
      : "bg-amber-50 text-amber-700",
  };

  return (
    <article
      className={`rounded-xl border p-4 transition-colors duration-200 ${
        dark
          ? "border-slate-800 bg-[#171827]"
          : "border-slate-200/80 bg-white shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-sm font-medium ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {title}
          </p>

          {loading ? (
            <div
              className={`mt-4 h-7 w-32 animate-pulse rounded-md ${
                dark ? "bg-slate-700" : "bg-slate-100"
              }`}
            />
          ) : (
            <p
              className={`mt-2 break-words text-xl font-normal tracking-tight ${
                dark ? "text-slate-100" : "text-slate-800"
              }`}
            >
              {formatCurrency(value)}
            </p>
          )}

          <p
            className={`mt-1.5 text-xs ${
              dark ? "text-slate-500" : "text-slate-400"
            }`}
          >
            {description}
          </p>
        </div>

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
        >
          <Icon size={18} strokeWidth={1.7} />
        </div>
      </div>
    </article>
  );
};

export default function PatientDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();

  const dark = theme === "dark";
  const patient = location.state?.patient;

  const [financialSummary, setFinancialSummary] = useState(null);
  const [financialLoading, setFinancialLoading] = useState(true);
  const [financialError, setFinancialError] = useState("");

  // API requires the internal numeric patient ID, not the UHID.
  const internalPatientId = useMemo(() => {
    const candidate = patient?.id ?? patient?.patient_db_id;

    return candidate !== undefined &&
      candidate !== null &&
      String(candidate).trim() !== ""
      ? candidate
      : null;
  }, [patient]);

  const loadFinancialSummary = async () => {
    if (!internalPatientId) {
      setFinancialSummary(null);
      setFinancialError(
        "The patient's internal database ID is missing. Reopen this record from the Patients page."
      );
      setFinancialLoading(false);
      return;
    }

    setFinancialLoading(true);
    setFinancialError("");

    try {
      const response = await advanceService.patientBalance(
        internalPatientId
      );
      setFinancialSummary(response);
    } catch (error) {
      setFinancialSummary(null);
      setFinancialError(
        error.message || "Unable to load patient financial summary."
      );
    } finally {
      setFinancialLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const fetchSummary = async () => {
      if (!internalPatientId) {
        setFinancialSummary(null);
        setFinancialError(
          "The patient's internal database ID is missing. Reopen this record from the Patients page."
        );
        setFinancialLoading(false);
        return;
      }

      setFinancialLoading(true);
      setFinancialError("");

      try {
        const response = await advanceService.patientBalance(
          internalPatientId
        );

        if (active) {
          setFinancialSummary(response);
        }
      } catch (error) {
        if (active) {
          setFinancialSummary(null);
          setFinancialError(
            error.message || "Unable to load patient financial summary."
          );
        }
      } finally {
        if (active) {
          setFinancialLoading(false);
        }
      }
    };

    fetchSummary();

    return () => {
      active = false;
    };
  }, [internalPatientId]);

  const primaryText = dark
    ? "text-slate-100"
    : "text-slate-900";

  const secondaryText = dark
    ? "text-slate-400"
    : "text-slate-500";

  const registrationDetails = [
    {
      label: "Registration Date",
      value: formatDate(patient?.registered_at),
    },
    {
      label: "Registration Number",
      value: patient?.registration_number,
    },
  ].filter(
    (field) =>
      field.value !== undefined &&
      field.value !== null &&
      field.value !== ""
  );

  if (!patient) {
    return (
      <div
        className={`min-h-screen ${
          dark
            ? "bg-[#11121F] text-slate-100"
            : "bg-[#F6F6FC] text-[#20213A]"
        }`}
      >
        <AppSidebar />

        <div className="min-h-screen min-w-0 md:ml-[72px] lg:ml-[260px]">
          <TopNavbar
            title="Patient Details"
            breadcrumb={[
              "Hospital Management",
              "Patients",
              "Patient Details",
            ]}
          />

          <main className="w-full px-4 py-6 sm:px-5 lg:px-6">
            <div
              className={`rounded-xl border p-8 text-center ${
                dark
                  ? "border-slate-800 bg-[#171827]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <UserRound
                size={36}
                className={`mx-auto mb-3 ${
                  dark ? "text-slate-500" : "text-slate-400"
                }`}
              />

              <h2 className="text-base font-semibold">
                Patient information unavailable
              </h2>

              <p className={`mt-2 text-sm ${secondaryText}`}>
                Please return to the Patients page and open the patient
                record again.
              </p>

              <button
                type="button"
                onClick={() => navigate("/patients")}
                className="mt-5 rounded-lg bg-[#3E439C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#323782]"
              >
                Back to Patients
              </button>
            </div>

            <AppFooter />
          </main>
        </div>
      </div>
    );
  }

  const patientName = getPatientName(patient);
  const patientIdValue = getPatientId(patient);

  return (
    <div
      className={`min-h-screen min-w-0 ${
        dark
          ? "bg-[#11121F] text-slate-100"
          : "bg-[#F6F6FC] text-[#20213A]"
      }`}
    >
      <AppSidebar />

      <div className="min-h-screen min-w-0 md:ml-[72px] lg:ml-[260px]">
        <TopNavbar
          title="Patient Details"
          breadcrumb={[
            "Hospital Management",
            "Patients",
            "Patient Details",
          ]}
        />

        <main className="w-full space-y-5 px-4 py-5 sm:px-5 lg:px-6">
          {/* Page heading */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/patients")}
              aria-label="Back to patients"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                dark
                  ? "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0">
              <p
                className={`mb-1 text-xs font-medium uppercase tracking-wide ${
                  dark ? "text-[#B9B7FF]" : "text-[#3E439C]"
                }`}
              >
                Patient Record
              </p>

              <h1 className={`text-xl font-semibold tracking-tight ${primaryText}`}>
                Patient Details
              </h1>

              <p className={`mt-1 text-sm ${secondaryText}`}>
                Patient profile and financial overview
              </p>
            </div>
          </div>

          {/* Patient header */}
          <section
            className={`rounded-xl border p-4 sm:p-5 ${
              dark
                ? "border-slate-800 bg-[#171827]"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex flex-wrap items-center gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  dark
                    ? "bg-[#39395F] text-[#D6D4FF]"
                    : "bg-[#EAE8FF] text-[#3E439C]"
                }`}
              >
                <UserRound size={24} strokeWidth={1.7} />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className={`break-words text-lg font-medium ${primaryText}`}>
                  {patientName}
                </h2>

                <p className={`mt-1.5 text-sm ${secondaryText}`}>
                  Patient ID / UHID:{" "}
                  <span
                    className={`font-bold ${
                      dark ? "text-[#C8C6FF]" : "text-[#3E439C]"
                    }`}
                  >
                    {patientIdValue}
                  </span>
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  dark
                    ? "bg-slate-800 text-slate-300"
                    : "bg-[#F1F0FF] text-[#3E439C]"
                }`}
              >
                Patient Record
              </span>
            </div>
          </section>

          {/* Financial summary */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className={`text-sm font-semibold ${primaryText}`}>
                  Patient Financial Summary
                </h2>

                <p className={`mt-1 text-xs ${secondaryText}`}>
                  Lifetime advance activity and currently available balance
                </p>
              </div>

              {!financialLoading && !financialError && (
                <span className={`text-[11px] ${secondaryText}`}>
                  Amounts in INR
                </span>
              )}
            </div>

            {financialError ? (
              <div
                className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  dark
                    ? "border-rose-900/70 bg-rose-950/20"
                    : "border-rose-200 bg-rose-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0 text-rose-500"
                  />

                  <div>
                    <p
                      className={`text-sm font-medium ${
                        dark ? "text-rose-200" : "text-rose-800"
                      }`}
                    >
                      Financial summary unavailable
                    </p>

                    <p
                      className={`mt-1 text-xs ${
                        dark ? "text-rose-300/80" : "text-rose-700"
                      }`}
                    >
                      {financialError}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={loadFinancialSummary}
                  disabled={!internalPatientId || financialLoading}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-300 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw size={14} />
                  Retry
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <FinancialCard
                  title="Current Advance Balance"
                  value={
                    financialSummary?.current_advance_balance ??
                    financialSummary?.general_advance_balance
                  }
                  description="Available general advance balance"
                  icon={Wallet}
                  tone="balance"
                  dark={dark}
                  loading={financialLoading}
                />

                <FinancialCard
                  title="Total Advance Added"
                  value={financialSummary?.total_advance_added}
                  description="Total advance collections received"
                  icon={TrendingUp}
                  tone="added"
                  dark={dark}
                  loading={financialLoading}
                />

                <FinancialCard
                  title="Total Advance Utilized"
                  value={financialSummary?.total_advance_utilized}
                  description="Applied to bills and transferred to IP Deposit"
                  icon={ReceiptText}
                  tone="utilized"
                  dark={dark}
                  loading={financialLoading}
                />
              </div>
            )}
          </section>

          {/* Personal information */}
          <DetailSection
            title="Personal Information"
            description="Basic demographic and personal details"
            icon={UserRound}
            dark={dark}
          >
            <InfoField label="Full Name" value={patientName} dark={dark} />

            <InfoField
              label="Date of Birth"
              value={
                patient.date_of_birth
                  ? formatDate(patient.date_of_birth)
                  : "—"
              }
              dark={dark}
            />

            <InfoField label="Age" value={getAge(patient)} dark={dark} />
            <InfoField label="Gender" value={patient.gender} dark={dark} />
            <InfoField
              label="Source of Lead"
              value={patient.source_of_lead}
              dark={dark}
            />
          </DetailSection>

          {/* Contact information */}
          <DetailSection
            title="Contact Information"
            description="Patient contact and address details"
            icon={Phone}
            dark={dark}
          >
            <InfoField
              label="Mobile Number"
              value={patient.mobile}
              dark={dark}
            />

            <InfoField
              label="Email Address"
              value={patient.email}
              dark={dark}
            />

            <InfoField
              label="Address"
              value={patient.address}
              dark={dark}
            />
          </DetailSection>

          {/* Registration information */}
          <DetailSection
            title="Registration Information"
            description="Patient identification and registration details"
            icon={ClipboardList}
            dark={dark}
          >
            <InfoField
              label="Patient ID / UHID"
              value={patientIdValue}
              dark={dark}
            />

            {registrationDetails.map((field) => (
              <InfoField
                key={field.label}
                label={field.label}
                value={field.value}
                dark={dark}
              />
            ))}
          </DetailSection>

          <AppFooter />
        </main>
      </div>
    </div>
  );
}
