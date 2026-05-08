import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BarChart3 } from 'lucide-react';
import { useISS } from '../hooks/useISS';
import { useNews } from '../hooks/useNews';
import SpeedChart from '../charts/SpeedChart';
import NewsDistributionChart from '../charts/NewsDistributionChart';
import { formatCoord, formatSpeed } from '../utils/formatters';

const issIcon = L.divIcon({
  className: 'iss-marker',
  html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 7 9 3 5 7l4 4"/><path d="m17 11 4 4-4 4-4-4"/><path d="m8 12 4 4 6-6-4-4Z"/><path d="m16 8 3-3"/><path d="M9 21a6 6 0 0 0-6-6"/></svg>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

export default function ChartsPage() {
  const { issPosition, issHistory, issSpeed } = useISS();
  const { articles, loadNews } = useNews();

  useEffect(() => {
    loadNews('all');
  }, [loadNews]);

  const currentLat = issPosition ? parseFloat(issPosition.latitude) : 0;
  const currentLon = issPosition ? parseFloat(issPosition.longitude) : 0;
  const latestSpeed = issSpeed.length > 0 ? issSpeed[issSpeed.length - 1].speed : 0;

  const pathPositions = issHistory
    .filter((p) => p.latitude && p.longitude)
    .map((p) => [parseFloat(p.latitude), parseFloat(p.longitude)]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold">
          <span className="gradient-text">Analytics Hub</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Interactive charts and visualizations
        </p>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Speed Chart */}
        <SpeedChart speedData={issSpeed} />

        {/* News Distribution */}
        <NewsDistributionChart articles={articles} />
      </div>

      {/* Interactive Map */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card rounded-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <BarChart3 size={18} className="text-primary-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
            Interactive ISS Map
          </h3>
        </div>

        {issPosition ? (
          <MapContainer
            center={[currentLat, currentLon]}
            zoom={3}
            className="h-[400px] lg:h-[500px] w-full"
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            <Marker position={[currentLat, currentLon]} icon={issIcon}>
              <Popup>
                <div className="text-center p-1">
                  <strong>🛰️ ISS</strong><br />
                  <span className="text-xs">
                    {formatCoord(issPosition.latitude, 'lat')}, {formatCoord(issPosition.longitude, 'lon')}
                  </span><br />
                  <span className="text-xs text-gray-500">
                    Speed: {formatSpeed(latestSpeed)} km/h
                  </span>
                </div>
              </Popup>
            </Marker>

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
          <div className="h-[400px] flex items-center justify-center text-gray-500 text-sm">
            Loading map data...
          </div>
        )}
      </motion.div>
    </div>
  );
}
