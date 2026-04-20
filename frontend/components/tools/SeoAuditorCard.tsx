import { type FormEvent } from "react";

export type SeoAuditResult = {
  url: string;
  title: string;
  description: string;
  title_length_ok: boolean;
  description_length_ok: boolean;
  h1_count: number;
  h2_count: number;
  h3_count: number;
  h4_count: number;
  h5_count: number;
  h6_count: number;
  image_count: number;
  missing_alt_count: number;
  next_gen_image_count: number;
  script_count: number;
  style_count: number;
  internal_link_count: number;
  external_link_count: number;
  canonical: boolean;
  og_meta: boolean;
  twitter_cards: boolean;
  schema_markup: boolean;
  viewport: boolean;
  language: string;
  is_https: boolean;
  hsts: boolean;
  word_count: number;
  reading_time: number;
  response_time: number;
  broken_links: { url: string; status: number }[];
  top_keywords: string[];
  robots_txt: boolean;
  sitemap: boolean;
  indexing_allowed: boolean;
  local_seo_ready: boolean;
  authority_score: number;
  social_links_count: number;
  recommendations: string[];
  status: string;
  score: number;
  error?: string;
};

export type SeoCompareResult = {
  audit1: SeoAuditResult;
  audit2: SeoAuditResult;
  delta_score: number;
  content_gap: string[];
};

type SeoAuditorCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
  result: SeoAuditResult | null;
  compareResult: SeoCompareResult | null;
  isCompare: boolean;
  onToggleCompare: (val: boolean) => void;
};

export default function SeoAuditorCard({ 
  onSubmit, 
  disabled, 
  isWorking, 
  result, 
  compareResult,
  isCompare,
  onToggleCompare
}: SeoAuditorCardProps) {

  const AuditView = ({ data, title }: { data: SeoAuditResult, title?: string }) => {
    if (data.error) {
      return (
        <div className="glass p-6 rounded-[2rem] border-red-500/20 bg-red-500/5 space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
               {title && <p className="text-[10px] font-black uppercase tracking-widest text-red-500 mb-1">{title}</p>}
               <h3 className="text-sm font-black text-white">Analysis Failed</h3>
            </div>
            <span className="text-2xl">⚠️</span>
          </div>
          <p className="text-[10px] text-zinc-400 font-mono leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5">
            {data.error}
          </p>
          <p className="text-[9px] text-zinc-500 font-medium italic">
            Tip: Ensure the URL is public and not blocking scrapers.
          </p>
        </div>
      );
    }

    const totalLinks = (data.internal_link_count || 0) + (data.external_link_count || 0);
    const internalPercent = totalLinks > 0 ? (data.internal_link_count / totalLinks) * 100 : 0;

    return (
      <div className="glass p-6 rounded-[2rem] border-white/5 bg-zinc-900/40 space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            {title && <p className="text-[10px] font-black uppercase tracking-widest text-neon-blue mb-1">{title}</p>}
            <h3 className="text-sm font-black text-white truncate max-w-[200px]">{data.url}</h3>
            <div className="flex flex-wrap gap-2">
              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${data.is_https ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                {data.is_https ? 'SECURE_SSL' : 'INSECURE'}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${data.viewport ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                {data.viewport ? 'MOBILE_READY' : 'DESKTOP_ONLY'}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${data.title_length_ok ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                TITLE_{data.title_length_ok ? 'OPTIMAL' : 'LENGTH_ERR'}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${data.description_length_ok ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                META_{data.description_length_ok ? 'OPTIMAL' : 'LENGTH_ERR'}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${data.local_seo_ready ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10' : 'bg-zinc-500/10 text-zinc-500 border border-white/5'}`}>
                {data.local_seo_ready ? 'LOCAL_OPTIMIZED' : 'LOCAL_SIGNAL_LOW'}
              </span>
            </div>
          </div>
          <div className="text-right">
             <div className="text-3xl font-black text-white tracking-tighter">{data.score}</div>
             <p className="text-[8px] text-zinc-500 font-black uppercase tracking-widest">Quality Score</p>
          </div>
        </div>

        {/* Core Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
           <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
              <p className="text-[8px] text-zinc-500 uppercase font-black mb-1">Status</p>
              <p className={`text-[10px] font-black leading-tight ${data.score > 85 ? 'text-green-500' : data.score > 60 ? 'text-amber-500' : 'text-red-500'}`}>
                {data.status.toUpperCase()}
              </p>
           </div>
           <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
              <p className="text-[8px] text-zinc-500 uppercase font-black mb-1">Word Count</p>
              <p className="text-xs font-bold text-white tracking-tight">{(data.word_count || 0).toLocaleString()}</p>
              <p className="text-[8px] text-zinc-600 font-medium">~{data.reading_time || 1}m read</p>
           </div>
           <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
              <p className="text-[8px] text-zinc-500 uppercase font-black mb-1">Opt. Media</p>
              <p className="text-xs font-bold text-white">{data.next_gen_image_count || 0} Next-Gen / {(data.image_count || 0) - (data.next_gen_image_count || 0)} Legacy</p>
           </div>
           <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
              <p className="text-[8px] text-zinc-500 uppercase font-black mb-1">Language</p>
              <p className="text-xs font-bold text-white uppercase">{data.language}</p>
           </div>
        </div>

        {/* Structure & Keywords */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {/* Header Hierarchy */}
           <div className="bg-zinc-950/40 p-4 rounded-2xl border border-white/5 space-y-3">
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Heading Hierarchy</p>
              <div className="flex items-end gap-1 h-12">
                 {[data.h1_count, data.h2_count, data.h3_count, data.h4_count, data.h5_count, data.h6_count].map((count, i) => {
                    const height = Math.min(((count || 0) / 10) * 100, 100);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className={`w-full ${i === 0 ? 'bg-neon-accent' : 'bg-neon-blue/20'} rounded-t-[1px] transition-all`} style={{ height: `${height}%` }} />
                        <span className="text-[7px] font-bold text-zinc-600">H{i+1}</span>
                      </div>
                    )
                 })}
              </div>
              <div className="flex justify-between items-center text-[8px] font-bold text-white/40 font-mono">
                 <span>H1:{data.h1_count}</span>
                 <span>H2:{data.h2_count}</span>
                 <span>H3:{data.h3_count}</span>
                 <span>H4+:{ (data.h4_count || 0) + (data.h5_count || 0) + (data.h6_count || 0) }</span>
              </div>
           </div>

           {/* Keyword Strategy */}
           <div className="bg-zinc-950/40 p-4 rounded-2xl border border-white/5 space-y-3">
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Keyword Cloud (Primary Intent)</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                 {(data.top_keywords || []).slice(0, 8).map((keyword, i) => (
                    <span 
                      key={i} 
                      className={`px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[8px] font-bold text-zinc-400 hover:text-white hover:border-white/10 transition-all cursor-default`}
                    >
                       #{keyword.toUpperCase()}
                    </span>
                 ))}
              </div>
              <p className="text-[8px] text-zinc-600 font-medium italic mt-2">
                Alignment Tip: Ensure these terms appear in your metadata.
              </p>
           </div>
        </div>

        {/* Technical Signals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {/* Crawling & Indexing */}
           <div className="bg-zinc-950/40 p-4 rounded-2xl border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                 <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Crawling & Indexing</p>
                 <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${data.indexing_allowed ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>
                    {data.indexing_allowed ? 'INDEXING_ACTIVE' : 'INDEXING_BLOCKED'}
                 </span>
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between items-center p-2 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[9px] font-bold text-zinc-400">Robots.txt</span>
                    <span className={`text-[9px] font-black ${data.robots_txt ? 'text-neon-cyan' : 'text-zinc-600'}`}>{data.robots_txt ? 'FOUND' : 'MISSING'}</span>
                 </div>
                 <div className="flex justify-between items-center p-2 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[9px] font-bold text-zinc-400">XML Sitemap</span>
                    <span className={`text-[9px] font-black ${data.sitemap ? 'text-neon-cyan' : 'text-zinc-600'}`}>{data.sitemap ? 'DETECTED' : 'NOT_SPECIFIED'}</span>
                 </div>
              </div>
              {(data.broken_links || []).length > 0 && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                   <p className="text-[8px] font-black text-red-500 uppercase mb-2">Architectural Issues ({data.broken_links.length})</p>
                   <div className="space-y-1">
                      {(data.broken_links || []).map((link, i) => (
                        <div key={i} className="flex justify-between items-center text-[8px] text-zinc-400 font-mono italic">
                           <span className="truncate max-w-[120px]">{link.url}</span>
                           <span className="font-bold text-red-500 px-1">[{link.status}]</span>
                        </div>
                      ))}
                   </div>
                </div>
              )}
           </div>

           {/* Authority & Trust Signals */}
           <div className="bg-zinc-950/40 p-4 rounded-2xl border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                 <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Brand Authority</p>
                 <span className="text-[10px] font-black text-white">{data.authority_score} / 100</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-gradient-to-r from-neon-blue to-neon-cyan" 
                   style={{ width: `${data.authority_score}%` }} 
                 />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                 <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex flex-col items-center">
                    <span className="text-[8px] font-black text-zinc-600 uppercase">Social Presence</span>
                    <span className="text-[9px] font-black text-white">{data.social_links_count} SIGNAL(S)</span>
                 </div>
                 <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex flex-col items-center">
                    <span className="text-[8px] font-black text-zinc-600 uppercase">Indexing Guard</span>
                    <span className={`text-[9px] font-black ${data.indexing_allowed ? 'text-green-500' : 'text-red-500 pulse'}`}>{data.indexing_allowed ? 'SAFE' : 'BLOCKED'}</span>
                 </div>
              </div>
              <p className="text-[8px] text-zinc-600 font-medium leading-relaxed italic border-t border-white/5 pt-2">
                Tip: Higher social connectivity and valid indexable metadata boost domain authority.
              </p>
           </div>
        </div>

        {/* Recommendations */}
        <div className="space-y-3">
           <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Optimization Strategy</p>
           {(data.recommendations || []).length === 0 ? (
             <div className="p-4 rounded-2xl bg-green-500/5 border border-green-500/10 flex items-center gap-3">
                <span className="text-xl">✨</span>
                <p className="text-[10px] text-green-500 font-black tracking-widest flex-1">PERFECT_STRUCTURE_DETECTED</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
               {(data.recommendations || []).map((rec, i) => (
                 <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2">
                   <span className="text-red-500 mt-0.5">•</span>
                   <p className="text-[9px] text-zinc-400 font-bold leading-normal">{rec}</p>
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 mb-2 p-1 glass rounded-xl w-fit">
         <button 
           onClick={() => onToggleCompare(false)}
           className={`px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest transition-all ${!isCompare ? 'bg-neon-accent text-zinc-900 shadow-neon' : 'text-zinc-500 hover:text-white'}`}
         >
           AUDIT
         </button>
         <button 
           onClick={() => onToggleCompare(true)}
           className={`px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest transition-all ${isCompare ? 'bg-neon-accent text-zinc-900 shadow-neon' : 'text-zinc-500 hover:text-white'}`}
         >
           COMPARE
         </button>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">
              {isCompare ? 'Primary Domain' : 'Domain URL'}
            </label>
            <input
              name="url1"
              type="text"
              required
              placeholder="e.g. apple.com"
              className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 text-sm text-white focus:border-neon-accent outline-none transition-all placeholder:text-zinc-700 font-mono"
            />
          </div>
          
          {isCompare && (
            <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1 font-mono">Competitor Domain</label>
              <input
                name="url2"
                type="text"
                required
                placeholder="e.g. samsung.com"
                className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 text-sm text-white focus:border-neon-accent outline-none transition-all placeholder:text-zinc-700 font-mono"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={disabled}
          className="w-full py-3 rounded-xl bg-neon-accent text-zinc-900 text-sm font-black uppercase tracking-widest shadow-neon hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale"
        >
          {isWorking ? (isCompare ? "RUNNING_COMPARISON..." : "ANALYZING...") : (isCompare ? "COMPARE_DOMAINS" : "RUN_SEO_AUDIT")}
        </button>
      </form>

      {/* Results Rendering */}
      {isCompare ? (
        compareResult && (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between glass p-4 rounded-xl border-white/5">
               <span className="text-[10px] font-black text-zinc-500 uppercase">Delta Performance</span>
               <span className={`text-xl font-black ${compareResult.delta_score >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                 {compareResult.delta_score > 0 ? '+' : ''}{compareResult.delta_score}
               </span>
            </div>

            {/* Content Gap Analysis */}
            {(compareResult.content_gap || []).length > 0 && (
              <div className="glass p-5 rounded-[2rem] border border-indigo-500/20 bg-indigo-500/5 space-y-3">
                 <div className="flex justify-between items-center">
                    <p className="text-[10px] text-indigo-400 uppercase font-black tracking-widest">Content Gap Analysis</p>
                    <span className="text-[8px] font-bold text-indigo-500/60 uppercase">Domain_B vs Domain_A</span>
                 </div>
                 <div className="flex flex-wrap gap-2">
                    {compareResult.content_gap.map((keyword, i) => (
                       <span key={i} className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black text-indigo-300">
                          {keyword.toUpperCase()}
                       </span>
                    ))}
                 </div>
                 <p className="text-[9px] text-indigo-400/60 font-medium italic">
                   Target these keywords in your next content update to close the gap with your competitor.
                 </p>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <AuditView data={compareResult.audit1} title="DOMAIN_A" />
               <AuditView data={compareResult.audit2} title="DOMAIN_B" />
            </div>
          </div>
        )
      ) : (
        result && <div className="animate-in fade-in zoom-in-95 duration-500"><AuditView data={result} /></div>
      )}
    </div>
  );
}
