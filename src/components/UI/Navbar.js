'use client';
import { Layers, Map as MapIcon, Image, Activity, LogOut, Menu } from 'lucide-react';

export default function Navbar({ activeLayer, setLayer, onLogout, toggleSidebar }) {
  const layers = [
    { id: 'street', label: 'خريطة الشارع', icon: MapIcon },
    { id: 'satellite', label: 'أقمار صناعية', icon: Image },
    { id: 'heatmap', label: 'خريطة حرارية', icon: Activity },
  ];

  return (
    <nav className="fixed top-4 left-4 right-4 z-50 h-16 glass shadow-2xl rounded-2xl border border-white/20 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden p-2 text-slate-700 hover:bg-slate-200/50 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-12 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <span className="text-white font-bold text-md">Admin</span>
          </div>
          <h1 className="text-xl font-bold text-white hidden md:block">خريطة الإسكندرية التفاعلية</h1>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-slate-900/5 p-1 rounded-xl">
        {layers.map((layer) => (
          <button
            key={layer.id}
            onClick={() => setLayer(layer.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeLayer === layer.id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <layer.icon className="w-4 h-4" />
            <span className="hidden sm:block">{layer.label}</span>
          </button>
        ))}
      </div>

      <button 
        onClick={onLogout}
        className="flex items-center gap-2 text-red-500 hover:bg-red-50 p-2 md:px-4 md:py-2 rounded-xl transition-all"
      >
        <LogOut className="w-5 h-5" />
        <span className="hidden md:block font-medium">خروج</span>
      </button>
    </nav>
  );
}
