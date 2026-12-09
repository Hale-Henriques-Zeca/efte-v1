'use client';

import { useMemo } from 'react';
import { MapCoordinates, CombinedMapMarker } from '../types';

export function calculateHaversineDistance(coords1: MapCoordinates, coords2: MapCoordinates): number {
  const R = 6371;
  const dLat = ((coords2.latitude - coords1.latitude) * Math.PI) / 180;
  const dLon = ((coords2.longitude - coords1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coords1.latitude * Math.PI) / 180) *
      Math.cos((coords2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function useNearbyLocations(
  userCoordinates: MapCoordinates | null,
  markers: CombinedMapMarker[]
) {
  const sortedNearby = useMemo(() => {
    if (!userCoordinates) return markers;

    return markers
      .map((marker) => {
        const dist = calculateHaversineDistance(userCoordinates, marker.coordinates);
        return {
          ...marker,
          data: {
            ...marker.data,
            distanceKm: dist,
          },
        };
      })
      .sort((a, b) => a.data.distanceKm - b.data.distanceKm);
  }, [userCoordinates, markers]);

  return {
    nearbyMarkers: sortedNearby,
    calculateDistance: (targetCoords: MapCoordinates) =>
      userCoordinates ? calculateHaversineDistance(userCoordinates, targetCoords) : null,
  };
}