import Link from "next/link";
import { ArrowRight, Zap, Target, Layout } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-12 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/20 via-[#040405] to-[#040405]">
      <div className="max-w-3xl text-center space-y-8">
        <div className="inline-flex items-center space-x-2 bg-teal-500/10 text-teal-400 px-4 py-2 rounded-full border border-teal-500/20 shadow-[0_0_20px_rgba(45,212,191,0.15)] transition-all animate-pulse-slow">
          <Zap className="w-4 h-4 fill-current" />
          <span className="text-sm font-semibold tracking-wide uppercase">System Online</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-gray-200 to-gray-500 drop-shadow-sm">
          Welcome to <br />
          <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">FitnessSalesAgent</span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-400 font-light max-w-2xl mx-auto leading-relaxed">
          The autonomous multi-agent orchestration platform. We&apos;ve scraped, qualified, and pre-generated perfectly tailored demo content for your top leads. 
        </p>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link href="/ae/tasks/mock-task-123" className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-teal-500 font-pj rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 hover:bg-teal-400 hover:shadow-[0_0_25px_rgba(45,212,191,0.4)] hover:-translate-y-1">
            <span className="mr-3">View AE Task Queue</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 text-left">
          <div className="p-6 rounded-2xl bg-[#ffffff05] border border-[#ffffff10] backdrop-blur-sm">
            <Target className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-white font-semibold mb-2">Pre-Qualified Leads</h3>
            <p className="text-sm text-gray-400">Agents have sifted through thousands of studios to deliver you only BANT-qualified prospects.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#ffffff05] border border-[#ffffff10] backdrop-blur-sm">
            <Layout className="w-8 h-8 text-teal-400 mb-4" />
            <h3 className="text-white font-semibold mb-2">Automated Assets</h3>
            <p className="text-sm text-gray-400">Battle cards, personalized scripts, and sandbox environments ready before your first touch.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#ffffff05] border border-[#ffffff10] backdrop-blur-sm">
            <Zap className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="text-white font-semibold mb-2">One-Click Excute</h3>
            <p className="text-sm text-gray-400">Keep CAN-SPAM compliant by verifying outputs and executing workflows directly from your queue.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
