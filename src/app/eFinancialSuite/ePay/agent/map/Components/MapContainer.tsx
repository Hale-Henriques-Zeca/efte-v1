'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { CombinedMapMarker, MapCoordinates, MapViewport } from '../types';
import { TurnByTurnData } from '../hooks/useTurnByTurnRoute';
import { MapControls } from './MapControls';
import { Navigation, X } from 'lucide-react';

interface MapContainerProps {
  viewport: MapViewport;
  markers: CombinedMapMarker[];
  selectedMarker: CombinedMapMarker | null;
  onSelectMarker: (marker: CombinedMapMarker) => void;
  userCoordinates: MapCoordinates | null;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRequestLocation: () => void;
  locationLoading?: boolean;
  hasLocationPermission?: boolean;
  activeRoute?: TurnByTurnData | null;
  isNavigating?: boolean;
  onStopNavigation?: () => void;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  viewport,
  markers,
  selectedMarker,
  onSelectMarker,
  userCoordinates,
  onZoomIn,
  onZoomOut,
  onRequestLocation,
  locationLoading,
  hasLocationPermission,
  activeRoute,
  isNavigating,
  onStopNavigation,
}) => {
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);

  // Inicializar Leaflet apenas no cliente
  useEffect(() => {
    let isMounted = true;

    const initLeaflet = async () => {
      if (!mapDivRef.current || mapInstanceRef.current) return;
      const L = (await import('leaflet')).default;

      if (!isMounted || !mapDivRef.current) return;

      const map = L.map(mapDivRef.current, {
        center: [viewport.center.latitude, viewport.center.longitude],
        zoom: viewport.zoom,
        zoomControl: false,
      });

      // Servidor oficial OpenStreetMap (100% gratuito, zero API Key)
      const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Tema escuro elegante aplicado apenas nos tiles do mapa (preserva as cores dos pinos)
      const tileContainer = tileLayer.getContainer();
      if (tileContainer) {
        tileContainer.style.filter =
          'invert(100%) hue-rotate(180deg) brightness(92%) contrast(92%)';
      }

      markersLayerRef.current = L.layerGroup().addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    };

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Sincronizar centro e zoom
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo(
      [viewport.center.latitude, viewport.center.longitude],
      viewport.zoom,
      { duration: 0.8 }
    );
  }, [viewport.center.latitude, viewport.center.longitude, viewport.zoom]);

  // Renderizar marcadores (GPS do utilizador + Agentes do Supabase)
  useEffect(() => {
    const renderPins = async () => {
      if (!mapInstanceRef.current || !markersLayerRef.current) return;
      const L = (await import('leaflet')).default;
      const layer = markersLayerRef.current;
      layer.clearLayers();

      // 1. Posição GPS Atual do Utilizador
      if (userCoordinates) {
        const userIcon = L.divIcon({
          className: 'epay-user-pin',
          html: `<div style="width:18px;height:18px;border-radius:9999px;background:#ef4444;border:3px solid #020617;box-shadow:0 0 0 6px rgba(239,68,68,0.35);"></div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        L.marker([userCoordinates.latitude, userCoordinates.longitude], { icon: userIcon })
          .bindTooltip('Sua Localização GPS', { direction: 'top' })
          .addTo(layer);
      }

      // 2. Agentes e Pontos
      markers.forEach((item) => {
        const isSelected = selectedMarker?.id === item.id;
        const isAgent = item.type === 'AGENT';
        const bgColor = isAgent ? '#10b981' : '#f59e0b';
        const ring = isSelected ? '0 0 0 6px rgba(16,185,129,0.45)' : '0 4px 12px rgba(0,0,0,0.6)';

        const pinIcon = L.divIcon({
          className: 'epay-agent-pin',
          html: `<div style="width:34px;height:34px;border-radius:12px;background:${bgColor};color:#020617;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;border:2px solid #ffffff;box-shadow:${ring};cursor:pointer;">${
            isAgent ? '👤' : '🏪'
          }</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });

        const marker = L.marker([item.coordinates.latitude, item.coordinates.longitude], {
          icon: pinIcon,
        });

        marker.on('click', () => onSelectMarker(item));
        marker.bindTooltip(`${item.title} (${item.data.distanceKm} km)`, { direction: 'top' });
        marker.addTo(layer);
      });
    };

    renderPins();
  }, [markers, selectedMarker, userCoordinates, onSelectMarker]);

  // Desenhar Rota Turn-by-Turn no Mapa
  useEffect(() => {
    const drawRoute = async () => {
      if (!mapInstanceRef.current || !routeLayerRef.current) return;
      const L = (await import('leaflet')).default;
      const rLayer = routeLayerRef.current;
      rLayer.clearLayers();

      if (isNavigating && activeRoute && activeRoute.coordinates.length > 0) {
        const polyline = L.polyline(activeRoute.coordinates, {
          color: '#10b981',
          weight: 5,
          opacity: 0.9,
        }).addTo(rLayer);

        mapInstanceRef.current.fitBounds(polyline.getBounds(), { padding: [60, 60] });
      }
    };

    drawRoute();
  }, [activeRoute, isNavigating]);

  const nextStep = activeRoute?.steps?.[0];
  const followingStep = activeRoute?.steps?.[1];

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden">
      {/* Canvas Real Leaflet */}
      <div ref={mapDivRef} className="w-full h-full z-0" />

      {/* Painel GPS Turn-by-Turn Ao Vivo ("Vire à esquerda / Siga em frente") */}
      {isNavigating && activeRoute && (
        <div className="absolute top-4 left-4 right-4 md:left-6 md:right-auto md:w-[420px] z-20 bg-slate-900/95 border-2 border-emerald-500/70 backdrop-blur-2xl rounded-3xl p-4 shadow-2xl space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg">
                <Navigation className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  Guia GPS ao Vivo • {activeRoute.distanceKm} km ({activeRoute.durationMin} min)
                </div>
                <p className="text-sm sm:text-base font-black text-white leading-snug mt-0.5">
                  {nextStep?.instruction || 'Siga a rota verde no mapa'}
                  {nextStep && nextStep.distanceMeters > 0 ? ` (${nextStep.distanceMeters} m)` : ''}
                </p>
              </div>
            </div>

            {onStopNavigation && (
              <button
                onClick={onStopNavigation}
                className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                title="Encerrar Guia GPS"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {followingStep && (
            <div className="text-xs text-slate-300 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between">
              <span>
                Depois: <strong className="text-amber-400">{followingStep.instruction}</strong>
              </span>
              {followingStep.distanceMeters > 0 && (
                <span className="font-mono text-[11px] text-slate-400">
                  {followingStep.distanceMeters} m
                </span>
              )}
            </div>
          )}

          {/* Lista expansível dos próximos passos */}
          {activeRoute.steps.length > 2 && (
            <details className="text-xs text-slate-400">
              <summary className="cursor-pointer font-bold text-emerald-400 hover:underline">
                Ver todos os {activeRoute.steps.length} passos do trajeto
              </summary>
              <ol className="mt-2 max-h-36 overflow-y-auto space-y-1.5 pl-4 list-decimal text-[11px] text-slate-300 border-t border-slate-800 pt-2">
                {activeRoute.steps.map((st, idx) => (
                  <li key={idx}>
                    {st.instruction}{' '}
                    {st.distanceMeters > 0 && (
                      <span className="text-slate-500 font-mono">({st.distanceMeters}m)</span>
                    )}
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      )}

      {/* Controles de Zoom, Legenda e GPS */}
      <MapControls
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        onRequestLocation={onRequestLocation}
        locationLoading={locationLoading}
        hasLocationPermission={hasLocationPermission}
      />
    </div>
  );
};