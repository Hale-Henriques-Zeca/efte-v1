'use client';

import React from 'react';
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
} from './hooks';
import { MapCategory } from './types';

export default function MapPage() {
  const {
    viewport,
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

  const currentLocation = useCurrentLocation();
  const { markers } = useMapMarkers(filters);
  const { nearbyMarkers } = useNearbyLocations(currentLocation.coordinates, markers);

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
      {/* Sidebar Desktop */}
      <MapSidebar
        filters={filters}
        markers={nearbyMarkers}
        selectedMarker={selectedMarker}
        onSelectMarker={handleSelectMarker}
        onChangeCategory={handleCategoryChange}
        onSearchChange={handleSearchChange}
        onToggleOnline={toggleOnlineFilter}
        onToggleCashIn={toggleCashInFilter}
        onToggleCashOut={toggleCashOutFilter}
      />

      {/* ÁREA PRINCIPAL DO MAPA */}
      <div className="relative flex-1 w-full h-full">
        <MapContainer
          viewport={viewport}
          markers={nearbyMarkers}
          userCoordinates={currentLocation.coordinates}
          selectedMarker={selectedMarker}
          onSelectMarker={handleSelectMarker}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onRequestLocation={currentLocation.requestLocation}
          locationLoading={currentLocation.loading}
          hasLocationPermission={currentLocation.hasPermission}
        />

        {/* Barra e Botões de Ação para Mobile */}
        <MobileMapBar
          activeCategory={filters.category}
          onChangeCategory={handleCategoryChange}
          totalResults={nearbyMarkers.length}
          onOpenList={() => setIsBottomSheetOpen(true)}
        />
      </div>

      {/* Modal / Sheet inferior para Mobile */}
      <MapBottomSheet
        isOpen={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        selectedMarker={selectedMarker}
        markers={nearbyMarkers}
        onSelectMarker={handleSelectMarker}
      />
    </div>
  );
}