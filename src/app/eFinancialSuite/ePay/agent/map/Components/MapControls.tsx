'use client';

import React from 'react';
import { ZoomControls } from './ZoomControls';
import { LocationButton } from './LocationButton';
import { MapLegend } from './MapLegend';

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRequestLocation: () => void;
  locationLoading?: boolean;
  hasLocationPermission?: boolean;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onRequestLocation,
  locationLoading = false,
  hasLocationPermission = false,
}) => {
  return (
    <div className="absolute right-4 bottom-24 md:bottom-6 z-20 flex flex-col items-end gap-3 pointer-events-auto">
      <MapLegend />
      <LocationButton
        onClick={onRequestLocation}
        loading={locationLoading}
        hasPermission={hasLocationPermission}
      />
      <ZoomControls onZoomIn={onZoomIn} onZoomOut={onZoomOut} />
    </div>
  );
};