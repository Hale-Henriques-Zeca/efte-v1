'use client';

import { useMemo } from 'react';
import { MapCoordinates, CombinedMapMarker } from '../types';

// Fórmula de Haversine para cálculo preciso de distância em KM entre coordenadas de GPS
function calculateHaversineDistance(coords1: MapCoordinates, coords2: MapCoordinates): number {
  const R = 6371; // Raio da Terra em KM
  const dLat = ((coords2.latitude - coords1.latitude) * Math.PI) / 180;
  const dLon = ((coords2.longitude - coords1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coords1.latitude * Math.PI) / 180) *
      Math.cos((coords2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Arredondado a 1 casa decimal
}

export function useNearbyLocations(
  userCoordinates: MapCoordinates | null,
  markers: CombinedMapMarker[]
) {
  const sortedNearby = useMemo(() => {
    if (!userCoordinates) return markers;

    return [...markers].sort((a, b) => {
      const distA = calculateHaversineDistance(userCoordinates, a.coordinates);
      const distB = calculateHaversineDistance(userCoordinates, b.coordinates);
      return distA - distB;
    });
  }, [userCoordinates, markers]);

  return {
    nearbyMarkers: sortedNearby,
    calculateDistance: (targetCoords: MapCoordinates) =>
      userCoordinates ? calculateHaversineDistance(userCoordinates, targetCoords) : null,
  };
}