const EARTH_RADIUS_KM = 6371;

/**
 * Calculate distance between two lat/lon points using Haversine formula.
 * @returns distance in kilometers
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Calculate speed in km/h between two timestamped positions.
 */
export function calculateSpeed(pos1, pos2) {
  if (!pos1 || !pos2) return 0;

  const distance = haversineDistance(
    parseFloat(pos1.latitude),
    parseFloat(pos1.longitude),
    parseFloat(pos2.latitude),
    parseFloat(pos2.longitude)
  );

  const timeDiffSeconds = (pos2.timestamp - pos1.timestamp) / 1000;

  if (timeDiffSeconds <= 0) return 0;

  return (distance / timeDiffSeconds) * 3600;
}
