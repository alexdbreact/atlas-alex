'use client';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('./MapClient'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white font-cairo">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-lg">جاري تحميل الخريطة...</p>
      </div>
    </div>
  ),
});

export default Map;
