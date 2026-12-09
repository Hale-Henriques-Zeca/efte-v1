import { AgentLocation } from './AgentLocation';
import { ServiceLocation } from './ServiceLocation';

export type MapCategory = 'ALL' | 'AGENTS' | 'LOCATIONS' | 'SERVICES' | 'NEARBY';

export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

export interface MapViewport {
  center: MapCoordinates;
  zoom: number;
}

export interface CombinedMapMarker {
  id: string;
  type: 'AGENT' | 'SERVICE' | 'LOCATION';
  title: string;
  coordinates: MapCoordinates;
  data: AgentLocation | ServiceLocation;
}

export interface MapFilterOptions {
  category: MapCategory;
  searchQuery: string;
  maxDistanceKm: number;
  onlyOnline: boolean;
  cashInAvailable: boolean;
  cashOutAvailable: boolean;
}