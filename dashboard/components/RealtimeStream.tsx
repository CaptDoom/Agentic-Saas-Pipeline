"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity } from "lucide-react";

export function RealtimeStream() {
    const router = useRouter();
    const [status, setStatus] = useState("Connecting...");
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        // Connect to the centralized FastAPI WebSocket hub
        const ws = new WebSocket("ws://localhost:8000/ws/pipeline");

        ws.onopen = () => {
            setConnected(true);
            setStatus("Pipeline Online (Live)");
        };

        ws.onmessage = (event) => {
            console.log("WebSocket Broadcast Received:", event.data);
            try {
                const payload = JSON.parse(event.data);
                if (payload.event === "LEAD_QUALIFIED") {
                    // Force the Next.js Server Component (TaskQueuePage) to re-fetch the PostgreSQL DB immediately!
                    router.refresh();
                }
            } catch(e) {
                console.error("Failed to parse websocket event: ", e);
            }
        };

        ws.onclose = () => {
            setConnected(false);
            setStatus("Pipeline Offline");
        };

        return () => ws.close();
    }, [router]);

    return (
        <div className="absolute top-8 right-10 flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm shadow-xl">
            <span className={`relative flex h-3 w-3`}>
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${connected ? 'bg-teal-400' : 'bg-red-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${connected ? 'bg-teal-500' : 'bg-red-500'}`}></span>
            </span>
            <span className="text-xs font-semibold text-gray-300 tracking-wider uppercase">{status}</span>
            <Activity className={`w-3.5 h-3.5 ${connected ? 'text-teal-500' : 'text-gray-500'}`} />
        </div>
    );
}
