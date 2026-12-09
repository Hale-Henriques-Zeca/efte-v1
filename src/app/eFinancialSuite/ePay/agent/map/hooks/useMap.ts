'use client';

import { useState, useCallback } from 'react';
import { MapViewport, MapFilterOptions, CombinedMapMarker, MapCategory } from '../types';
import { DEFAULT_MAP_CENTER } from '../config';

export function useMap() {
  const [viewport, setViewport] = useState<MapViewport>({
    center: {
      latitude: DEFAULT_MAP_CENTER.latitude,
      longitude: DEFAULT_MAP_CENTER.longitude,
    },
    zoom: DEFAULT_MAP_CENTER.zoom,
  });

  const [selectedMarker, setSelectedMarker] = useState<CombinedMapMarker | null>(null);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState<boolean>(false);

  const [filters, setFilters] = useState<MapFilterOptions>({
    category: 'ALL',
    searchQuery: '',
    maxDistanceKm: 25,
    onlyOnline: false,
    cashInAvailable: false,
    cashOutAvailable: false,
  });

  const handleZoomIn = useCallback(() => {
    setViewport((prev) => ({ ...prev, zoom: Math.min(prev.zoom + 1, 19) }));
  }, []);

  const handleZoomOut = useCallback(() => {
    setViewport((prev) => ({ ...prev, zoom: Math.max(prev.zoom - 1, 3) }));
  }, []);

  const handleSelectMarker = useCallback((marker: CombinedMapMarker | null) => {
    setSelectedMarker(marker);
    if (marker) {
      setViewport((prev) => ({
        ...prev,
        center: marker.coordinates,
        zoom: 15,
      }));
      setIsBottomSheetOpen(true);
    } else {
      setIsBottomSheetOpen(false);
    }
  }, []);

  const handleCategoryChange = useCallback((category: MapCategory) => {
    setFilters((prev) => ({ ...prev, category }));
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: query }));
  }, []);

  return {
    viewport,
    setViewport,
    selectedMarker,
    isBottomSheetOpen,
    setIsBottomSheetOpen,
    filters,
    setFilters,
    handleZoomIn,
    handleZoomOut,
    handleSelectMarker,
    handleCategoryChange,
    handleSearchChange,
  };
}