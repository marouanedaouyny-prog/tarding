'use client';

import { useState, useEffect, useRef } from 'react';

const themes = [
  { id: 'sunset',         label: 'Sunset',      colors: 'from-orange-500 to-purple-600' },
  { id: 'ocean',          label: 'Ocean',       colors: 'from-blue-500 to-cyan-400' },
  { id: 'forest',         label: 'Forest',      colors: 'from-emerald-600 to-teal-500' },
  { id: 'noir',           label: 'Noir',        colors: 'from-gray-800 to-black' },
  { id: 'neon_cyberpunk', label: 'Cyberpunk',   colors: 'from-fuchsia-600 to-cyan-500' },
  { id: 'midnight_blue',  label: 'Midnight',    colors: 'from-indigo-900 to-blue-800' },
  { id: 'terracotta',     label: 'Terracotta',  colors: 'from-orange-700 to-red-600' },
  { id: 'warm_beige',     label: 'Vintage',     colors: 'from-amber-200 to-yellow-600' },
];

const sizes = [
  { id: 'square',    label: 'Square' },
  { id: 'portrait',  label: 'Portrait' },
  { id: 'landscape', label: 'Landscape' },
  { id: 'a4',        label: 'A4' },
];

const coverage = [
  { id: 'neighborhood',   label: '5km' },
  { id: 'city_center',    label: '10km' },
  { id: 'full_metro',     label: '18km' },
  { id: 'greater_region', label: '25km' },
];

const fonts = [
  { id: 'serif', label: 'Classic Serif' },
  { id: 'sans',  label: 'Modern Sans' },
  { id: 'mono',  label: 'Technical Mono' },
];

type Suggestion = { city: string; country: string; display: string };

export default function Home() {
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [theme, setTheme] = useState('sunset');
  const [size, setSize] = useState('portrait');
  const [radius, setRadius] = useState('city_center');
  const [customTitle, setCustomTitle] = useState('');
  const [fontFamily, setFontFamily] = useState('serif');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerated, setIsGenerated] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // City autocomplete
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (city.length < 2) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/poster/geocode?q=${encodeURIComponent(city)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
          setShowSuggestions(true);
        }
      } catch { /* ignore */ }
    }, 400);
  }, [city]);

  const handleGenerate = async () => {
    if (!city.trim()) { setError('Please enter a city name'); return; }
    setError(null);
    setIsGenerating(true);
    setIsGenerated(false);
    setPreviewUrl(null);
    setGenerationProgress('Starting generation…');
    setShowSuggestions(false);

    try {
      const response = await fetch('/api/v1/poster/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          city, 
          country: country || undefined, 
          theme, 
          size, 
          radius,
          display_city: customTitle || undefined,
          font_family: fontFamily
        }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to start generation');
      }
      const data = await response.json();
      const jobId = data.job_id;

      let status = 'processing';
      let resultUrl: string | null = null;
      while (status === 'processing') {
        await new Promise(r => setTimeout(r, 2000));
        const sr = await fetch(`/api/v1/poster/status/${jobId}`);
        const sd = await sr.json();
        status = sd.status;
        resultUrl = sd.result_url ?? null;
        setGenerationProgress(sd.progress || 'Processing…');
        if (status === 'failed' || status === 'error') throw new Error(sd.error || 'Generation failed');
      }
      if (resultUrl) {
        setPreviewUrl(resultUrl);
        setIsGenerated(true);
      }
    } catch (err: unknown) {
      setError((err as Error).message || 'An error occurred. Please try again.');
    } finally {
      setIsGenerating(false);
      setGenerationProgress('');
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `cityposter-${city || 'poster'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePaidDownload = async () => {
    setIsProcessingPayment(true);
    setError(null);
    try {
      const response = await fetch('/api/v1/payments/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          poster_id: previewUrl,
          city: city || 'Poster',
          theme: theme || 'sunset'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate checkout');
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (err: any) {
      setError(err.message || 'Payment failed.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleSuggestionClick = (s: Suggestion) => {
    setCity(s.city);
    setCountry(s.country);
    setShowSuggestions(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white selection:bg-white/20 relative overflow-hidden font-sans flex flex-col items-center">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]" />
      
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-6 h-20 flex items-center justify-between mt-4">
        <div className="flex items-center gap-3 tracking-tighter font-bold text-xl text-white">
          <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            C
          </div>
          CityPoster
        </div>
        <button className="px-6 py-2 rounded-full bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all backdrop-blur-md">
          Dashboard
        </button>
      </header>

      {/* Main Container - Elegant flex-col instead of awkward side-by-side grid */}
      <main className="w-full max-w-4xl mx-auto px-6 pt-12 pb-32 flex flex-col items-center gap-16 relative z-10">
        
        {/* Soft Hero Title */}
        <div className="text-center space-y-4 max-w-2xl">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tighter loading-tight text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            Immortalize your favorite places.
          </h1>
          <p className="text-lg text-white/50 font-medium">
            Turn any city on Earth into a breathtaking, ready-to-print masterpiece in seconds.
          </p>
        </div>

        {error && (
          <div className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-medium text-center">
            {error}
          </div>
        )}

        {/* Controls Panel - Floating Glass Card, removing grids entirely */}
        <div className="w-full bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.5)] rounded-[2.5rem] p-8 sm:p-10 flex flex-col gap-10">
          
          {/* Inputs Row */}
          <div className="flex flex-col sm:flex-row gap-6">
             <div className="relative flex-1">
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Location</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => { setCity(e.target.value); setShowSuggestions(true); }}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Enter a city..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-lg text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all shadow-inner"
                />
                {showSuggestions && suggestions.length > 0 && (
                  <ul className="absolute z-20 left-0 right-0 mt-2 bg-[#18181b] border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl max-h-48 overflow-y-auto">
                    {suggestions.map((s, i) => (
                      <li key={i} onMouseDown={() => handleSuggestionClick(s)} className="px-5 py-3 text-sm text-white/80 hover:bg-white/10 hover:text-white cursor-pointer transition-colors truncate">
                        {s.display}
                      </li>
                    ))}
                  </ul>
                )}
             </div>
             <div className="w-full sm:w-1/3">
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Optional"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-lg text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all shadow-inner"
                />
             </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-6">
             <div className="relative flex-1">
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Custom Title</label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Leave empty for city name..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-lg text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all shadow-inner"
                />
             </div>
             <div className="w-full sm:w-1/3">
                <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Font</label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-lg text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all shadow-inner appearance-none cursor-pointer"
                >
                  {fonts.map(f => <option key={f.id} value={f.id} className="bg-[#18181b]">{f.label}</option>)}
                </select>
             </div>
          </div>

          {/* Theme Carousel (No Grid) */}
          <div className="space-y-4">
             <div className="flex justify-between items-center">
               <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Aesthetic Theme</label>
               <span className="text-xs text-white/30">{theme} chosen</span>
             </div>
             
             {/* Horizontal Scroll Area */}
             <div className="flex overflow-x-auto pb-4 -mx-4 px-4 gap-4 snap-x hide-scrollbar">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`shrink-0 flex items-center gap-3 px-5 py-3 rounded-full border transition-all duration-300 snap-center ${theme === t.id ? 'bg-white/10 border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.1)]' : 'bg-transparent border-white/5 hover:bg-white/5'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.colors} shadow-inner`} />
                    <span className={`text-sm font-medium ${theme === t.id ? 'text-white' : 'text-white/60'}`}>{t.label}</span>
                  </button>
                ))}
             </div>
          </div>

          {/* Segmented Controls (No Grid) */}
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1 space-y-3">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Poster Size</label>
              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10">
                {sizes.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSize(s.id)}
                    className={`flex-1 py-2 rounded-xl text-sm transition-all font-medium ${size === s.id ? 'bg-white text-black shadow-md scale-100' : 'text-white/50 hover:text-white/80 scale-95'}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Detail Radius</label>
              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10">
                {coverage.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setRadius(c.id)}
                    className={`flex-1 py-2 rounded-xl text-sm transition-all font-medium ${radius === c.id ? 'bg-white text-black shadow-md scale-100' : 'text-white/50 hover:text-white/80 scale-95'}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !city.trim()}
            className="w-full py-5 rounded-2xl bg-white text-black text-lg font-bold shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 mt-4"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                {generationProgress || 'Designing your poster...'}
              </>
            ) : (
              'Create Masterpiece'
            )}
          </button>
        </div>

        {/* Floating Preview Area (Centered beautifully below controls) */}
        <div className={`w-full max-w-2xl transition-all duration-1000 ${isGenerating || isGenerated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20 pointer-events-none absolute'}`}>
           <div className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-8 md:p-12 flex flex-col items-center justify-center relative backdrop-blur-3xl shadow-2xl">
             
             {isGenerating ? (
                <div className="py-20 flex flex-col items-center">
                  <div className="w-24 h-24 mb-6 relative flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-2 border-dashed border-white/20 animate-[spin_10s_linear_infinite]" />
                    <div className="absolute inset-2 rounded-full border border-white/30 border-t-white animate-spin" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Analyzing Topography</h3>
                  <p className="text-white/40 text-center max-w-sm">Fetching detailed street data and mapping coordinates for {city}...</p>
                </div>
             ) : previewUrl ? (
                <div className="w-full flex justify-center animate-in fade-in zoom-in-95 duration-700">
                  <button onClick={() => setIsLightboxOpen(true)} className="group relative w-full max-w-md focus:outline-none transition-transform hover:-translate-y-1">
                    <img
                      src={previewUrl}
                      alt={`Map Art of ${city}`}
                      className="w-full h-auto rounded-md shadow-[0_30px_60px_rgba(0,0,0,0.6)] ring-1 ring-white/10"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center">
                      <span className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white font-medium flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                        Enlarge Poster
                      </span>
                    </div>
                  </button>
                </div>
             ) : null}

           </div>

           {/* Post-Generation Smooth Buttons */}
           {isGenerated && (
             <div className="mt-8 mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 animate-in slide-in-from-bottom-6 duration-700">
                <button
                  onClick={handlePaidDownload}
                  disabled={isProcessingPayment}
                  className="px-8 py-4 bg-white text-black rounded-full font-bold flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)] disabled:opacity-50"
                >
                  {isProcessingPayment ? (
                    <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  ) : (
                    'Download High-Res Print — $2.99'
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-full font-medium hover:bg-white/10 transition-all"
                >
                  Save Free Preview
                </button>
             </div>
           )}
        </div>
      </main>

      {/* Lightbox Modal */}
      {isLightboxOpen && previewUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-300" onClick={() => setIsLightboxOpen(false)}>
           <button className="absolute top-6 right-6 text-white/50 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors focus:outline-none">
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>
           <img
             src={previewUrl}
             alt="..."
             className="max-w-full max-h-[95vh] rounded-md shadow-2xl object-contain cursor-zoom-out"
             onClick={(e) => e.stopPropagation()}
           />
        </div>
      )}

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}