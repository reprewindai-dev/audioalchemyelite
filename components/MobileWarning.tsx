'use client';

import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';

export default function MobileWarning() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
  }, []);

  if (!isMobile) return null;

  return (
    <div className="bg-elite-elevated border border-elite-border rounded-lg p-4 mb-6 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-elite-gold flex-shrink-0 mt-0.5" />
      <div className="text-sm text-gray-300">
        <p className="font-medium mb-1">Mobile Device Detected</p>
        <p className="text-elite-border">
          Processing optimized for battery life. For maximum quality, use desktop.
        </p>
      </div>
    </div>
  );
}
