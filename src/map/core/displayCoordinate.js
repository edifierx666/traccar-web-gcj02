const gcj02MapStyles = new Set(['autoNavi']);

const transformLatitude = (x, y) => {
  let result = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  result += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
  result += (20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin((y / 3.0) * Math.PI)) * 2.0 / 3.0;
  result += (160.0 * Math.sin((y / 12.0) * Math.PI) + 320.0 * Math.sin((y * Math.PI) / 30.0)) * 2.0 / 3.0;
  return result;
};

const transformLongitude = (x, y) => {
  let result = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  result += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
  result += (20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin((x / 3.0) * Math.PI)) * 2.0 / 3.0;
  result += (150.0 * Math.sin((x / 12.0) * Math.PI) + 300.0 * Math.sin((x / 30.0) * Math.PI)) * 2.0 / 3.0;
  return result;
};

const outOfChina = (latitude, longitude) => (
  longitude < 72.004 || longitude > 137.8347 || latitude < 0.8293 || latitude > 55.8271
);

const wgs84ToGcj02 = (latitude, longitude) => {
  if (outOfChina(latitude, longitude)) {
    return { latitude, longitude };
  }

  const axis = 6378245.0;
  const eccentricity = 0.00669342162296594323;
  let deltaLatitude = transformLatitude(longitude - 105.0, latitude - 35.0);
  let deltaLongitude = transformLongitude(longitude - 105.0, latitude - 35.0);
  const radianLatitude = (latitude / 180.0) * Math.PI;
  let magic = Math.sin(radianLatitude);
  magic = 1 - eccentricity * magic * magic;
  const sqrtMagic = Math.sqrt(magic);

  deltaLatitude = (deltaLatitude * 180.0) / (((axis * (1 - eccentricity)) / (magic * sqrtMagic)) * Math.PI);
  deltaLongitude = (deltaLongitude * 180.0) / ((axis / sqrtMagic) * Math.cos(radianLatitude) * Math.PI);

  return {
    latitude: latitude + deltaLatitude,
    longitude: longitude + deltaLongitude,
  };
};

export const usesGcj02Display = () => {
  const selectedMapStyle = localStorage.getItem('selectedMapStyle');
  return gcj02MapStyles.has(selectedMapStyle ? JSON.parse(selectedMapStyle) : 'locationIqStreets');
};

export const displayCoordinate = ({ latitude, longitude }) => (
  usesGcj02Display() ? wgs84ToGcj02(latitude, longitude) : { latitude, longitude }
);

export const displayCoordinates = (positions) => positions.map((position) => {
  const coordinate = displayCoordinate(position);
  return [coordinate.longitude, coordinate.latitude];
});
