"use client";

import { signIn } from "next-auth/react";
import { Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
    const [email, setEmail] = useState("ae@fitnessagent.com");
    const [password, setPassword] = useState("secure123");

    return (
        <div className="min-h-screen bg-[#040405] flex items-center justify-center p-4">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-teal-500 to-blue-500"></div>
            
            <div className="max-w-md w-full bg-[#111113] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-teal-500/20 rounded-full blur-[80px]"></div>
                
                <div className="text-center mb-10 relative z-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-teal-500/10 mb-4 border border-teal-500/20">
                        <ShieldCheck className="w-8 h-8 text-teal-400" />
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Enterprise Gateway</h1>
                    <p className="text-gray-400 text-sm mt-2">Log in to orchestration dashboard</p>
                </div>

                <div className="space-y-4 relative z-10">
                    <div>
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
                        <input 
                            type="text" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white mt-1 focus:outline-none focus:border-teal-500 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Secure Password</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white mt-1 focus:outline-none focus:border-teal-500 transition-colors"
                        />
                    </div>
                    
                    <button 
                        onClick={() => signIn("credentials", { username: email, password, callbackUrl: '/ae/tasks' })}
                        className="w-full bg-teal-500 hover:bg-teal-400 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 mt-4"
                    >
                        <Lock className="w-4 h-4" /> Authenticate Session
                    </button>
                </div>
            </div>
        </div>
    )
}
