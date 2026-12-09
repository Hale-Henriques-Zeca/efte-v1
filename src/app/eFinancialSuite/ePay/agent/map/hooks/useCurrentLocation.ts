'use client';

import { useState, useCallback, useEffect } from 'react';
import { MapCoordinates } from '../types';
import { DEFAULT_MAP_CENTER } from '../config';

interface CurrentLocationState {
  coordinates: MapCoordinates | null;
  loading: boolean;
  error: string | null;
  hasPermission: boolean;
}

export function useCurrentLocation() {
  const [state, setState] = useState<CurrentLocationState>({
    coordinates: null,
    loading: false,
    error: null,
    hasPermission: false,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocalização não é suportada por este dispositivo/navegador.',
        loading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: MapCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setState({
          coordinates: coords,
          loading: false,
          error: null,
          hasPermission: true,
        });
      },
      (error) => {
        let errorMsg = 'Erro ao obter localização.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = 'Permissão de localização negada pelo utilizador.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = 'Sinal de GPS indisponível.';
        } else if (error.code === error.TIMEOUT) {
          errorMsg = 'Tempo limite excedido ao obter GPS.';
        }
        setState({
          coordinates: {
            latitude: DEFAULT_MAP_CENTER.latitude,
            longitude: DEFAULT_MAP_CENTER.longitude,
          },
          loading: false,
          error: errorMsg,
          hasPermission: false,
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  }, []);

  useEffect(() => {
    // Tenta obter localização automaticamente ao carregar
    requestLocation();
  }, [requestLocation]);

  return {
    ...state,
    requestLocation,
  };
}