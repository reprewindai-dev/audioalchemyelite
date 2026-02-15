'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-elite-dark flex items-center justify-center p-6">
      <div className="bg-elite-surface border border-elite-border rounded-lg p-8 max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          <h2 className="text-xl font-light text-white">Application Error</h2>
        </div>
        <p className="text-elite-border text-sm mb-4">
          {error.message || 'An unexpected error occurred.'}
        </p>
        <button
          onClick={reset}
          className="w-full py-2 px-4 bg-elite-elevated border border-elite-border rounded-lg hover:border-elite-gold transition-colors duration-300 text-sm font-light"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
