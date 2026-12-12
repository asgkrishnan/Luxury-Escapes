import { useEffect, useRef, useState } from 'react';
import {
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type GeoJSONSource,
  type StyleSpecification,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(maplibreWorkerUrl);
import {
  Clock,
  Layers,
  MapPin,
  Navigation,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DESTINATIONS,
  type DestinationRoute,
  type GpsWaypoint,
  type SeaterType,
} from '../data/escapesData';

export interface TripQuotePrefill {
  destination: string;
  days: number;
  seater: SeaterType;
}

interface TripRouteBuilderProps {
  onRequestQuote: (prefill: TripQuotePrefill) => void;
}

type MapLayerMode = 'road' | 'satellite';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/** Haversine distance in km between two [lng, lat] points */
function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Compass bearing (0 = North, 90 = East) from a to b */
function computeBearing(a: [number, number], b: [number, number]): number {
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const dLon = toRad(b[0] - a[0]);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function lerpAngle(current: number, target: number, factor: number): number {
  const diff = ((target - current + 540) % 360) - 180;
  return (current + diff * factor + 360) % 360;
}

/** Resample polyline to evenly spaced points (~200 points) for jitter-free tangent & GeoJSON slicing */
function resampleCoords(
  raw: [number, number][],
  targetPoints = 200
): [number, number][] {
  if (raw.length <= 2) return raw;
  const cum: number[] = [0];
  for (let i = 1; i < raw.length; i++) {
    cum.push(cum[i - 1] + haversineKm(raw[i - 1], raw[i]));
  }
  const total = cum[cum.length - 1];
  if (total <= 0) return raw;

  const out: [number, number][] = [];
  let segIdx = 0;
  for (let k = 0; k <= targetPoints; k++) {
    const d = (k / targetPoints) * total;
    while (segIdx < cum.length - 2 && cum[segIdx + 1] < d) {
      segIdx++;
    }
    const segLen = cum[segIdx + 1] - cum[segIdx] || 1e-6;
    const t = clamp((d - cum[segIdx]) / segLen, 0, 1);
    const a = raw[segIdx];
    const b = raw[segIdx + 1];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

/** Smooth Catmull-Rom fallback spline over GPS waypoints */
function buildCatmullRomCoords(
  waypoints: GpsWaypoint[],
  subdivisions = 22
): [number, number][] {
  const pts = waypoints.map((w) => w.coords);
  if (pts.length < 2) return pts;
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < subdivisions; s++) {
      const t = s / subdivisions;
      const t2 = t * t;
      const t3 = t2 * t;
      const lng =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const lat =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([lng, lat]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Fetch real road-snapped route from OSRM (2.5s timeout) with Catmull-Rom fallback */
async function fetchRoadGeometry(
  waypoints: GpsWaypoint[]
): Promise<[number, number][]> {
  const coordsStr = waypoints.map((w) => `${w.coords[0]},${w.coords[1]}`).join(';');
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`,
      { signal: controller.signal }
    );
    if (!res.ok) throw new Error(`OSRM ${res.status}`);
    const data = (await res.json()) as {
      routes?: { geometry?: { coordinates?: [number, number][] } }[];
    };
    const coords = data?.routes?.[0]?.geometry?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
      return coords;
    }
  } catch {
    // Fallback cleanly to smoothed GPS highway spline
  } finally {
    window.clearTimeout(timer);
  }
  return buildCatmullRomCoords(waypoints);
}

/** Build inline MapLibre raster style (Esri ArcGIS REST tiles — zero API key, zero watermark) */
function buildMapStyle(mode: MapLayerMode, isLight: boolean): StyleSpecification {
  if (mode === 'satellite') {
    return {
      version: 8,
      sources: {
        'esri-sat': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 18,
          attribution: 'Esri World Imagery',
        },
        'esri-labels': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 18,
        },
      },
      layers: [
        { id: 'esri-sat-layer', type: 'raster', source: 'esri-sat' },
        { id: 'esri-labels-layer', type: 'raster', source: 'esri-labels' },
      ],
    };
  }

  if (isLight) {
    return {
      version: 8,
      sources: {
        'esri-street': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 18,
          attribution: 'Esri World Street Map',
        },
      },
      layers: [{ id: 'esri-street-layer', type: 'raster', source: 'esri-street' }],
    };
  }

  return {
    version: 8,
    sources: {
      'esri-dark-base': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 16,
        attribution: 'Esri Dark Gray Canvas',
      },
      'esri-dark-ref': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 16,
      },
    },
    layers: [
      { id: 'esri-dark-base-layer', type: 'raster', source: 'esri-dark-base' },
      { id: 'esri-dark-ref-layer', type: 'raster', source: 'esri-dark-ref' },
    ],
  };
}

/** Create custom 2.5D Force Urbania SVG Marker DOM element (facing North = 0 deg) */
function createUrbaniaMarkerElement(): HTMLDivElement {
  const el = document.createElement('div');
  el.style.width = '48px';
  el.style.height = '48px';
  el.style.pointerEvents = 'none';
  el.innerHTML = `
    <svg viewBox="0 0 48 48" width="48" height="48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="uBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="65%" stop-color="#F7F3EA"/>
          <stop offset="100%" stop-color="#E5D3A3"/>
        </linearGradient>
        <radialGradient id="uBeam" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(254, 240, 138, 0.85)"/>
          <stop offset="100%" stop-color="rgba(254, 240, 138, 0)"/>
        </radialGradient>
      </defs>
      <!-- Ground Shadow -->
      <ellipse cx="24" cy="27" rx="10" ry="17" fill="rgba(0,0,0,0.42)"/>
      <!-- Glowing Headlight Cones (pointing North / Up) -->
      <polygon points="18,10 12,1 36,1 30,10" fill="url(#uBeam)"/>
      <circle cx="19" cy="10" r="1.4" fill="#FEF08A"/>
      <circle cx="29" cy="10" r="1.4" fill="#FEF08A"/>
      <!-- Force Urbania Body (European semi-forward nose) -->
      <path d="M 16 40 L 16 17 Q 16 11 19 9 L 21.5 7.5 L 26.5 7.5 L 29 9 Q 32 11 32 17 L 32 40 Q 32 42 29.5 42 L 18.5 42 Q 16 42 16 40 Z"
            fill="url(#uBody)" stroke="#D4AF37" stroke-width="1.4"/>
      <!-- Panoramic Dark-Tinted Roof & Side Glass -->
      <rect x="18" y="16" width="12" height="22" rx="2.5" fill="#0F1624" stroke="rgba(212,175,55,0.4)" stroke-width="0.6"/>
      <!-- Swept Windshield -->
      <path d="M 18.2 15.5 L 19.6 10.6 L 28.4 10.6 L 29.8 15.5 Z" fill="#14B8A6" fill-opacity="0.88" stroke="#0F1624" stroke-width="0.6"/>
      <!-- Roof AC Pod -->
      <rect x="20.4" y="21.5" width="7.2" height="10.5" rx="2" fill="#F7F3EA" stroke="#D4AF37" stroke-width="0.9"/>
      <line x1="22" y1="24.5" x2="26" y2="24.5" stroke="#94A3B8" stroke-width="0.7"/>
      <line x1="22" y1="27" x2="26" y2="27" stroke="#94A3B8" stroke-width="0.7"/>
      <line x1="22" y1="29.5" x2="26" y2="29.5" stroke="#94A3B8" stroke-width="0.7"/>
    </svg>
  `;
  return el;
}

export function TripRouteBuilder({ onRequestQuote }: TripRouteBuilderProps) {
  const [selectedId, setSelectedId] = useState<string>(DESTINATIONS[0].id);
  const [days, setDays] = useState<number>(3);
  const [seater, setSeater] = useState<SeaterType>('13-Seater Executive');
  const [mapMode, setMapMode] = useState<MapLayerMode>('road');
  const [replayKey, setReplayKey] = useState<number>(0);
  const [isLightTheme, setIsLightTheme] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('light')
      : true
  );

  const [hudState, setHudState] = useState<{
    activeTown: string;
    arrived: boolean;
  }>({
    activeTown: DESTINATIONS[0].gpsWaypoints[0].name,
    arrived: false,
  });

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const vanMarkerRef = useRef<Marker | null>(null);
  const odometerRef = useRef<HTMLDivElement>(null);
  const statusTextRef = useRef<HTMLSpanElement>(null);
  const statusDotRef = useRef<HTMLSpanElement>(null);
  const waypointMarkersRef = useRef<
    { marker: Marker; el: HTMLDivElement; frac: number; name: string }[]
  >([]);
  const routeCoordsRef = useRef<[number, number][]>([]);
  const cumDistancesRef = useRef<number[]>([]);
  const progressRef = useRef<number>(0);

  const route: DestinationRoute =
    DESTINATIONS.find((d) => d.id === selectedId) ?? DESTINATIONS[0];

  // Observe <html> light/dark class changes so MapLibre style updates automatically
  useEffect(() => {
    const root = document.documentElement;
    const obs = new MutationObserver(() => {
      setIsLightTheme(root.classList.contains('light'));
    });
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Initialize MapLibre GL map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    try {
      const map = new MapLibreMap({
        container,
        style: buildMapStyle(mapMode, isLightTheme),
        center: route.gpsWaypoints[0].coords,
        zoom: 9.2,
        pitch: 50,
        bearing: 0,
        scrollZoom: false,
        attributionControl: false,
      });

      mapRef.current = map;

      const ro = new ResizeObserver(() => {
        map.resize();
      });
      ro.observe(container);

      return () => {
        ro.disconnect();
        vanMarkerRef.current?.remove();
        vanMarkerRef.current = null;
        waypointMarkersRef.current.forEach((w) => w.marker.remove());
        waypointMarkersRef.current = [];
        map.remove();
        mapRef.current = null;
      };
    } catch {
      // WebGL unavailable fallback: HUD & telemetry still function cleanly
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync MapLibre style when mapMode or theme changes, and re-attach route layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const ensureRouteLayers = () => {
      const coords = routeCoordsRef.current;
      if (!coords.length) return;

      if (!map.getSource('route-full')) {
        map.addSource('route-full', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: coords },
          },
        });
        map.addLayer({
          id: 'route-full-line',
          type: 'line',
          source: 'route-full',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': isLightTheme && mapMode === 'road' ? '#64748B' : '#94A3B8',
            'line-width': 3,
            'line-opacity': 0.45,
            'line-dasharray': [2, 2],
          },
        });
      }

      if (!map.getSource('route-progress')) {
        map.addSource('route-progress', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: [coords[0], coords[0]] },
          },
        });
        map.addLayer({
          id: 'route-progress-glow',
          type: 'line',
          source: 'route-progress',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#D4AF37',
            'line-width': 10,
            'line-opacity': 0.35,
            'line-blur': 3,
          },
        });
        map.addLayer({
          id: 'route-progress-core',
          type: 'line',
          source: 'route-progress',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#14B8A6',
            'line-width': 4.5,
            'line-opacity': 0.95,
          },
        });
      }
    };

    map.setStyle(buildMapStyle(mapMode, isLightTheme));
    map.once('style.load', ensureRouteLayers);
  }, [mapMode, isLightTheme]);

  // Fetch OSRM / fallback route + run 3D TravelAnimator flight on route or replay change
  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const runRouteAnimation = async () => {
      const rawCoords = await fetchRoadGeometry(route.gpsWaypoints);
      if (cancelled || rawCoords.length < 2) return;

      const coords = resampleCoords(rawCoords, 200);
      routeCoordsRef.current = coords;

      // Cumulative geodesic distances for arc-length interpolation
      const cum: number[] = [0];
      for (let i = 1; i < coords.length; i++) {
        cum.push(cum[i - 1] + haversineKm(coords[i - 1], coords[i]));
      }
      cumDistancesRef.current = cum;
      const totalDist = cum[cum.length - 1] || 1;

      const sampleAtDistance = (targetDist: number): { pos: [number, number]; idx: number } => {
        const d = clamp(targetDist, 0, totalDist);
        let idx = 0;
        while (idx < cum.length - 2 && cum[idx + 1] < d) {
          idx++;
        }
        const segLen = cum[idx + 1] - cum[idx] || 1e-6;
        const localT = clamp((d - cum[idx]) / segLen, 0, 1);
        const a = coords[idx];
        const b = coords[idx + 1];
        return {
          pos: [a[0] + (b[0] - a[0]) * localT, a[1] + (b[1] - a[1]) * localT],
          idx,
        };
      };

      // Closest arc-length fraction for each town waypoint
      const wpFractions = route.gpsWaypoints.map((wp, idx) => {
        if (idx === 0) return 0;
        if (idx === route.gpsWaypoints.length - 1) return 1;
        let bestIdx = 0;
        let bestD = Infinity;
        for (let i = 0; i < coords.length; i++) {
          const d = haversineKm(coords[i], wp.coords);
          if (d < bestD) {
            bestD = d;
            bestIdx = i;
          }
        }
        return cum[bestIdx] / totalDist;
      });

      const map = mapRef.current;

      // Update GeoJSON sources if map style is ready
      const applySources = () => {
        if (!map) return;
        const fullSrc = map.getSource('route-full') as GeoJSONSource | undefined;
        if (fullSrc) {
          fullSrc.setData({
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: coords },
          });
        } else if (map.isStyleLoaded()) {
          map.addSource('route-full', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: coords },
            },
          });
          map.addLayer({
            id: 'route-full-line',
            type: 'line',
            source: 'route-full',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': '#94A3B8',
              'line-width': 3,
              'line-opacity': 0.45,
              'line-dasharray': [2, 2],
            },
          });
          map.addSource('route-progress', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: [coords[0], coords[0]] },
            },
          });
          map.addLayer({
            id: 'route-progress-glow',
            type: 'line',
            source: 'route-progress',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': '#D4AF37',
              'line-width': 10,
              'line-opacity': 0.35,
              'line-blur': 3,
            },
          });
          map.addLayer({
            id: 'route-progress-core',
            type: 'line',
            source: 'route-progress',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': '#14B8A6',
              'line-width': 4.5,
              'line-opacity': 0.95,
            },
          });
        }
      };

      if (map) {
        if (map.isStyleLoaded()) applySources();
        else map.once('style.load', applySources);

        // Rebuild waypoint markers
        waypointMarkersRef.current.forEach((w) => w.marker.remove());
        waypointMarkersRef.current = route.gpsWaypoints.map((wp, idx) => {
          const el = document.createElement('div');
          el.className = 'flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-md transition-all duration-300 border';
          el.style.backgroundColor = 'rgba(7, 11, 18, 0.85)';
          el.style.color = '#F7F3EA';
          el.style.borderColor = idx === 0 ? 'rgba(20, 184, 166, 0.8)' : 'rgba(255, 255, 255, 0.25)';
          el.style.opacity = idx === 0 ? '1' : '0.65';
          el.innerHTML = `<span style="width:6px;height:6px;border-radius:9999px;background:${idx === 0 ? '#14B8A6' : '#94A3B8'};display:inline-block;"></span><span>${wp.name}</span>`;

          const marker = new Marker({ element: el, anchor: 'bottom' })
            .setLngLat(wp.coords)
            .addTo(map);

          return { marker, el, frac: wpFractions[idx], name: wp.name };
        });

        // Create or reset Force Urbania marker
        if (!vanMarkerRef.current) {
          vanMarkerRef.current = new Marker({
            element: createUrbaniaMarkerElement(),
            rotationAlignment: 'map',
            pitchAlignment: 'map',
          })
            .setLngLat(coords[0])
            .addTo(map);
        } else {
          vanMarkerRef.current.setLngLat(coords[0]);
        }
      }

      const sliceRouteAtProgress = (p: number) => {
        const targetDist = clamp(p, 0, 1) * totalDist;
        const { pos, idx } = sampleAtDistance(targetDist);
        const lookDist = Math.min(totalDist, targetDist + 6);
        const { pos: lookPos } = sampleAtDistance(lookDist);
        const targetBearing =
          lookDist > targetDist + 0.05
            ? computeBearing(pos, lookPos)
            : computeBearing(coords[Math.max(0, idx - 2)], pos);
        const sliced = coords.slice(0, idx + 1);
        sliced.push(pos);
        return { pos, targetBearing, sliced };
      };

      // Compute full route bounds for arrival overview
      const bounds = new LngLatBounds(coords[0], coords[0]);
      coords.forEach((c) => bounds.extend(c));

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        progressRef.current = 1;
        const end = coords[coords.length - 1];
        const prev = coords[Math.max(0, coords.length - 3)];
        const endBearing = computeBearing(prev, end);
        if (map) {
          const progSrc = map.getSource('route-progress') as GeoJSONSource | undefined;
          progSrc?.setData({
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: coords },
          });
          vanMarkerRef.current?.setLngLat(end).setRotation(endBearing);
          waypointMarkersRef.current.forEach((w) => {
            w.el.style.opacity = '1';
            w.el.style.borderColor = 'rgba(212, 175, 55, 0.85)';
          });
          map.fitBounds(bounds, {
            padding: { top: 44, bottom: 52, left: 36, right: 36 },
            pitch: 22,
            bearing: 0,
            duration: 0,
          });
        }
        if (odometerRef.current) {
          odometerRef.current.textContent = `${route.distanceKm} km / ${route.distanceKm} km`;
        }
        setHudState({
          activeTown: route.gpsWaypoints[route.gpsWaypoints.length - 1].name,
          arrived: true,
        });
        return;
      }

      // Start calmer 3D TravelAnimator flight (duration 8000ms, easeInOutSine, zoom 9.8, pitch 52)
      const { pos: initLookPos } = sampleAtDistance(Math.min(totalDist, 6));
      const initialBearing = computeBearing(coords[0], initLookPos);
      let vanBearing = initialBearing;
      let camBearing = initialBearing;
      let camCenter: [number, number] = coords[0];
      let fittedArrival = false;
      let lastTown = route.gpsWaypoints[0].name;
      let lastArrived = false;

      if (odometerRef.current) {
        odometerRef.current.textContent = `0 km / ${route.distanceKm} km`;
      }
      if (statusTextRef.current) {
        statusTextRef.current.textContent = `Passing: ${lastTown}`;
      }
      setHudState({
        activeTown: lastTown,
        arrived: false,
      });

      if (map) {
        map.jumpTo({
          center: coords[0],
          zoom: 9.8,
          pitch: 52,
          bearing: initialBearing,
        });
        vanMarkerRef.current?.setLngLat(coords[0]).setRotation(initialBearing);
      }

      const duration = 8000;
      const startTime = performance.now();
      let lastNow = startTime;

      const step = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;

        const raw = clamp((now - startTime) / duration, 0, 1);
        // Calm easeInOutSine
        const p = -(Math.cos(Math.PI * raw) - 1) / 2;
        progressRef.current = p;

        const { pos, targetBearing, sliced } = sliceRouteAtProgress(p);

        // Frame-rate independent exponential smoothing
        const vanAlpha = 1 - Math.exp(-7.5 * dt);
        const camBearAlpha = 1 - Math.exp(-3.2 * dt);
        const camPosAlpha = 1 - Math.exp(-5.0 * dt);

        vanBearing = lerpAngle(vanBearing, targetBearing, vanAlpha);

        if (map) {
          const progSrc = map.getSource('route-progress') as GeoJSONSource | undefined;
          progSrc?.setData({
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: sliced },
          });

          // Highlight passed town pins
          waypointMarkersRef.current.forEach((w, idx) => {
            const reached = p >= w.frac - 0.015;
            w.el.style.opacity = reached ? '1' : '0.6';
            w.el.style.borderColor = reached
              ? idx === 0
                ? 'rgba(20, 184, 166, 0.9)'
                : 'rgba(212, 175, 55, 0.9)'
              : 'rgba(255, 255, 255, 0.25)';
            const dot = w.el.firstElementChild as HTMLElement | null;
            if (dot) {
              dot.style.background = reached
                ? idx === 0
                  ? '#14B8A6'
                  : '#F3D578'
                : '#94A3B8';
            }
          });

          // Call map.jumpTo BEFORE marker update so DOM marker never lags 1 frame behind WebGL map
          if (p < 0.88) {
            camBearing = lerpAngle(camBearing, targetBearing, camBearAlpha);
            camCenter = [
              camCenter[0] + (pos[0] - camCenter[0]) * camPosAlpha,
              camCenter[1] + (pos[1] - camCenter[1]) * camPosAlpha,
            ];
            map.jumpTo({
              center: camCenter,
              zoom: 9.8,
              pitch: 52,
              bearing: camBearing,
            });
          } else if (!fittedArrival) {
            fittedArrival = true;
            map.fitBounds(bounds, {
              padding: { top: 48, bottom: 56, left: 38, right: 38 },
              pitch: 22,
              bearing: 0,
              duration: 1400,
            });
          }

          vanMarkerRef.current?.setLngLat(pos).setRotation(vanBearing);
        }

        // Update odometer via DOM ref (zero React re-render per frame)
        if (odometerRef.current) {
          const km = Math.round(p * route.distanceKm);
          odometerRef.current.textContent = `${km} km / ${route.distanceKm} km`;
        }

        // Update town/arrival status only when it changes
        let currentTown = route.gpsWaypoints[0].name;
        for (let i = 0; i < route.gpsWaypoints.length; i++) {
          if (p >= wpFractions[i] - 0.02) {
            currentTown = route.gpsWaypoints[i].name;
          }
        }
        const isArrived = raw >= 0.985;
        if (currentTown !== lastTown || isArrived !== lastArrived) {
          lastTown = currentTown;
          lastArrived = isArrived;
          if (statusTextRef.current) {
            statusTextRef.current.textContent = isArrived
              ? `Arrived: ${currentTown}`
              : `Passing: ${currentTown}`;
          }
          if (statusDotRef.current) {
            statusDotRef.current.className = `h-2 w-2 shrink-0 rounded-full ${
              isArrived ? 'bg-[#F3D578]' : 'bg-[#14B8A6] animate-pulse'
            }`;
          }
          setHudState({
            activeTown: currentTown,
            arrived: isArrived,
          });
        }

        if (raw < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    runRouteAnimation();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [selectedId, replayKey, route.gpsWaypoints]);

  return (
    <section
      id="trip-builder"
      className="reveal-section border-b border-[var(--border-subtle)] bg-[var(--bg-page)] py-12 sm:py-24 transition-colors duration-250"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-item max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
            NAMAKKAL TRIP &amp; ROUTE BUILDER
          </div>
          <h2 className="mt-2 font-editorial text-3xl sm:text-5xl font-semibold text-[var(--text-primary)]">
            Craft Your <span className="italic text-[var(--gold-bright)]">Departure</span>{' '}
            from Namakkal
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Select your destination, trip duration, and Force Urbania coach to
            fly along the real South India highway corridor and get an instant WhatsApp quote.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="reveal-item lg:col-span-6 space-y-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-8 shadow-xl light-card-shadow">
            {/* 1. Destination Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold-bright)] mb-3">
                1. Choose Destination from Namakkal
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {DESTINATIONS.map((dest) => {
                  const active = dest.id === selectedId;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => setSelectedId(dest.id)}
                      className={`text-left rounded-2xl border p-3 sm:p-3.5 transition-all ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37]/18 shadow-md'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#D4AF37]/45'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {dest.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {dest.region} · ~{dest.distanceKm} km
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Duration (1-5 Days) */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold-bright)] mb-3">
                2. Trip Duration ({days} {days === 1 ? 'Day' : 'Days'})
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((d) => {
                  const active = days === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`rounded-xl border py-2.5 text-xs font-bold transition-all tabular-nums ${
                        active
                          ? 'border-[#14B8A6] bg-[#14B8A6]/20 text-[var(--teal-accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#14B8A6]/40'
                      }`}
                    >
                      {d}D
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Seater */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold-bright)] mb-3">
                3. Force Urbania Coach
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['13-Seater Executive', '17-Seater Group'] as const).map((opt) => {
                  const active = seater === opt;
                  const shortLabel = opt.startsWith('13') ? '13-Seater' : '17-Seater';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSeater(opt)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-3 px-2.5 text-xs font-semibold whitespace-nowrap transition-all ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#070B12]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      <span className="sm:hidden">{shortLabel}</span>
                      <span className="hidden sm:inline">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Real-Map 3D TravelAnimator (MapLibre GL + OSRM + Force Urbania) */}
          <div className="reveal-item lg:col-span-6 flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-xl light-card-shadow">
            <div>
              <div className="relative h-[300px] sm:h-[380px] lg:h-[430px] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#070B12]">
                {/* MapLibre GL WebGL Canvas */}
                <div ref={mapContainerRef} className="h-full w-full" />

                {/* Top HUD Row: Passing Town + Map/Satellite Toggle (non-overlapping at 320px) */}
                <div className="pointer-events-none absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-1.5">
                  <div className="min-w-0 inline-flex items-center gap-1.5 rounded-full border border-[#14B8A6]/45 bg-[#070B12]/80 px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#F7F3EA] backdrop-blur-md shadow-lg">
                    <span
                      ref={statusDotRef}
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        hudState.arrived ? 'bg-[#F3D578]' : 'bg-[#14B8A6] animate-pulse'
                      }`}
                    />
                    <span ref={statusTextRef} className="truncate">
                      {hudState.arrived
                        ? `Arrived: ${hudState.activeTown}`
                        : `Passing: ${hudState.activeTown}`}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setMapMode((m) => (m === 'road' ? 'satellite' : 'road'))
                    }
                    aria-label={`Switch to ${mapMode === 'road' ? 'Satellite' : 'Road'} view`}
                    className="pointer-events-auto shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#070B12]/80 px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-[#F3D578] backdrop-blur-md shadow-lg hover:bg-[#D4AF37] hover:text-[#070B12] transition-colors whitespace-nowrap"
                  >
                    <Layers className="h-3 w-3 shrink-0" />
                    <span>{mapMode === 'road' ? 'Satellite' : 'Road Map'}</span>
                  </button>
                </div>

                {/* Bottom-Left: Live KM Odometer (updated via DOM ref for 0 React re-renders) */}
                <div
                  ref={odometerRef}
                  className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full border border-[#D4AF37]/45 bg-[#070B12]/85 px-3 py-1 text-[10px] sm:text-[11px] font-bold text-[#F3D578] backdrop-blur-md shadow-lg tabular-nums"
                >
                  0 km / {route.distanceKm} km
                </div>

                {/* Bottom-Right: Replay Route Button */}
                <button
                  type="button"
                  onClick={() => setReplayKey((k) => k + 1)}
                  aria-label="Replay Route"
                  className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#F7F3EA]/25 bg-[#070B12]/85 px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-[#F7F3EA] backdrop-blur-md shadow-lg hover:border-[#D4AF37] hover:text-[#F3D578] transition-colors"
                >
                  <RotateCcw className="h-3 w-3 shrink-0" />
                  <span>Replay Route</span>
                </button>
              </div>

              {/* Compact Non-Wrapping Telemetry Tiles */}
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 sm:p-3.5">
                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-subtle)] whitespace-nowrap">
                    <Navigation className="h-3 w-3 text-[#14B8A6] shrink-0" />
                    <span className="sm:hidden">Dist.</span>
                    <span className="hidden sm:inline">Distance</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-lg font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    ~{route.distanceKm} km
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 sm:p-3.5">
                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-subtle)] whitespace-nowrap">
                    <Clock className="h-3 w-3 text-[#D4AF37] shrink-0" />
                    <span className="sm:hidden">Drive</span>
                    <span className="hidden sm:inline">Drive Time</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-lg font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    {route.shortDriveTime}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 sm:p-3.5">
                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-subtle)] whitespace-nowrap">
                    <MapPin className="h-3 w-3 text-[var(--gold-bright)] shrink-0" />
                    <span className="sm:hidden">Days</span>
                    <span className="hidden sm:inline">Duration</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-lg font-bold text-[var(--gold-bright)] tabular-nums whitespace-nowrap">
                    {days} {days === 1 ? 'Day' : 'Days'}
                  </div>
                </div>
              </div>

              {/* Top 4 Must-Visit Spots */}
              <div className="mt-5">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-subtle)] mb-2.5">
                  Top 4 Must-Visit Spots · {route.name}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {route.highlights.map((spot) => (
                    <div
                      key={spot}
                      className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                      <span>{spot}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRequestQuote({
                  destination: route.name,
                  days,
                  seater,
                })
              }
              className="gold-shimmer-btn mt-6 w-full rounded-2xl py-3.5 px-6 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xl transition-transform hover:scale-[1.01]"
            >
              Get Instant WhatsApp Quote
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
