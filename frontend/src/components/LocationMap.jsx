import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import axios from '../services/api';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component to handle map clicks for marking unsafe areas
function MapClickHandler({ onMapClick, canMarkUnsafe }) {
  useMapEvents({
    click: (e) => {
      if (canMarkUnsafe) {
        onMapClick(e.latlng);
      }
    },
  });
  return null;
}

function LocationMap({ userId, userRole, canMarkUnsafe = false }) {
  const [locations, setLocations] = useState([]);
  const [unsafeAreas, setUnsafeAreas] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [sharingLocation, setSharingLocation] = useState(false);
  const [showUnsafeForm, setShowUnsafeForm] = useState(false);
  const [clickedPosition, setClickedPosition] = useState(null);
  const [unsafeForm, setUnsafeForm] = useState({ description: '', severity: 'medium' });

  useEffect(() => {
    fetchLocations();
    fetchUnsafeAreas();
  }, [userId]);

  const fetchLocations = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/locations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLocations(res.data.locations || []);
    } catch (err) {
      console.error('Error fetching locations:', err);
      setLocations([]);
    }
  };

  const fetchUnsafeAreas = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/unsafe-areas', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUnsafeAreas(res.data.unsafeAreas || []);
    } catch (err) {
      console.error('Error fetching unsafe areas:', err);
      setUnsafeAreas([]);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to get your location. Please enable location permissions.');
      }
    );
  };

  const shareLocation = async () => {
    if (!currentLocation) {
      getCurrentLocation();
      return;
    }

    setSharingLocation(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/locations', {
        latitude: currentLocation.lat,
        longitude: currentLocation.lng
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Location shared successfully!');
      fetchLocations();
    } catch (err) {
      console.error('Error sharing location:', err);
      alert('Failed to share location');
    } finally {
      setSharingLocation(false);
    }
  };

  const handleMapClick = (latlng) => {
    setClickedPosition(latlng);
    setShowUnsafeForm(true);
  };

  const markUnsafeArea = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/unsafe-areas', {
        latitude: clickedPosition.lat,
        longitude: clickedPosition.lng,
        description: unsafeForm.description,
        severity: unsafeForm.severity,
        radius: 100
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Unsafe area marked successfully!');
      setShowUnsafeForm(false);
      setUnsafeForm({ description: '', severity: 'medium' });
      setClickedPosition(null);
      fetchUnsafeAreas();
    } catch (err) {
      console.error('Error marking unsafe area:', err);
      alert('Failed to mark unsafe area');
    }
  };

  const getCenter = () => {
    if (currentLocation) return [currentLocation.lat, currentLocation.lng];
    if (locations.length > 0) return [locations[0].latitude, locations[0].longitude];
    return [28.6139, 77.2090]; // Default: New Delhi
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#f44336';
      case 'medium': return '#ff9800';
      case 'low': return '#ffeb3b';
      default: return '#ff9800';
    }
  };

  return (
    <div style={{
      borderRadius: '12px',
      overflow: 'hidden',
      border: '1px solid rgba(255, 255, 255, 0.18)',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
      animation: 'fadeIn 0.6s ease-out',
      position: 'relative'
    }}>
      <div style={{
        padding: '1rem',
        background: 'rgba(110, 72, 170, 0.1)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.18)',
        display: 'flex',
        gap: '0.5rem',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={getCurrentLocation}
          className="btn"
          style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          📍 Get My Location
        </button>
        <button
          onClick={shareLocation}
          className="btn"
          style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
          disabled={!currentLocation || sharingLocation}
        >
          {sharingLocation ? 'Sharing...' : '📤 Share Location'}
        </button>
        {canMarkUnsafe && (
          <button
            onClick={() => setShowUnsafeForm(!showUnsafeForm)}
            className="btn-secondary"
            style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
          >
            ⚠️ Mark Unsafe Area
          </button>
        )}
      </div>

      {showUnsafeForm && clickedPosition && (
        <div style={{
          padding: '1rem',
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.18)'
        }}>
          <form onSubmit={markUnsafeArea}>
            <input
              type="text"
              placeholder="Description (optional)"
              value={unsafeForm.description}
              onChange={(e) => setUnsafeForm({ ...unsafeForm, description: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                marginBottom: '0.5rem',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                background: 'rgba(255, 255, 255, 0.3)'
              }}
            />
            <select
              value={unsafeForm.severity}
              onChange={(e) => setUnsafeForm({ ...unsafeForm, severity: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                marginBottom: '0.5rem',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                background: 'rgba(255, 255, 255, 0.3)'
              }}
            >
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
            </select>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn" style={{ flex: 1, padding: '0.5rem' }}>
                Mark Area
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnsafeForm(false);
                  setClickedPosition(null);
                }}
                className="btn-secondary"
                style={{ flex: 1, padding: '0.5rem' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <MapContainer center={getCenter()} zoom={13} style={{ height: '400px', width: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapClickHandler onMapClick={handleMapClick} canMarkUnsafe={canMarkUnsafe && showUnsafeForm} />
        
        {/* Current Location */}
        {currentLocation && (
          <Marker position={[currentLocation.lat, currentLocation.lng]}>
            <Popup>📍 Your Current Location</Popup>
          </Marker>
        )}

        {/* Location History */}
        {locations.map((loc, i) => (
          <Marker key={i} position={[loc.latitude, loc.longitude]}>
            <Popup>
              📍 Location<br />
              {new Date(loc.timestamp).toLocaleString()}
            </Popup>
          </Marker>
        ))}

        {/* Unsafe Areas */}
        {unsafeAreas.map((area, i) => (
          <div key={i}>
            <Circle
              center={[area.latitude, area.longitude]}
              radius={area.radius || 100}
              pathOptions={{
                color: getSeverityColor(area.severity),
                fillColor: getSeverityColor(area.severity),
                fillOpacity: 0.3
              }}
            />
            <Marker position={[area.latitude, area.longitude]}>
              <Popup>
                ⚠️ Unsafe Area ({area.severity})<br />
                {area.description || 'No description'}<br />
                Reported: {new Date(area.timestamp).toLocaleString()}
              </Popup>
            </Marker>
          </div>
        ))}
      </MapContainer>
    </div>
  );
}

export default LocationMap;