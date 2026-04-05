import Link from "next/link";
import { LayoutDashboard, CheckSquare, Target, Activity, Settings } from "lucide-react";

export function Sidebar() {
  return (
    <div className="w-64 border-r border-[#ffffff10] bg-[#09090b] text-[#a0a0ab] flex flex-col h-screen fixed left-0 top-0">
      <div className="p-6">
        <h2 className="text-xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
          FitnessSalesAgent
        </h2>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        <Link href="/" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-[#ffffff0a] hover:text-white transition-colors group">
          <LayoutDashboard className="w-5 h-5 group-hover:text-teal-400 transition-colors" />
          <span className="font-medium text-sm">Dashboard</span>
        </Link>
        <Link href="/ae/tasks" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg bg-[#ffffff0a] text-white transition-colors group relative">
          <div className="absolute left-0 w-1 h-full bg-teal-400 rounded-r-full"></div>
          <CheckSquare className="w-5 h-5 text-teal-400" />
          <span className="font-medium text-sm">Task Queue</span>
          <span className="ml-auto bg-teal-400/20 text-teal-400 py-0.5 px-2 rounded-full text-xs font-bold">16</span>
        </Link>
        <Link href="/search" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-[#ffffff0a] hover:text-white transition-colors group">
          <Target className="w-5 h-5 group-hover:text-blue-400 transition-colors" />
          <span className="font-medium text-sm">Lead Search</span>
        </Link>
        <Link href="/pipeline" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-[#ffffff0a] hover:text-white transition-colors group">
          <Activity className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
          <span className="font-medium text-sm">Pipeline Health</span>
        </Link>
      </nav>

      <div className="p-4 mt-auto border-t border-[#ffffff10]">
        <Link href="#" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-[#ffffff0a] hover:text-white transition-colors group">
          <Settings className="w-5 h-5 group-hover:text-gray-300" />
          <span className="font-medium text-sm">Settings</span>
        </Link>
        <div className="mt-4 flex items-center space-x-3 px-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-400 to-blue-500 shadow-md"></div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white">Sarah Chen</span>
            <span className="text-xs text-gray-500">Account Executive</span>
          </div>
        </div>
      </div>
    </div>
  );
}
