'use client';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';

import { renderToString } from 'react-dom/server';
import { 
  Droplets, Waves, Zap, Flame, Phone, Ambulance, Hospital, ShieldAlert,
  Users, Trophy, GraduationCap, ShoppingBag, ShieldCheck, Truck, Construction, Bus, HeartPulse,
  Flag
} from 'lucide-react';

const iconMap = {
  Droplets, Waves, Zap, Flame, Phone, Ambulance, Hospital, ShieldAlert,
  Users, Trophy, GraduationCap, ShoppingBag, ShieldCheck, Truck, Construction, Bus, HeartPulse,
  Flag
};

// Fix for default marker icons in Leaflet + Next.js
const fixLeafletIcon = () => {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
};


function HeatLayer({ points, active }) {
  const map = useMap();
  useEffect(() => {
    if (!active || !points || points.length === 0) return;
    
    const heatData = points.map(p => [p.coords[0], p.coords[1], 0.8]);
    const heatLayer = L.heatLayer(heatData, { 
      radius: 35, 
      blur: 5, 
      max: 1.0,
      gradient: { 0.4: 'blue', 0.65: 'lime', 1: 'red' }
    }).addTo(map);
    
    return () => {
      map.removeLayer(heatLayer);
    };
  }, [active, points, map]);
  return null;
}

export default function MapClient({ locations, layerType, onMarkerClick }) {
  useEffect(() => {
    fixLeafletIcon();
  }, []);

  const getTileLayer = () => {
    switch (layerType) {
      case 'satellite':
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      case 'street':
      default:
        // Using Google Maps tiles for better street-level accuracy
        return 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
    }
  };

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={[31.2001, 29.9187]}
        zoom={13}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; Google Maps'
          url={getTileLayer()}
        />
        
        {/* Heatmap Layer */}
        <HeatLayer 
          active={layerType === 'heatmap'} 
          points={locations.filter(l => l.type === 'point')} 
        />

        {layerType !== 'heatmap' && locations.map((loc) => {
          if (loc.type === 'point') {
            const IconComponent = loc.icon ? iconMap[loc.icon] : null;
            
            const customIcon = L.divIcon({
              className: 'custom-div-icon',
              html: `
                <div class="relative marker-container">
                  <div class="w-8 h-8 rounded-full bg-white border-2 shadow-xl flex items-center justify-center pulse-animation" style="border-color: ${loc.color};">
                    ${IconComponent ? renderToString(<IconComponent size={16} strokeWidth={3} style={{ color: loc.color }} />) : ''}
                  </div>
                  <div style="border-top-color: ${loc.color};" class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px]"></div>
                </div>
              `,
              iconSize: [32, 40],
              iconAnchor: [16, 40]
            });

            return (
              <Marker 
                key={loc.id} 
                position={loc.coords} 
                icon={customIcon}
                eventHandlers={{
                  click: () => onMarkerClick(loc)
                }}
              >
                <Popup className="rtl-popup">
                  <div className="text-right font-cairo">
                    <h3 className="font-bold text-slate-900">{loc.name}</h3>
                    <p className="text-sm text-slate-600">{loc.description}</p>
                  </div>
                </Popup>
              </Marker>
            );
          } else if (loc.type === 'polygon') {
            return (
              <Polygon
                key={loc.id}
                positions={loc.coords}
                pathOptions={{
                  fillColor: loc.color,
                  color: loc.color,
                  weight: 3,
                  fillOpacity: 0.4
                }}
                eventHandlers={{
                  click: () => onMarkerClick(loc)
                }}
              />
            );
          }
          return null;
        })}
      </MapContainer>

      <style jsx global>{`
        .marker-container {
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
          transition: transform 0.2s ease-out;
        }
        .marker-container:hover {
          transform: scale(1.1);
          z-index: 1000 !important;
        }
        .pulse-animation {
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.3); }
          70% { transform: scale(1.05); box-shadow: 0 0 0 6px rgba(255, 255, 255, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
        }
        .rtl-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          padding: 4px;
        }
        .leaflet-div-icon {
          background: transparent;
          border: none;
        }
      `}</style>
    </div>
  );
}
