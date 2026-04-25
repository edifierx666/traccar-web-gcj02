import { useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import { map } from './core/MapView';
import { displayCoordinate, displayCoordinates } from './core/displayCoordinate';

const MapCamera = ({ latitude, longitude, positions, coordinates }) => {
  useEffect(() => {
    if (coordinates || positions) {
      const coords = coordinates || displayCoordinates(positions);
      if (coords.length) {
        const bounds = coords.reduce(
          (bounds, item) => bounds.extend(item),
          new maplibregl.LngLatBounds(coords[0], coords[0]),
        );
        const canvas = map.getCanvas();
        map.fitBounds(bounds, {
          padding: Math.min(canvas.width, canvas.height) * 0.1,
          duration: 0,
        });
      }
    } else {
      const coordinate = displayCoordinate({ latitude, longitude });
      map.jumpTo({
        center: [coordinate.longitude, coordinate.latitude],
        zoom: Math.max(map.getZoom(), 10),
      });
    }
  }, [latitude, longitude, positions, coordinates]);

  return null;
};

export default MapCamera;
