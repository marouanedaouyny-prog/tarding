'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const session_id = searchParams.get('session_id');
  const poster_id = searchParams.get('poster_id'); // This contains the URL to the image for our basic implementation

  const handleDownload = () => {
    if (!poster_id) return;
    const link = document.createElement('a');
    link.href = poster_id;
    link.download = `cityposter-highres.png`; // In a real app we'd fetch the real HD link from the backend using session_id
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#12121a] to-[#0a0a0f] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-6">
        <div className="w-20 h-20 mx-auto bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30">
          <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <div>
          <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
          <p className="text-gray-400">Thank you for your purchase. Your high-resolution poster is ready.</p>
        </div>

        {poster_id ? (
          <div className="space-y-4 pt-4 border-t border-white/10">
            <button
              onClick={handleDownload}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-green-500/25 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download High-Res Print
            </button>
            <p className="text-xs text-gray-500">File format: 300 DPI PNG (Print-Ready)</p>
          </div>
        ) : (
          <p className="text-red-400">Error: Could not locate your poster. Please contact support.</p>
        )}

        <div className="pt-6">
          <Link href="/" className="text-violet-400 hover:text-violet-300 underline text-sm">
            ← Return to Generator
          </Link>
        </div>
      </div>
      
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center">Loading your purchase details...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
