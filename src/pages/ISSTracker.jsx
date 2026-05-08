import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Satellite,
  RefreshCw,
  MapPin,
  Gauge,
  Users,
  Radio,
  Navigation,
} from 'lucide-react';
import { useISS } from '../hooks/useISS';
import { useAstros } from '../hooks/useAstros';
import StatCard from '../components/StatCard';
import AstronautList from '../components/AstronautList';
import SpeedChart from '../charts/SpeedChart';
import { MapSkeleton, StatSkeleton } from '../components/LoadingSkeleton';
import ErrorFallback from '../components/ErrorFallback';
import { formatSpeed, formatCoord } from '../utils/formatters';

// Custom ISS Icon
const issIcon = L.divIcon({
  className: 'iss-marker',
  html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 7 9 3 5 7l4 4"/><path d="m17 11 4 4-4 4-4-4"/><path d="m8 12 4 4 6-6-4-4Z"/><path d="m16 8 3-3"/><path d="M9 21a6 6 0 0 0-6-6"/></svg>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

// Component to recenter map smoothly
function MapRecenter({ lat, lon }) {
  const map = useMap();
  useMemo(() => {
    if (lat && lon) {
      map.flyTo([parseFloat(lat), parseFloat(lon)], map.getZoom(), {
        duration: 1.5,
      });
    }
  }, [lat, lon, map]);
  return null;
}

export default function ISSTracker() {
  const {
    issPosition,
    issHistory,
    issSpeed,
    locationName,
    issLoading,
    issError,
    refresh,
  } = useISS();

  const { astronauts, astronautsLoading } = useAstros();

  const latestSpeed = issSpeed.length > 0 ? issSpeed[issSpeed.length - 1].speed : 0;

  // Build path coordinates
  const pathPositions = issHistory
    .filter((p) => p.latitude && p.longitude)
    .map((p) => [parseFloat(p.latitude), parseFloat(p.longitude)]);

  const currentLat = issPosition ? parseFloat(issPosition.latitude) : 0;
  const currentLon = issPosition ? parseFloat(issPosition.longitude) : 0;

  if (issError && !issPosition) {
    return (
      <div className="max-w-lg mx-auto mt-20">
        <ErrorFallback error={issError} onRetry={refresh} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            <span className="gradient-text">ISS Tracker</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Live tracking · Updates every 15 seconds
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={issLoading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 transition-all text-sm font-medium disabled:opacity-50 w-fit"
          id="iss-refresh"
        >
          <RefreshCw size={16} className={issLoading ? 'animate-spin' : ''} />
          Refresh Position
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {issLoading && !issPosition ? (
          Array.from({ length: 5 }).map((_, i) => <StatSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              icon={MapPin}
              label="Latitude"
              value={formatCoord(issPosition?.latitude, 'lat')}
              color="primary"
              delay={0}
            />
            <StatCard
              icon={MapPin}
              label="Longitude"
              value={formatCoord(issPosition?.longitude, 'lon')}
              color="cyan"
              delay={0.05}
            />
            <StatCard
              icon={Gauge}
              label="Speed"
              value={`${formatSpeed(latestSpeed)} km/h`}
              color="green"
              delay={0.1}
            />
            <StatCard
              icon={Navigation}
              label="Tracked Points"
              value={issHistory.length}
              subtitle="Max 15 stored"
              color="amber"
              delay={0.15}
            />
            <StatCard
              icon={Users}
              label="Crew"
              value={astronauts.length}
              color="purple"
              delay={0.2}
            />
          </>
        )}
      </div>

      {/* Location */}
      {locationName && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center">
            <Radio size={18} className="text-accent-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Currently Above
            </p>
            <p className="text-base font-semibold">
              {locationName.display || 'Calculating...'}
            </p>
          </div>
        </motion.div>
      )}

      {/* Map + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-2 glass-card rounded-2xl overflow-hidden"
        >
          {issPosition ? (
            <MapContainer
              center={[currentLat, currentLon]}
              zoom={3}
              className="h-[400px] lg:h-[500px] w-full"
              scrollWheelZoom={true}
              zoomControl={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />

              <MapRecenter lat={issPosition.latitude} lon={issPosition.longitude} />

              {/* ISS Marker */}
              <Marker position={[currentLat, currentLon]} icon={issIcon}>
                <Popup>
                  <div className="text-center p-1">
                    <strong className="text-primary-600">🛰️ ISS Position</strong>
                    <br />
                    <span className="text-xs">
                      {formatCoord(issPosition.latitude, 'lat')}, {formatCoord(issPosition.longitude, 'lon')}
                    </span>
                    <br />
                    <span className="text-xs text-gray-500">
                      Speed: {formatSpeed(latestSpeed)} km/h
                    </span>
                  </div>
                </Popup>
              </Marker>

              {/* Trajectory Path */}
              {pathPositions.length >= 2 && (
                <Polyline
                  positions={pathPositions}
                  pathOptions={{
                    color: '#6366f1',
                    weight: 2,
                    opacity: 0.7,
                    dashArray: '8 4',
                  }}
                />
              )}
            </MapContainer>
          ) : (
            <MapSkeleton />
          )}
        </motion.div>

        {/* Sidebar: Astronauts */}
        <div className="lg:col-span-1 space-y-4">
          <AstronautList astronauts={astronauts} loading={astronautsLoading} />
        </div>
      </div>

      {/* Speed Chart */}
      <SpeedChart speedData={issSpeed} />
    </div>
  );
}
