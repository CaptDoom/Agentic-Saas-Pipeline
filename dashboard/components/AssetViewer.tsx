"use client";

import { useState } from "react";
import { PenTool, Rocket, Presentation, Mail, Play, Send } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function AssetViewer({}: { assets?: any, taskId?: string }) {
  const [activeTab, setActiveTab] = useState("script");

  const tabs = [
    { id: "script", label: "Demo Script", icon: <PenTool className="w-4 h-4" /> },
    { id: "battle", label: "Battle Card", icon: <Presentation className="w-4 h-4" /> },
    { id: "sandbox", label: "Live Demo", icon: <Rocket className="w-4 h-4" /> },
    { id: "outreach", label: "Outreach Seq", icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <div className="flex flex-col h-full bg-[#111113] relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="flex border-b border-[#ffffff10] bg-[#0a0a0c]/80 backdrop-blur-md px-6 pt-4 space-x-6 z-10">
          {tabs.map(tab => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors border-b-2 ${activeTab === tab.id ? 'border-teal-400 text-teal-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
            >
                {tab.icon}
                {tab.label}
            </button>
          ))}
        </div>

        <div className="p-8 flex-1 overflow-y-auto z-10">
            {activeTab === 'script' && (
                <div className="space-y-6 max-w-4xl">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-6 shadow-xl space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">1</span>
                            <h3 className="text-white font-semibold">The Hook</h3>
                        </div>
                        <div className="pl-11 pr-4">
                            <p className="text-gray-300 italic">&quot;I noticed your Saturday morning HIIT class has been consistently waitlisted — I wanted to show you how that translates to revenue you&apos;re leaving on the table.&quot;</p>
                        </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-xl p-6 shadow-xl space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">2</span>
                            <h3 className="text-white font-semibold">Demo Flow</h3>
                        </div>
                        <div className="pl-11 pr-4 space-y-4">
                            <div className="border-l-2 border-white/10 pl-4 py-1">
                                <h4 className="text-sm text-gray-400 mb-1">Feature: Auto-Waitlist Promotion</h4>
                                <p className="text-white text-sm">&quot;Right now when someone no-shows, you have 3 empty bikes. MindBody drops the ball here...&quot;</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'battle' && (
                <div className="flex items-center justify-center h-full">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center max-w-lg">
                        <Presentation className="w-16 h-16 text-teal-500/50 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">Battle Card Ready</h3>
                        <p className="text-gray-400 mb-6">Generated 5-slide comparison against Mindbody incorporating their negative reviews.</p>
                        <button className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-lg transition-colors border border-white/10">View Slides</button>
                    </div>
                </div>
            )}
            
            {activeTab === 'sandbox' && (
                <div className="relative h-full w-full rounded-2xl overflow-hidden border border-white/10 group bg-black">
                     <div className="absolute inset-0 flex items-center justify-center bg-teal-900/10">
                        <Play className="w-20 h-20 text-teal-500/30 group-hover:text-teal-400 transition-colors cursor-pointer group-hover:scale-110" />
                     </div>
                     <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black to-transparent">
                         <h4 className="text-white font-bold">Playwright Seeded Environment</h4>
                         <p className="text-sm text-gray-400">Pre-populated with CorePower Yoga schedules</p>
                     </div>
                </div>
            )}

            {activeTab === 'outreach' && (
                <div className="max-w-3xl space-y-6">
                    <div className="bg-[#1e1e24] border border-white/10 rounded-lg overflow-hidden shadow-2xl">
                        <div className="bg-[#2d2d34] px-4 py-3 border-b border-white/5 flex items-center">
                           <span className="text-xs text-gray-400 font-medium">To:</span> 
                           <span className="text-sm text-gray-200 ml-2 bg-white/5 px-2 py-0.5 rounded">sarah@corepoweryoga.com</span>
                           <div className="flex px-4 items-center">
                           <span className="text-gray-400 text-xs font-medium ml-2">Subject:</span>
                           <span className="text-sm text-gray-200 ml-2">Lost revenue from waitlisted Saturday HIIT</span>
                           </div>
                        </div>
                        <div className="p-6 text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                            Sarah,{"\n\n"}
                            I noticed your Saturday morning HIIT class has been consistently waitlisted. From looking at some recent reviews mentioning app crashes on booking, I suspect you have no-shows that aren&apos;t being filled automatically.{"\n\n"}
                            This is something we solve cleanly compared to Mindbody. I recorded a quick 2-minute sandbox demo using your actual schedule to show how this works.{"\n\n"}
                            Best,{"\n"}
                            Account Executive
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Action Bar */}
        <div className="absolute bottom-0 w-full bg-black/60 backdrop-blur-xl border-t border-white/10 p-6 flex justify-end gap-4 z-20">
            <button className="px-6 py-2.5 rounded-lg border border-white/10 text-white font-medium hover:bg-white/5 transition-colors">
                Generate Loom Script
            </button>
            <button className="flex items-center gap-2 px-8 py-2.5 rounded-lg bg-gradient-to-r from-teal-500 to-blue-600 text-white font-bold hover:shadow-[0_0_20px_rgba(45,212,191,0.3)] transition-all transform hover:-translate-y-0.5">
                <Send className="w-4 h-4" /> Execute Sequences
            </button>
        </div>
    </div>
  );
}
