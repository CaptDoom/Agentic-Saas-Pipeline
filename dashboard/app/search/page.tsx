import { Search, MapPin } from "lucide-react";

export default function SDRLeadSearchPage() {
    return (
        <div className="flex flex-col h-full bg-[#0a0a0c] p-10">
            <h1 className="text-3xl font-bold text-white mb-2">Lead Search</h1>
            <p className="text-gray-400 mb-8">Role-based SDR view for querying the Pinecone vectorized dataset and PostgreSQL.</p>
            
            <div className="w-full max-w-4xl relative mb-12">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 w-6 h-6" />
                <input 
                    type="text" 
                    placeholder="Search studios by competitor software, location, or complaints (e.g. 'Mindbody users in Denver with waitlisting issues')" 
                    className="w-full bg-[#111113] border border-white/10 rounded-2xl py-6 pl-16 pr-6 text-white placeholder-gray-500 focus:outline-none focus:border-teal-500/50 shadow-2xl font-medium text-lg"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1,2,3,4].map(idx => (
                    <div key={idx} className="bg-[#111113] p-6 rounded-xl border border-white/5 opacity-50 hover:opacity-100 transition-opacity">
                        <div className="w-32 h-4 bg-white/10 rounded mb-4"></div>
                        <div className="w-full h-2 bg-white/5 rounded mb-2"></div>
                        <div className="w-2/3 h-2 bg-white/5 rounded"></div>
                        <div className="mt-4 flex gap-2">
                           <MapPin className="text-gray-500 w-4 h-4" />
                           <div className="w-24 h-4 bg-white/5 rounded"></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
