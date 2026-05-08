import axios from 'axios';

const ISS_POSITION_URL = 'http://api.open-notify.org/iss-now.json';
const ASTROS_URL = 'http://api.open-notify.org/astros.json';

/**
 * Fetch current ISS position.
 */
export async function fetchISSPosition() {
  const response = await axios.get(ISS_POSITION_URL);
  if (response.data.message !== 'success') {
    throw new Error('Failed to fetch ISS position');
  }
  return {
    latitude: response.data.iss_position.latitude,
    longitude: response.data.iss_position.longitude,
    timestamp: response.data.timestamp * 1000,
  };
}

/**
 * Fetch people currently in space.
 */
export async function fetchAstronauts() {
  const response = await axios.get(ASTROS_URL);
  if (response.data.message !== 'success') {
    throw new Error('Failed to fetch astronaut data');
  }
  return {
    number: response.data.number,
    people: response.data.people,
  };
}
