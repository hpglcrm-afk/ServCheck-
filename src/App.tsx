import React, { useState, useEffect } from 'react';
import { Search, MapPin, Clock, Package, CheckCircle2, XCircle, AlertCircle, Loader2, ArrowRight, History, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { parseQuery, resolveAvailability, type ServiceRequest, type ServiceResolution } from './services/gemini';
import MazePuzzle from './components/MazePuzzle';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [resolution, setResolution] = useState<ServiceResolution | null>(null);
  const [history, setHistory] = useState<{ query: string; resolution: ServiceResolution }[]>([]);
  const [isPuzzleOpen, setIsPuzzleOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSearch = async (e?: React.FormEvent, searchOverride?: string) => {
    e?.preventDefault();
    const currentQuery = searchOverride || query;
    if (!currentQuery.trim() || isProcessing) return;

    setIsProcessing(true);
    setResolution(null);
    setRequest(null);
    setIsExpanded(false);

    try {
      const parsed = await parseQuery(currentQuery);
      setRequest(parsed);
      
      const result = await resolveAvailability(parsed);
      setResolution(result);
      
      setHistory(prev => {
        // Filter out existing entry for the same query to move it to the top
        const filtered = prev.filter(h => h.query !== currentQuery);
        return [{ query: currentQuery, resolution: result }, ...filtered].slice(0, 5);
      });
    } catch (error) {
      console.error("Resolution error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const quickQueries = [
    "Can 10 Downing St receive same-day delivery?",
    "Is Uber available in Tokyo at 3 AM?",
    "Can I get a plumber in Brooklyn right now?",
    "Is 1-hour grocery delivery available in Austin?",
    "Are there 24-hour pharmacies in Berlin?",
    "Can I get a taxi in Paris at midnight?",
    "Is 2-hour delivery available in New York?"
  ];

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl text-center mb-12"
      >
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm mb-6">
          <Package className="w-8 h-8 text-emerald-600" />
        </div>
        <h1 className="text-4xl font-light tracking-tight text-gray-900 mb-3">
          ServCheck <span className="text-gray-400">Resolver</span>
        </h1>
        <p className="text-gray-500 max-w-lg mx-auto">
          Verify service availability across any location, service type, and time using intelligent logistics analysis.
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl mb-8"
      >
        <form onSubmit={handleSearch} className="relative group">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about a service (e.g., 'Same-day delivery in Seattle')..."
            className="w-full h-16 pl-14 pr-32 bg-white border-none rounded-2xl shadow-lg focus:ring-2 focus:ring-emerald-500/20 transition-all text-lg placeholder:text-gray-400"
          />
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
          <button
            type="submit"
            disabled={isProcessing || !query.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 h-10 px-6 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Resolve'}
          </button>
        </form>

        <div className="mt-8 w-full max-w-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gray-200" />
            <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 whitespace-nowrap">Example Resolutions</p>
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {quickQueries.map((q) => (
              <button
                key={q}
                onClick={() => { setQuery(q); handleSearch(undefined, q); }}
                className="text-left text-xs p-3 bg-white/40 hover:bg-white border border-gray-200/80 hover:border-emerald-500/30 rounded-xl text-gray-500 hover:text-emerald-600 transition-all duration-300 hover:shadow-sm active:scale-[0.98] flex items-center gap-3 group"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-emerald-400 transition-colors shrink-0" />
                <span className="truncate">{q}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Results Area */}
      <div className="w-full max-w-2xl space-y-6">
        <AnimatePresence mode="wait">
          {isProcessing && !resolution && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass-card p-8 text-center"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
                  <Package className="absolute inset-0 m-auto w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Analyzing Logistics</h3>
                  <p className="text-sm text-gray-500">Checking service providers, local hours, and regional constraints...</p>
                </div>
              </div>
            </motion.div>
          )}

          {resolution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Main Status Card */}
              <div className={cn(
                "glass-card p-8 overflow-hidden relative",
                resolution.available ? "border-emerald-100" : "border-rose-100"
              )}>
                <div className={cn(
                  "absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 rounded-full opacity-5",
                  resolution.available ? "bg-emerald-500" : "bg-rose-500"
                )} />
                
                <div className="flex items-start gap-6">
                  <div className={cn(
                    "p-4 rounded-2xl shrink-0",
                    resolution.available ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                  )}>
                    {resolution.available ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h2 className="text-2xl font-semibold text-gray-900">
                        {resolution.available ? "Service Available" : "Service Unavailable"}
                      </h2>
                      <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">
                        Confidence: {Math.round(resolution.confidence * 100)}%
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" />
                        {request?.location}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        {request?.time}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Package className="w-4 h-4" />
                        {request?.serviceType}
                      </div>
                    </div>

                    <div className="markdown-body prose prose-sm max-w-none mb-6">
                      <Markdown>{resolution.explanation}</Markdown>
                    </div>

                    <button
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 hover:text-emerald-700 transition-colors group/btn"
                    >
                      {isExpanded ? "Hide Details" : "View Alternatives & Constraints"}
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </motion.div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 pb-4">
                      <div className="glass-card p-6">
                        <div className="flex items-center gap-2 mb-4 text-gray-900 font-medium">
                          <History className="w-4 h-4 text-emerald-600" />
                          Alternatives
                        </div>
                        <ul className="space-y-3">
                          {resolution.alternatives.map((alt, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                              <ArrowRight className="w-4 h-4 mt-0.5 text-gray-300 shrink-0" />
                              {alt}
                            </li>
                          ))}
                          {resolution.alternatives.length === 0 && (
                            <li className="text-sm text-gray-400 italic">No alternatives found.</li>
                          )}
                        </ul>
                      </div>

                      <div className="glass-card p-6">
                        <div className="flex items-center gap-2 mb-4 text-gray-900 font-medium">
                          <AlertCircle className="w-4 h-4 text-amber-500" />
                          Constraints
                        </div>
                        <ul className="space-y-3">
                          {resolution.constraints.map((con, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                              {con}
                            </li>
                          ))}
                          {resolution.constraints.length === 0 && (
                            <li className="text-sm text-gray-400 italic">No specific constraints identified.</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History / Recent */}
        {!resolution && !isProcessing && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pt-8"
          >
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
              <History className="w-3 h-3" />
              Recent Resolutions
            </h4>
            <div className="space-y-3">
              {history.map((item, i) => (
                <button
                  key={i}
                  onClick={() => { setQuery(item.query); handleSearch(undefined, item.query); }}
                  className="w-full text-left p-4 bg-white hover:bg-white border border-gray-200/80 hover:border-emerald-500/20 rounded-xl transition-all duration-300 flex items-center justify-between group hover:shadow-sm active:scale-[0.99]"
                >
                  <span className="text-sm text-gray-500 group-hover:text-gray-900 transition-colors truncate mr-4">{item.query}</span>
                  <div className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                    item.resolution.available ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                  )}>
                    {item.resolution.available ? "Available" : "Unavailable"}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-12 text-center text-xs text-gray-400 space-y-2">
        <p>© 2026 ServCheck Logistics API • Powered by Gemini 3 Flash</p>
        <button 
          onClick={() => setIsPuzzleOpen(true)}
          className="font-medium text-gray-500 hover:text-emerald-600 transition-colors cursor-pointer"
        >
          developed by BhMn
        </button>
      </footer>

      <MazePuzzle isOpen={isPuzzleOpen} onClose={() => setIsPuzzleOpen(false)} />
    </div>
  );
}
