'use client';
import { useState } from 'react';
import {
  MapPin, Info, Navigation, ChevronDown, ChevronRight, CheckSquare, Square,
  Droplets, Waves, Zap, Flame, Phone, Ambulance, Hospital, ShieldAlert,
  Users, Trophy, GraduationCap, ShoppingBag, ShieldCheck, Truck, Construction, Bus, HeartPulse,
  Flag, Plus, Trash2, X, FileUp
} from 'lucide-react';
import { categories } from '@/data/locations';
import * as XLSX from 'xlsx';

const iconMap = {
  Droplets, Waves, Zap, Flame, Phone, Ambulance, Hospital, ShieldAlert,
  Users, Trophy, GraduationCap, ShoppingBag, ShieldCheck, Truck, Construction, Bus, HeartPulse,
  Flag
};

export default function Sidebar({ 
  selectedItems, onToggleItem, onToggleCategory, onToggleAll, isOpen,
  customPoints, onAddCustomPoint, onRemoveCustomPoint, onRemoveAllCustomPoints, onBulkAddCustomPoints 
}) {
  const [expandedCats, setExpandedCats] = useState(categories.map(c => c.id));
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPoint, setNewPoint] = useState({ name: '', lat: '', lng: '', color: '#3b82f6' });

  // Function to parse DMS coordinates (e.g. 31°16'52.6"N 30°01'09.2"E)
  const parseDMS = (dmsStr) => {
    if (!dmsStr) return null;
    
    // Regular expression to match degrees, minutes, seconds and direction
    const regex = /(\d+)[°|\s](\d+)[’|'|\s](\d+\.?\d*)[”|"|\s]([N|S|E|W])/gi;
    const matches = [...dmsStr.matchAll(regex)];
    
    if (matches.length < 2) return null;

    const convert = (m) => {
      const deg = parseFloat(m[1]);
      const min = parseFloat(m[2]);
      const sec = parseFloat(m[3]);
      const dir = m[4].toUpperCase();
      
      let dec = deg + min / 60 + sec / 3600;
      if (dir === 'S' || dir === 'W') dec *= -1;
      return dec;
    };

    return [convert(matches[0]), convert(matches[1])];
  };

  // Function to parse coordinate strings (Decimal or DMS)
  const parseCoords = (coordsStr) => {
    if (typeof coordsStr !== 'string') return null;
    
    // Try Decimal format (lat, lng)
    const decimalRegex = /^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/;
    const decMatch = coordsStr.trim().match(decimalRegex);
    if (decMatch) {
      return [parseFloat(decMatch[1]), parseFloat(decMatch[2])];
    }

    // Try DMS format
    return parseDMS(coordsStr);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);

      const newPoints = data.map(row => {
        const title = row.title || row.Title || row.name || row.Name;
        const description = row.description || row.Description || row.desc;
        const coordsStr = row.coords || row.Coords || row.coordinates;
        
        const coords = parseCoords(coordsStr);
        if (coords && title) {
          return {
            name: title,
            description: description || 'مستورد من إكسل',
            coords: coords,
            color: '#3b82f6'
          };
        }
        return null;
      }).filter(p => p !== null);

      if (newPoints.length > 0) {
        onBulkAddCustomPoints(newPoints);
        alert(`تم استيراد ${newPoints.length} نقطة بنجاح`);
      } else {
        alert('لم يتم العثور على بيانات صالحة في الملف. تأكد من وجود أعمدة (title, coords)');
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = null; // Reset input
  };

  const toggleCatExpand = (id) => {
    setExpandedCats(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const isAllSelected = categories.every(cat =>
    cat.items.every(item => selectedItems.includes(item.id))
  );

  const isCatPartiallySelected = (cat) => {
    const selectedCount = cat.items.filter(item => selectedItems.includes(item.id)).length;
    return selectedCount > 0 && selectedCount < cat.items.length;
  };

  const isCatFullySelected = (cat) => {
    return cat.items.every(item => selectedItems.includes(item.id));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newPoint.name || !newPoint.lat || !newPoint.lng) return;
    onAddCustomPoint({
      name: newPoint.name,
      coords: [parseFloat(newPoint.lat), parseFloat(newPoint.lng)],
      color: newPoint.color,
      description: 'موقع مضاف يدوياً'
    });
    setNewPoint({ name: '', lat: '', lng: '', color: '#3b82f6' });
    setShowAddForm(false);
  };

  return (
    <aside
      className={`fixed top-0 right-0 h-full z-40 transition-transform duration-500 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        } w-85 bg-slate-950 border-l border-slate-800 flex flex-col pt-20 shadow-[ -10px_0_30px_rgba(0,0,0,0.5)]`}
    >
      <div className="p-6 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <Navigation className="w-6 h-6 text-blue-400" />
            بيانات الخريطة
          </h2>
          <button
            onClick={onToggleAll}
            className="text-xs font-bold px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/40"
          >
            {isAllSelected ? 'إلغاء الكل' : 'اختيار الكل'}
          </button>
        </div>
        <p className="text-slate-300 text-sm font-medium">تحكم في الطبقات المعروضة على الخريطة</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-slate-900/30 rounded-2xl border border-slate-800/50 overflow-hidden">
            {/* Category Header */}
            <div className="flex items-center gap-2 p-3 bg-slate-900/50">
              <button
                onClick={() => onToggleCategory(cat)}
                className="text-blue-400 hover:text-blue-300 transition-colors p-1"
              >
                {isCatFullySelected(cat) ? <CheckSquare className="w-6 h-6 fill-blue-500/20" /> :
                  isCatPartiallySelected(cat) ? <div className="w-6 h-6 bg-blue-500/30 rounded border-2 border-blue-500 flex items-center justify-center"><div className="w-3 h-0.5 bg-white"></div></div> :
                    <Square className="w-6 h-6 text-slate-500" />}
              </button>

              <button
                onClick={() => toggleCatExpand(cat.id)}
                className="flex-1 flex items-center justify-between text-right p-1 transition-all text-white"
              >
                <span className="font-black text-lg">{cat.name}</span>
                {expandedCats.includes(cat.id) ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
              </button>
            </div>

            {/* Category Items */}
            {expandedCats.includes(cat.id) && (
              <div className="p-2 space-y-1 bg-slate-950/50">
                {cat.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onToggleItem(item.id)}
                    className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all text-right group ${selectedItems.includes(item.id)
                      ? 'bg-blue-600/10 text-white ring-1 ring-blue-500/30'
                      : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                      }`}
                  >
                    <div className="flex-shrink-0">
                      {selectedItems.includes(item.id) ? (
                        <CheckSquare className="w-5 h-5 text-blue-400 fill-blue-500/10" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-600 group-hover:text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 flex items-center justify-between">
                      <div className="flex items-center gap-3">

                        {item.icon && iconMap[item.icon] && (
                          <div className="p-1.5 rounded-lg bg-white group-hover:bg-slate-700 transition-colors">
                            {(() => {
                              const Icon = iconMap[item.icon];
                              return <Icon className="w-5 h-5" style={{ color: item.color }} />;
                            })()}
                          </div>
                        )}
                        <span className="text-base font-bold">{item.name}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Custom Points Section */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Flag className="w-5 h-5 text-yellow-500" />
              المواقع المضافة
            </h3>
            <div className="flex gap-2">
              {customPoints.length > 0 && (
                <button
                  onClick={onRemoveAllCustomPoints}
                  className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all border border-red-500/30"
                  title="حذف جميع المواقع المضافة"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              <label className="p-2 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition-all border border-blue-500/30 cursor-pointer" title="استيراد من إكسل">
                <FileUp className="w-5 h-5" />
                <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileUpload} />
              </label>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="p-2 rounded-lg bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 transition-all border border-yellow-500/30"
              >
                {showAddForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {showAddForm && (
            <form onSubmit={handleAdd} className="p-4 bg-slate-900/50 rounded-2xl border border-yellow-500/20 space-y-3 animate-in slide-in-from-top duration-300">
              <input
                type="text"
                placeholder="اسم الموقع"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
                value={newPoint.name}
                onChange={e => setNewPoint({ ...newPoint, name: e.target.value })}
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="any"
                  placeholder="خط العرض (Lat)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
                  value={newPoint.lat}
                  onChange={e => setNewPoint({ ...newPoint, lat: e.target.value })}
                  required
                />
                <input
                  type="number"
                  step="any"
                  placeholder="خط الطول (Lng)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
                  value={newPoint.lng}
                  onChange={e => setNewPoint({ ...newPoint, lng: e.target.value })}
                  required
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">لون العلامة:</span>
                <input
                  type="color"
                  className="w-8 h-8 rounded-full overflow-hidden bg-transparent cursor-pointer border-none"
                  value={newPoint.color}
                  onChange={e => setNewPoint({ ...newPoint, color: e.target.value })}
                />
                <button
                  type="submit"
                  className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white py-2 rounded-xl text-sm font-bold transition-all"
                >
                  إضافة للنظام
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {customPoints.map(point => (
              <div key={point.id} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl border border-slate-800 group">
                <div className="p-1.5 rounded-lg bg-slate-800">
                  <Flag className="w-5 h-5" style={{ color: point.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{point.name}</h4>
                  <p className="text-[10px] text-slate-500 font-mono">{point.coords[0].toFixed(4)}, {point.coords[1].toFixed(4)}</p>
                </div>
                <button
                  onClick={() => onRemoveCustomPoint(point.id)}
                  className="p-1.5 text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 bg-slate-900 border-t border-slate-800">
        <div className="flex items-center gap-3 text-sm text-slate-400 font-medium">
          <Info className="w-5 h-5 text-blue-400" />
          <span>اختر التصنيفات لعرض معالمها</span>
        </div>
      </div>
    </aside>
  );
}
