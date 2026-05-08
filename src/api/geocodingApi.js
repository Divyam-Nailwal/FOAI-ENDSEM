import axios from 'axios';

/**
 * Reverse geocode coordinates to a location name.
 */
export async function reverseGeocode(lat, lon) {
  try {
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse`, {
        params: {
          format: 'json',
          lat,
          lon,
          zoom: 5,
        },
        headers: {
          'Accept-Language': 'en',
        },
      }
    );

    const data = response.data;

    if (data.error) {
      return { display: 'Over the Ocean 🌊', city: null, country: null };
    }

    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.county ||
      data.address?.state ||
      null;

    const country = data.address?.country || null;
    const ocean = data.namedetails?.name || data.display_name || null;

    if (city && country) {
      return { display: `${city}, ${country}`, city, country };
    }

    if (country) {
      return { display: country, city: null, country };
    }

    if (ocean) {
      return { display: ocean, city: null, country: null };
    }

    return { display: 'Unknown Location', city: null, country: null };
  } catch {
    return { display: 'Location unavailable', city: null, country: null };
  }
}
