'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import {
  MapContainer,
  MapSidebar,
  MapBottomSheet,
  MobileMapBar,
} from './Components';
import {
  useMap,
  useCurrentLocation,
  useMapMarkers,
  useNearbyLocations,
  useTurnByTurnRoute,
} from './hooks';
import { CombinedMapMarker } from './types';

export default function MapPage() {
  const {
    viewport,
    setViewport,
    selectedMarker,
    isBottomSheetOpen,
    setIsBottomSheetOpen,
    filters,
    handleZoomIn,
    handleZoomOut,
    handleSelectMarker,
    handleCategoryChange,
    handleSearchChange,
    setFilters,
  } = useMap();

  const [isNavigating, setIsNavigating] = useState(false);

  const currentLocation = useCurrentLocation();
  const { markers } = useMapMarkers(filters);
  const { nearbyMarkers } = useNearbyLocations(currentLocation.coordinates, markers);

  const { route } = useTurnByTurnRoute(
    currentLocation.coordinates,
    selectedMarker?.coordinates || null,
    isNavigating
  );

  const handleStartNavigation = (marker: CombinedMapMarker) => {
    handleSelectMarker(marker);
    setIsNavigating(true);
    setIsBottomSheetOpen(false);
  };

  const handleRequestUserLocation = () => {
    currentLocation.requestLocation();
    if (currentLocation.coordinates) {
      setViewport((prev) => ({
        ...prev,
        center: currentLocation.coordinates!,
        zoom: 15,
      }));
    }
  };

  const toggleOnlineFilter = () => {
    setFilters((prev) => ({ ...prev, onlyOnline: !prev.onlyOnline }));
  };

  const toggleCashInFilter = () => {
    setFilters((prev) => ({ ...prev, cashInAvailable: !prev.cashInAvailable }));
  };

  const toggleCashOutFilter = () => {
    setFilters((prev) => ({ ...prev, cashOutAvailable: !prev.cashOutAvailable }));
  };

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] md:h-screen bg-slate-950 overflow-hidden flex flex-col md:flex-row">
      {/* Sidebar Desktop com Agentes Mais Próximos do Supabase */}
      <MapSidebar
        filters={filters}
        markers={nearbyMarkers}
        selectedMarker={selectedMarker}
        onSelectMarker={(m) => {
          setIsNavigating(false);
          handleSelectMarker(m);
        }}
        onChangeCategory={handleCategoryChange}
        onSearchChange={handleSearchChange}
        onToggleOnline={toggleOnlineFilter}
        onToggleCashIn={toggleCashInFilter}
        onToggleCashOut={toggleCashOutFilter}
      />

      {/* ÁREA PRINCIPAL DO MAPA INTERATIVO LEAFLET */}
      <div className="relative flex-1 w-full h-full">
        <MapContainer
          viewport={viewport}
          markers={nearbyMarkers}
          userCoordinates={currentLocation.coordinates}
          selectedMarker={selectedMarker}
          onSelectMarker={(m) => {
            setIsNavigating(false);
            handleSelectMarker(m);
          }}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onRequestLocation={handleRequestUserLocation}
          locationLoading={currentLocation.loading}
          hasLocationPermission={currentLocation.hasPermission}
          activeRoute={route}
          isNavigating={isNavigating}
          onStopNavigation={() => setIsNavigating(false)}
        />

        {/* Barra Mobile */}
        <MobileMapBar
          activeCategory={filters.category}
          onChangeCategory={handleCategoryChange}
          totalResults={nearbyMarkers.length}
          onOpenList={() => setIsBottomSheetOpen(true)}
        />
      </div>

      {/* Card de Detalhes + Botões Cash-In / Cash-Out + Iniciar Guia GPS */}
      <MapBottomSheet
        isOpen={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        selectedMarker={selectedMarker}
        markers={nearbyMarkers}
        onSelectMarker={handleSelectMarker}
        onStartNavigation={handleStartNavigation}
      />
    </div>
  );
}