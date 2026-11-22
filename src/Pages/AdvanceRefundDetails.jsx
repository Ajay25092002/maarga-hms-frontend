import { useEffect,useState } from "react";
import { ArrowLeft,RefreshCw } from "lucide-react";
import { useNavigate,useParams } from "react-router-dom";
import AppSidebar from "../Components/Layout/AppSidebar";
import TopNavbar from "../Components/Layout/TopNavbar";
import AppFooter from "../Components/Layout/AppFooter";
import { useTheme } from "../Context/ThemeContext";
import { advanceService } from "../Services/advanceService";
const money=v=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(Number(v)||0);
export default function AdvanceRefundDetails(){
 const {transactionId}=useParams(),navigate=useNavigate(),{theme}=useTheme(),dark=theme==="dark";
 const [data,setData]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 async function load(){setLoading(true);setError("");try{setData(await advanceService.refundDetails(transactionId));}catch(e){setError(e.message||"Unable to load refund.");}finally{setLoading(false);}}
 useEffect(()=>{load();},[transactionId]);
 const panel=`rounded-lg border p-4 ${dark?"border-slate-700 bg-[#1B1C2B]":"border-slate-200 bg-white"}`;
 const muted=dark?"text-slate-400":"text-slate-500";
 const legacyMethod = data?.notes?.match(/Refund Method: ([^.]+)/)?.[1];
 const legacyReason = data?.notes?.match(/Reason: ([^.]+)/)?.[1];
 const method = data?.refund_method || legacyMethod || "—";
 const reason = data?.refund_reason || legacyReason || "—";
 return <div className={`min-h-screen ${dark?"bg-[#11121F] text-slate-100":"bg-[#F6F6FC] text-[#20213A]"}`}><AppSidebar/><div className="min-h-screen md:ml-[72px] lg:ml-[260px]"><TopNavbar title="Advance Refund Details" breadcrumb={["Billing","Advance Refunds","Details"]}/><main className="space-y-5 px-3 py-5 sm:px-4 lg:px-5"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><button onClick={()=>navigate("/advance-refunds")} className={`rounded-md border p-2 ${dark?"border-slate-700":"border-slate-200 bg-white"}`}><ArrowLeft size={17}/></button><div><h1 className="text-lg font-medium">Advance Refund Details</h1><p className={`text-sm ${muted}`}>Details of the selected advance refund transaction.</p></div></div><button onClick={load} className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${dark?"border-slate-700":"border-slate-200 bg-white"}`}><RefreshCw size={14}/> Refresh</button></div>
 {error&&<div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
 {loading?<div className={`${panel} text-center`}>Loading…</div>:data&&<><section className={panel}><div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{[["Advance Transaction No.",data.transaction_number || "—"],["Advance Receipt",data.receipt_number],["Refund Date",data.created_at?new Date(data.created_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}):"—"],["Refund Amount",money(data.amount)],["Patient",data.patient_name],["UHID",data.patient_uhid],["Mobile",data.mobile],["Recorded By",data.recorded_by||"—"],["Refund Method",method],["Reference Number",data.reference_number||"—"],["Reason",reason],["Original Advance Amount",money(data.advance_amount)]].map(([k,v])=><div key={k}><p className={`text-xs ${muted}`}>{k}</p><p className="mt-1 text-sm">{v||"—"}</p></div>)}</div>{data.notes&&<p className={`mt-4 border-t pt-3 text-sm ${dark?"border-slate-700":"border-slate-100"}`}>Notes: {data.notes}</p>}</section><section className={panel}><p className="text-sm">This refund is recorded against advance receipt <span className="text-[#3E439C]">{data.receipt_number}</span> in the patient advance ledger.</p></section></>}
 <AppFooter/></main></div></div>;
}
