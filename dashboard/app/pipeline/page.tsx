import { Activity, ArrowUpRight, ArrowDownRight, AlertCircle, BarChart3 } from "lucide-react";

export default function PipelineHealthPage() {
    return (
        <div className="flex flex-col h-full bg-[#0a0a0c] p-10">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-white mb-2">Pipeline Health</h1>
                <p className="text-gray-400">Sales Ops view for automated stage aging alerts and leak detection.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-[#111113] border border-white/5 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><Activity className="w-5 h-5"/></div>
                        <span className="flex items-center text-emerald-400 text-sm font-bold"><ArrowUpRight className="w-4 h-4 mr-1"/> 12%</span>
                    </div>
                    <div className="text-gray-500 text-sm font-semibold mb-1">Win Rate (30d)</div>
                    <div className="text-2xl font-bold text-white">24.5%</div>
                </div>
                <div className="bg-[#111113] border border-white/5 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-teal-500/10 rounded-lg text-teal-400"><BarChart3 className="w-5 h-5"/></div>
                        <span className="flex items-center text-red-400 text-sm font-bold"><ArrowDownRight className="w-4 h-4 mr-1"/> 3%</span>
                    </div>
                    <div className="text-gray-500 text-sm font-semibold mb-1">Pipeline Velocity</div>
                    <div className="text-2xl font-bold text-white">$45k / mo</div>
                </div>
            </div>

            <h2 className="text-xl font-bold text-white mb-6">Critical Stage Aging Alerts</h2>
            <div className="space-y-4 max-w-4xl">
                <div className="bg-[#111113] border-l-4 border-amber-500 rounded-r-xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <AlertCircle className="w-6 h-6 text-amber-500" />
                        <div>
                            <h4 className="text-white font-semibold">Lead &apos;F45 Training Westside&apos; stuck in Due Diligence</h4>
                            <p className="text-sm text-gray-400">Has been in status for 14 days. Historically drops off after 10 days.</p>
                        </div>
                    </div>
                    <button className="bg-white/5 border border-white/10 text-white px-4 py-2 rounded font-medium hover:bg-white/10 transition">Ping AE</button>
                </div>
            </div>
        </div>
    )
}
