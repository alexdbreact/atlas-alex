'use client';
import { useState, useEffect } from 'react';
import LoginPage from '@/components/Auth/LoginPage';
import Navbar from '@/components/UI/Navbar';
import Sidebar from '@/components/UI/Sidebar';
import Map from '@/components/Map';
import LocationModal from '@/components/UI/LocationModal';
import AnalysisModal from '@/components/UI/AnalysisModal';
import { locations, categories } from '@/data/locations';
import { Calculator } from 'lucide-react';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedSubIds, setSelectedSubIds] = useState(categories.flatMap(c => c.items.map(i => i.id)));
  const [activeLayer, setActiveLayer] = useState('street');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedModalLocation, setSelectedModalLocation] = useState(null);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [customPoints, setCustomPoints] = useState([]);

  // Simple session persistence
  useEffect(() => {
    const saved = localStorage.getItem('alex_map_auth');
    if (saved === 'true') setIsLoggedIn(true);
    
    // Load custom points from local storage if any
    const savedPoints = localStorage.getItem('alex_custom_points');
    if (savedPoints) setCustomPoints(JSON.parse(savedPoints));
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    localStorage.setItem('alex_map_auth', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('alex_map_auth');
  };

  const filteredLocations = [
    ...locations.filter(loc => selectedSubIds.includes(loc.subId)),
    ...customPoints
  ];

  const handleToggleItem = (itemId) => {
    setSelectedSubIds(prev => 
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const handleToggleCategory = (cat) => {
    const itemIds = cat.items.map(i => i.id);
    const allSelected = itemIds.every(id => selectedSubIds.includes(id));
    
    if (allSelected) {
      setSelectedSubIds(prev => prev.filter(id => !itemIds.includes(id)));
    } else {
      setSelectedSubIds(prev => [...new Set([...prev, ...itemIds])]);
    }
  };

  const handleToggleAll = () => {
    const allIds = categories.flatMap(c => c.items.map(i => i.id));
    if (selectedSubIds.length === allIds.length) {
      setSelectedSubIds([]);
    } else {
      setSelectedSubIds(allIds);
    }
  };

  const handleAddCustomPoint = (point) => {
    const newPoints = [...customPoints, { ...point, id: `custom_${Date.now()}`, type: 'point', isCustom: true, icon: 'Flag' }];
    setCustomPoints(newPoints);
    localStorage.setItem('alex_custom_points', JSON.stringify(newPoints));
  };

  const handleRemoveCustomPoint = (id) => {
    const newPoints = customPoints.filter(p => p.id !== id);
    setCustomPoints(newPoints);
    localStorage.setItem('alex_custom_points', JSON.stringify(newPoints));
  };

  const handleRemoveAllCustomPoints = () => {
    if (window.confirm('هل أنت متأكد من حذف جميع المواقع المضافة؟')) {
      setCustomPoints([]);
      localStorage.removeItem('alex_custom_points');
    }
  };

  const handleBulkAddCustomPoints = (points) => {
    const newPointsWithMeta = points.map((p, index) => ({
      ...p,
      id: p.id || `custom_bulk_${Date.now()}_${index}`,
      type: 'point',
      isCustom: true,
      icon: 'Flag',
      color: p.color || '#3b82f6'
    }));
    const updatedPoints = [...customPoints, ...newPointsWithMeta];
    setCustomPoints(updatedPoints);
    localStorage.setItem('alex_custom_points', JSON.stringify(updatedPoints));
  };

  const handleMarkerClick = (loc) => {
    setSelectedModalLocation(loc);
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <main className="relative h-screen w-full overflow-hidden bg-slate-950">
      <Navbar 
        activeLayer={activeLayer} 
        setLayer={setActiveLayer} 
        onLogout={handleLogout}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex h-full w-full">
        <div className="flex-1 h-full relative">
          <Map 
            locations={filteredLocations} 
            layerType={activeLayer}
            onMarkerClick={handleMarkerClick}
          />
        </div>

        <Sidebar 
          selectedItems={selectedSubIds}
          onToggleItem={handleToggleItem}
          onToggleCategory={handleToggleCategory}
          onToggleAll={handleToggleAll}
          isOpen={isSidebarOpen}
          customPoints={customPoints}
          onAddCustomPoint={handleAddCustomPoint}
          onRemoveCustomPoint={handleRemoveCustomPoint}
          onRemoveAllCustomPoints={handleRemoveAllCustomPoints}
          onBulkAddCustomPoints={handleBulkAddCustomPoints}
        />
      </div>

      <LocationModal 
        location={selectedModalLocation} 
        onClose={() => setSelectedModalLocation(null)} 
      />

      <AnalysisModal
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
        locations={filteredLocations}
        categories={categories}
        selectedItems={selectedSubIds}
      />

      {/* Analysis Toggle Button */}
      <button
        onClick={() => setIsAnalysisOpen(true)}
        className="fixed bottom-8 left-8 z-40 p-4 bg-blue-600 text-white rounded-full shadow-2xl shadow-blue-900/40 hover:bg-blue-500 hover:scale-110 active:scale-95 transition-all group"
        title="مركز التحليل الذكي"
      >
        <Calculator className="w-8 h-8" />
        <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-800 shadow-xl pointer-events-none">
          فتح مركز التحليل والذكاء المكاني
        </span>
      </button>

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </main>
  );
}
