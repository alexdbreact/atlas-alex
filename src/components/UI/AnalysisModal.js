'use client';
import { useState, useMemo } from 'react';
import { 
  X, BarChart3, Calculator, MapPin, TrendingUp, Download, 
  ArrowUpDown, Info, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function AnalysisModal({ isOpen, onClose, locations, categories, selectedItems }) {
  const [activeTab, setActiveTab] = useState('stats');
  const [sortOrder, setSortOrder] = useState('closest'); // closest or farthest

  // Helper: Haversine distance in km
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const analysisData = useMemo(() => {
    if (!isOpen) return null;

    // Filter points only
    const points = locations.filter(l => l.type === 'point');
    const reference = [31.2001, 29.9187]; // Alexandria Center

    // 1. Statistics by Item Name
    const stats = [];
    
    // Get all items from all categories
    const allItems = categories.flatMap(cat => cat.items);
    
    selectedItems.forEach(itemId => {
      const itemConfig = allItems.find(i => i.id === itemId);
      if (itemConfig) {
        const count = points.filter(p => p.subId === itemId).length;
        if (count > 0) {
          stats.push({ name: itemConfig.name, count, color: itemConfig.color });
        }
      }
    });

    // Add custom points if any
    const customPointsCount = points.filter(p => p.isCustom).length;
    if (customPointsCount > 0) {
      stats.push({ name: 'المواقع المضافة يدوياً', count: customPointsCount, color: '#eab308' });
    }

    // 2. Proximity Analysis
    const pointsWithDist = points.map(p => ({
      ...p,
      distance: getDistance(reference[0], reference[1], p.coords[0], p.coords[1])
    })).sort((a, b) => sortOrder === 'closest' ? a.distance - b.distance : b.distance - a.distance);

    const topPoints = pointsWithDist.slice(0, 5);

    // 3. Gap Analysis (Simple Grid Density)
    // We look for areas with no points in a bounding box around Alexandria
    const recommendations = [];
    if (points.length > 1) {
      // Very simple gap logic: find the largest distance between any two points and suggest a midpoint
      // In a real app, this would be a Voronoi-based gap analysis
      const midPoints = [];
      for (let i = 0; i < Math.min(points.length, 5); i++) {
        for (let j = i + 1; j < Math.min(points.length, 5); j++) {
          const p1 = points[i];
          const p2 = points[j];
          const dist = getDistance(p1.coords[0], p1.coords[1], p2.coords[0], p2.coords[1]);
          if (dist > 2) { // Suggest a point if gap > 2km
            midPoints.push({
              name: `نقطة مقترحة بين ${p1.name} و ${p2.name}`,
              coords: [(p1.coords[0] + p2.coords[0]) / 2, (p1.coords[1] + p2.coords[1]) / 2],
              gap: dist
            });
          }
        }
      }
      recommendations.push(...midPoints.sort((a, b) => b.gap - a.gap).slice(0, 3));
    }

    return { stats, topPoints, recommendations };
  }, [isOpen, locations, categories, selectedItems, sortOrder]);

  const downloadReport = () => {
    if (!analysisData) return;
    
    let content = "تقرير التحليل الجغرافي - خريطة الإسكندرية\n";
    content += "====================================\n\n";
    
    content += "إحصائيات الفئات المختارة:\n";
    analysisData.stats.forEach(s => {
      content += `- ${s.name}: ${s.count} موقع\n`;
    });
    
    content += `\nأهم 5 مواقع (${sortOrder === 'closest' ? 'الأقرب' : 'الأبعد'} للمركز):\n`;
    analysisData.topPoints.forEach(p => {
      content += `- ${p.name}: ${p.distance.toFixed(2)} كم\n`;
    });
    
    content += "\nالتوصيات (تغطية الفجوات):\n";
    analysisData.recommendations.forEach(r => {
      content += `- ${r.name} (فجوة بطول ${r.gap.toFixed(2)} كم)\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Alexandria_Analysis_Report_${Date.now()}.txt`;
    link.click();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" onClick={onClose}></div>
      
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 rounded-xl">
              <Calculator className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">مركز التحليل والذكاء المكاني</h2>
              <p className="text-xs text-slate-400 font-medium">تحليلات وتوصيات بناءً على الطبقات المختارة</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800">
          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'stats' ? 'text-blue-400 bg-blue-600/5 border-b-2 border-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <BarChart3 className="w-4 h-4" />
            الإحصائيات
          </button>
          <button 
            onClick={() => setActiveTab('proximity')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'proximity' ? 'text-blue-400 bg-blue-600/5 border-b-2 border-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <MapPin className="w-4 h-4" />
            القرب والبعد
          </button>
          <button 
            onClick={() => setActiveTab('gaps')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'gaps' ? 'text-blue-400 bg-blue-600/5 border-b-2 border-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <TrendingUp className="w-4 h-4" />
            التوصيات
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'stats' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Info className="w-4 h-4" />
                توزيع المواقع حسب الفئة
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisData?.stats.map((s, i) => (
                  <div key={i} className="p-4 bg-slate-950/50 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <span className="font-bold text-white">{s.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-black" style={{ color: s.color }}>{s.count}</span>
                      <span className="text-xs text-slate-500 uppercase font-bold">موقع</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'proximity' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">أهم 5 مواقع مختارة</h3>
                <button 
                  onClick={() => setSortOrder(sortOrder === 'closest' ? 'farthest' : 'closest')}
                  className="flex items-center gap-2 text-xs font-bold text-blue-400 bg-blue-400/10 px-3 py-1.5 rounded-lg border border-blue-400/20"
                >
                  <ArrowUpDown className="w-3 h-3" />
                  {sortOrder === 'closest' ? 'الأقرب أولاً' : 'الأبعد أولاً'}
                </button>
              </div>
              <div className="space-y-2">
                {analysisData?.topPoints.map((p, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-slate-950/50 rounded-2xl border border-slate-800">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-black text-slate-500 text-xs">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-white text-sm">{p.name}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">{p.coords[0].toFixed(4)}, {p.coords[1].toFixed(4)}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-blue-400">{p.distance.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-500 block font-bold">كم من المركز</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'gaps' && (
            <div className="space-y-4">
              <div className="p-4 bg-yellow-500/10 rounded-2xl border border-yellow-500/20 flex gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
                <p className="text-xs text-yellow-200/80 leading-relaxed">
                  يتم تحليل الفجوات الجغرافية بين المواقع الحالية لاقتراح مراكز جديدة تضمن أفضل تغطية للمدينة.
                </p>
              </div>
              <div className="space-y-3">
                {analysisData?.recommendations.map((r, i) => (
                  <div key={i} className="p-4 bg-blue-600/5 rounded-2xl border border-blue-600/10 flex items-start gap-4 border-r-4 border-r-blue-400">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-white text-sm mb-1">{r.name}</h4>
                      <p className="text-xs text-slate-400">تغطية فجوة بطول {r.gap.toFixed(2)} كم بين المراكز القائمة.</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">
                          {r.coords[0].toFixed(4)}, {r.coords[1].toFixed(4)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/30 flex gap-3">
          <button 
            onClick={downloadReport}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40"
          >
            <Download className="w-4 h-4" />
            تحميل تقرير التحليل الكامل
          </button>
          <button 
            onClick={onClose}
            className="px-8 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-2xl font-bold text-sm transition-all"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
