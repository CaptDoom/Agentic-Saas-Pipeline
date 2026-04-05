import Link from "next/link";
import { CheckCircle2, ChevronRight, Clock, Target } from "lucide-react";
import { RealtimeStream } from "@/components/RealtimeStream";

export default async function TaskQueuePage() {
    // Live DB integration replacing mock layers!
    interface TaskRow {
        id: string | number;
        studio_name: string;
        score: number;
        confidence: number;
        status: string;
        timing: string;
        mrr: string;
    }
    let mockTasks: TaskRow[] = [];
    
    try {
        const { db } = await import('@/lib/db');
        const res = await db.query(`
            SELECT l.id, s.name as studio_name, l.priority_score as score, 
                   0.98 as confidence, l.status, l.bant_signals
            FROM leads l
            JOIN studios s ON l.studio_id = s.id
            ORDER BY l.priority_score DESC
        `);
        mockTasks = res.rows.map(row => ({
            id: row.id,
            studio_name: row.studio_name,
            score: Math.round(row.score),
            confidence: row.confidence,
            status: row.status,
            timing: row.bant_signals ? row.bant_signals.timing : "Extracted",
            mrr: "$10,500" // Formatted mocked MRR pending explicit JSON extracts
        }));
    } catch (err) {
        console.error("No active DB", err);
    }

    const getScoreColor = (score: number) => {
        if (score >= 90) return "text-emerald-700 bg-emerald-50 border-emerald-200";
        if (score >= 80) return "text-blue-700 bg-blue-50 border-blue-200";
        return "text-gray-700 bg-gray-50 border-gray-200";
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 p-8 relative">
            <RealtimeStream />
            <div className="mb-6 border-b border-gray-200 pb-4 flex justify-between items-end">
                <div>
                   <h1 className="text-2xl font-bold text-gray-900 mb-1">Queue Pipeline</h1>
                   <p className="text-gray-600 text-sm">Actionable pipeline metrics generated natively via AI scoring.</p>
                </div>
                <div className="text-sm font-medium text-gray-500">Unassigned AE Environment</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
               <div className="bg-[#111113] border border-white/5 p-6 rounded-xl">
                    <div className="text-sm text-gray-500 font-semibold mb-2 flex items-center gap-2"><Target className="w-4 h-4"/> High Priority</div>
                    <div className="text-4xl font-bold text-white">12</div>
               </div>
               <div className="bg-[#111113] border border-white/5 p-6 rounded-xl">
                    <div className="text-sm text-gray-500 font-semibold mb-2 flex items-center gap-2"><Clock className="w-4 h-4"/> Pending Approval</div>
                    <div className="text-4xl font-bold text-white">4</div>
               </div>
               <div className="bg-[#111113] border border-white/5 p-6 rounded-xl">
                    <div className="text-sm text-amber-500/80 font-semibold mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Executed Today</div>
                    <div className="text-4xl font-bold text-white">18</div>
               </div>
            </div>

            <div className="bg-[#111113] border border-white/5 rounded-xl overflow-hidden shadow-2xl flex-1">
                <table className="w-full text-left">
                    <thead className="bg-[#1a1a1f] border-b border-white/5 text-gray-400 text-sm font-semibold uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Studio / Prospect</th>
                            <th className="px-6 py-4">Est. MRR</th>
                            <th className="px-6 py-4">BANT Score</th>
                            <th className="px-6 py-4">AI Confidence</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {mockTasks.map(task => (
                            <tr key={task.id} className="hover:bg-white/5 transition-colors group cursor-pointer">
                                <td className="px-6 py-4">
                                    <div className="text-white font-medium">{task.studio_name}</div>
                                    <div className="text-xs text-gray-500">{task.timing}</div>
                                </td>
                                <td className="px-6 py-4 text-gray-300 font-mono">{task.mrr}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold border ${getScoreColor(task.score)}`}>{task.score} / 100</span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="w-full bg-black rounded-full h-2">
                                        <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${task.confidence * 100}%` }}></div>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">{(task.confidence * 100).toFixed(0)}% Certainty</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-xs font-semibold text-gray-400 bg-black px-2 py-1 rounded uppercase tracking-wider">{task.status}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <Link href={`/ae/tasks/${task.id}`} className="text-teal-400 hover:text-teal-300 transition-colors inline-flex items-center gap-1 text-sm font-semibold group-hover:underline">
                                        Open Assets <ChevronRight className="w-4 h-4" />
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
