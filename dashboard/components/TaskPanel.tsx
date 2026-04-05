import { DollarSign, Users, Clock, AlertTriangle, CheckCircle2 } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function TaskPanel({ task }: { task: any }) {
  // We use fallback mock data in case the DB doesn't have fields fully populated for MVP testing
  const data = task || {
    studio_name: "CorePower Yoga Denver",
    estimated_mrr: 12500,
    detected_software: ["Mindbody", "Stripe"],
    priority_score: 87,
    contact_name: "Sarah Chen",
    contact_title: "Owner",
    bant_signals: {
        budget: "Class capacity constraints hit 90% frequently",
        authority: "Direct Owner with purchasing power",
        need: "20+ reviews complaining about app crashes",
        timing: "Hired new Studio Manager 2 weeks ago"
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
    if (score >= 60) return "text-amber-400 bg-amber-400/10 border-amber-400/20";
    return "text-red-400 bg-red-400/10 border-red-400/20";
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c] border-r border-[#ffffff10]">
      {/* Header */}
      <div className="p-6 border-b border-[#ffffff10]">
        <div className="flex items-start justify-between mb-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">{data.studio_name}</h2>
          <div className={`px-3 py-1 rounded-full border shadow-sm font-bold flex items-center gap-2 ${getScoreColor(data.priority_score)}`}>
            <span>Score: {Math.round(data.priority_score)}</span>
          </div>
        </div>
        <p className="text-gray-400 text-sm flex items-center gap-2">
          {data.contact_name} <span className="w-1 h-1 rounded-full bg-gray-600"></span> {data.contact_title}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-px bg-[#ffffff10] mb-px">
        <div className="bg-[#0a0a0c] p-5">
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1"><DollarSign className="w-3 h-3"/> Est. MRR</div>
            <div className="text-xl font-bold text-white">${Number(data.estimated_mrr).toLocaleString()}/mo</div>
        </div>
        <div className="bg-[#0a0a0c] p-5">
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Current Stack</div>
            <div className="flex gap-2 flex-wrap">
                {(data.detected_software || []).map((sw: string) => (
                    <span key={sw} className="px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">{sw}</span>
                ))}
            </div>
        </div>
      </div>
      
      {/* B2B Intent Signals (Phase 6) */}
      <div className="bg-[#0a0a0c] p-5 border-b border-[#ffffff10]">
         <div className="flex justify-between items-center mb-2">
             <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider"><Users className="w-3 h-3 inline mr-1"/> Employee Headcount</div>
             <div className="text-white font-bold text-sm bg-white/5 px-2 py-1 rounded">{data.headcount || 12} Employees</div>
         </div>
         <div className="bg-amber-500/5 border border-amber-500/20 p-3 rounded-lg mt-3">
             <div className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2"><AlertTriangle className="w-3 h-3" /> External Intent Signal</div>
             <p className="text-amber-200/80 text-sm">Actively Hiring: <span className="font-semibold text-amber-400">Lead Yoga Instructor</span> (Posted 3 days ago)</p>
         </div>
      </div>

      {/* BANT Signals */}
      <div className="p-6 flex-1 overflow-y-auto border-t border-[#ffffff10]">
        <h3 className="text-white font-semibold mb-4 text-sm tracking-wide uppercase">AI Qualification Signals</h3>
        <div className="space-y-4">
            <div className="p-4 rounded-xl border border-[#ffffff10] bg-[#ffffff05]">
                <div className="flex items-center gap-2 text-teal-400 mb-2">
                    <DollarSign className="w-4 h-4"/> <span className="font-semibold">Budget</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{data.bant_signals?.budget || 'Insufficient signal'}</p>
            </div>
            
            <div className="p-4 rounded-xl border border-[#ffffff10] bg-[#ffffff05]">
                <div className="flex items-center gap-2 text-blue-400 mb-2">
                    <Users className="w-4 h-4"/> <span className="font-semibold">Authority</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{data.bant_signals?.authority || 'Insufficient signal'}</p>
            </div>

            <div className="p-4 rounded-xl border border-[#ffffff10] bg-[#ffffff05]">
                <div className="flex items-center gap-2 text-amber-400 mb-2">
                    <AlertTriangle className="w-4 h-4"/> <span className="font-semibold">Need (Pain)</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{data.bant_signals?.need || 'Insufficient signal'}</p>
            </div>

            <div className="p-4 rounded-xl border border-[#ffffff10] bg-[#ffffff05]">
                <div className="flex items-center gap-2 text-purple-400 mb-2">
                    <Clock className="w-4 h-4"/> <span className="font-semibold">Timing</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{data.bant_signals?.timing || 'Insufficient signal'}</p>
            </div>
        </div>
      </div>
    </div>
  );
}
