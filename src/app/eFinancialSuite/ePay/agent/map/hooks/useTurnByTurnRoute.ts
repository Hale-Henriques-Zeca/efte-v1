'use client';

import { useState, useEffect } from 'react';
import { MapCoordinates } from '../types';

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  type: string;
  modifier?: string;
}

export interface TurnByTurnData {
  coordinates: [number, number][]; // [lat, lng] para Leaflet Polyline
  distanceKm: number;
  durationMin: number;
  steps: RouteStep[];
}

function translateManeuver(type: string, modifier?: string, streetName?: string): string {
  const road = streetName ? ` na ${streetName}` : '';
  if (type === 'depart') return `Inicie o percurso${road}`;
  if (type === 'arrive') return `Chegou ao ponto do Agente ePay!`;

  switch (modifier) {
    case 'left':
      return `Vire à esquerda${road}`;
    case 'sharp left':
      return `Vire acentuadamente à esquerda${road}`;
    case 'slight left':
      return `Mantenha-se à esquerda${road}`;
    case 'right':
      return `Vire à direita${road}`;
    case 'sharp right':
      return `Vire acentuadamente à direita${road}`;
    case 'slight right':
      return `Mantenha-se à direita${road}`;
    case 'uturn':
      return `Faça retorno${road}`;
    default:
      return `Siga em frente${road}`;
  }
}

export function useTurnByTurnRoute(
  origin: MapCoordinates | null,
  destination: MapCoordinates | null,
  active: boolean
) {
  const [route, setRoute] = useState<TurnByTurnData | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  useEffect(() => {
    if (!active || !origin || !destination) {
      setRoute(null);
      return;
    }

    let cancelled = false;

    const fetchRoute = async () => {
      setLoadingRoute(true);
      try {
        // OSRM usa formato longitude,latitude
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson&steps=true`;
        const res = await fetch(url);
        const json = await res.json();

        if (!cancelled && json.code === 'Ok' && json.routes?.length > 0) {
          const best = json.routes[0];
          const coords: [number, number][] = best.geometry.coordinates.map(
            (c: [number, number]) => [c[1], c[0]]
          );

          const rawSteps = best.legs?.[0]?.steps || [];
          const parsedSteps: RouteStep[] = rawSteps.map((s: any) => ({
            instruction: translateManeuver(
              s.maneuver?.type || 'continue',
              s.maneuver?.modifier,
              s.name
            ),
            distanceMeters: Math.round(s.distance || 0),
            type: s.maneuver?.type || 'continue',
            modifier: s.maneuver?.modifier,
          }));

          setRoute({
            coordinates: coords,
            distanceKm: Math.round((best.distance / 1000) * 10) / 10,
            durationMin: Math.max(1, Math.round(best.duration / 60)),
            steps: parsedSteps,
          });
        }
      } catch {
        // Fallback: linha reta se OSRM estiver indisponível
        if (!cancelled) {
          setRoute({
            coordinates: [
              [origin.latitude, origin.longitude],
              [destination.latitude, destination.longitude],
            ],
            distanceKm: 0,
            durationMin: 1,
            steps: [
              {
                instruction: 'Siga em direção ao marcador do Agente no mapa',
                distanceMeters: 0,
                type: 'depart',
              },
            ],
          });
        }
      } finally {
        if (!cancelled) setLoadingRoute(false);
      }
    };

    fetchRoute();
    return () => {
      cancelled = true;
    };
  }, [origin?.latitude, origin?.longitude, destination?.latitude, destination?.longitude, active]);

  return { route, loadingRoute };
}