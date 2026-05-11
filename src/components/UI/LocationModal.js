'use client';
import { X, Calendar, MapPin, Maximize2, ExternalLink } from 'lucide-react';

export default function LocationModal({ location, onClose }) {
  if (!location) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-lg glass-dark rounded-3xl overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in slide-in-from-bottom-10 duration-500">
        {/* Header/Image placeholder or solid color */}
        <div 
          className="h-32 w-full relative"
          style={{ backgroundColor: location.color + '33' }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <MapPin className="w-16 h-16 opacity-20" style={{ color: location.color }} />
          </div>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-slate-900/50 text-white rounded-full hover:bg-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8">
          <div className="flex items-center gap-2 mb-2">
            <span 
              className="px-2 py-1 rounded text-[10px] font-bold tracking-widest uppercase text-white"
              style={{ backgroundColor: location.color }}
            >
              {location.type === 'point' ? 'تفاصيل الموقع ' : 'حي'}
            </span>
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-4 leading-tight">{location.name}</h2>
          
          <p className="text-slate-300 leading-relaxed mb-8">
            {location.description}
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            {location.details && Object.entries(location.details).map(([key, value]) => (
              <div key={key} className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
                  {key === 'year' ? 'تاريخ التأسيس' : key === 'architect' ? 'المعماري' : key === 'area' ? 'المساحة' : key}
                </p>
                <p className="text-slate-200 font-medium">
                  {Array.isArray(value) ? value.join('، ') : value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button className="flex-1 py-4 bg-white text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-100 transition-all active:scale-95">
              <ExternalLink className="w-4 h-4" />
                إضافة لمشروع حالي 
            </button>
            <button className="flex-1 py-4 bg-slate-800 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-700 transition-all active:scale-95">
              <Maximize2 className="w-4 h-4" />
              عرض تفاصيل كامل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
