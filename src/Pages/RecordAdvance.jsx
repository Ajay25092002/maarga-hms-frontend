import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import AppFooter from "../Components/Layout/AppFooter";
import { useTheme } from "../Context/ThemeContext";
import AdvanceForm from "../Components/Advances/AdvanceForm";
import { advanceService } from "../Services/advanceService";

export default function RecordAdvance() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const dark = theme === "dark";
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async (payload) => {
    setSubmitting(true); setError("");
    try {
      const advance = await advanceService.create(payload);
      navigate(`/advances/${advance.id}`, { replace: true, state: { notice: "Advance recorded successfully." } });
    } catch (err) {
      setError(err.message || "Unable to record advance.");
    } finally { setSubmitting(false); }
  };

  return (
    <div className={`min-h-screen min-w-0 ${dark ? "bg-[#11121F] text-slate-100" : "bg-[#F6F6FC] text-[#20213A]"}`}>
      <AppSidebar/>
      <div className="min-h-screen min-w-0 md:ml-[72px] lg:ml-[260px]">
        <TopNavbar title="Record Advance" breadcrumb={["Hospital Management", "Billing", "Advances", "Record Advance"]}/>
        <main className="w-full max-w-none space-y-5 px-2 py-5 sm:px-3 lg:px-4">
          <div className="flex items-start gap-3">
            <button onClick={() => navigate("/advances")} className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${dark ? "border-slate-700" : "border-slate-200 bg-white"}`}><ArrowLeft size={17}/></button>
            <div><h1 className="text-2xl font-semibold">Record Patient Advance</h1><p className={`mt-1 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>Collect an advance independently of OP or IP bills.</p></div>
          </div>
          <AdvanceForm dark={dark} onSubmit={submit} submitting={submitting} error={error} onCancel={() => navigate("/advances")}/>
          <AppFooter/>
        </main>
      </div>
    </div>
  );
}
