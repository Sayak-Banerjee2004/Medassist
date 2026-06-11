import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./Hospitals.css";

const DEFAULT_RADIUS_METERS = 12000;
const MAX_RESULTS = 30;

function buildOverpassQuery(lat, lng, radius = DEFAULT_RADIUS_METERS) {
  return `
    [out:json][timeout:25];
    (
      nwr["amenity"~"^(hospital|clinic)$"](around:${radius},${lat},${lng});
      nwr["healthcare"~"^(hospital|clinic|doctor)$"](around:${radius},${lat},${lng});
      nwr["emergency"="yes"](around:${radius},${lat},${lng});
    );
    out center tags ${MAX_RESULTS};
  `;
}

function formatAddress(tags = {}) {
  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"] || tags["addr:town"] || tags["addr:village"],
    tags["addr:state"],
    tags["addr:postcode"],
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : tags.address || "Address not available";
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const toRadians = (value) => (Number(value) * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
}

function normalizeHospital(element, origin) {
  const tags = element.tags || {};
  const lat = Number(element.lat ?? element.center?.lat);
  const lng = Number(element.lon ?? element.center?.lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  const distanceKm = origin ? calculateDistance(origin.lat, origin.lng, lat, lng) : null;
  const healthcareType = tags.healthcare || tags.amenity || "healthcare";
  const phone = tags.phone || tags["contact:phone"] || tags["contact:mobile"];
  const website = tags.website || tags["contact:website"];

  return {
    id: `${element.type}-${element.id}`,
    name: tags.name || tags.operator || "Unnamed medical facility",
    address: formatAddress(tags),
    lat,
    lng,
    distance: distanceKm,
    phone: phone || "Not available",
    emergency: tags.emergency === "yes" || tags.amenity === "hospital",
    website: website || null,
    type: healthcareType.charAt(0).toUpperCase() + healthcareType.slice(1),
    openingHours: tags.opening_hours || "Not listed",
    source: "OpenStreetMap",
  };
}

async function geocodeLocation(query) {
  const params = new URLSearchParams({
    format: "jsonv2",
    q: query,
    limit: "1",
    addressdetails: "1",
  });

  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);

  if (!response.ok) {
    throw new Error(`Location search failed with status ${response.status}`);
  }

  const results = await response.json();

  if (!results.length) {
    throw new Error("Location not found. Try a more specific city, area, or address.");
  }

  return {
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
    label: results[0].display_name,
  };
}

async function fetchHospitalsFromOverpass(origin) {
  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: new URLSearchParams({
      data: buildOverpassQuery(origin.lat, origin.lng),
    }),
  });

  if (!response.ok) {
    throw new Error(`Hospital lookup failed with status ${response.status}`);
  }

  const data = await response.json();
  const uniqueHospitals = new Map();

  (data.elements || [])
    .map((element) => normalizeHospital(element, origin))
    .filter(Boolean)
    .forEach((hospital) => {
      uniqueHospitals.set(hospital.id, hospital);
    });

  return Array.from(uniqueHospitals.values())
    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
    .slice(0, MAX_RESULTS);
}

export default function Hospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [origin, setOrigin] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const searchTimeoutRef = useRef(null);

  const locationLabel = useMemo(() => {
    if (!origin) {
      return "";
    }

    return origin.label || `${origin.lat.toFixed(4)}, ${origin.lng.toFixed(4)}`;
  }, [origin]);

  const fetchNearbyHospitals = useCallback(async (nextOrigin) => {
    setLoading(true);
    setError("");

    try {
      const nearbyHospitals = await fetchHospitalsFromOverpass(nextOrigin);
      setHospitals(nearbyHospitals);

      if (!nearbyHospitals.length) {
        setError("No hospitals found nearby. Try a larger city or another location.");
      }
    } catch (fetchError) {
      setHospitals([]);
      setError(fetchError.message || "Unable to fetch nearby hospitals.");
    } finally {
      setLoading(false);
    }
  }, []);

  const searchByLocation = useCallback(
    async (query = searchLocation) => {
      const trimmedQuery = query.trim();

      if (!trimmedQuery) {
        setError("Enter a city, area, or address to search.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const nextOrigin = await geocodeLocation(trimmedQuery);
        setOrigin(nextOrigin);
        await fetchNearbyHospitals(nextOrigin);
      } catch (searchError) {
        setHospitals([]);
        setError(searchError.message || "Unable to search this location.");
        setLoading(false);
      }
    },
    [fetchNearbyHospitals, searchLocation]
  );

  const getCurrentLocation = useCallback(() => {
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextOrigin = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          label: "Your current location",
        };

        setOrigin(nextOrigin);
        fetchNearbyHospitals(nextOrigin);
      },
      () => {
        setLoading(false);
        setError("Location permission was denied or unavailable. Search by city instead.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [fetchNearbyHospitals]);

  const handleInputChange = useCallback(
    (event) => {
      const value = event.target.value;
      setSearchLocation(value);
      setError("");

      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      if (value.trim().length >= 3) {
        searchTimeoutRef.current = setTimeout(() => {
          searchByLocation(value);
        }, 1000);
      }
    },
    [searchByLocation]
  );

  const getDirections = (hospital) => {
    const destination = `${hospital.lat},${hospital.lng}`;
    const url = origin
      ? `https://www.google.com/maps/dir/${origin.lat},${origin.lng}/${destination}`
      : `https://www.google.com/maps/search/?api=1&query=${destination}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const callHospital = (phone) => {
    if (!phone || phone === "Not available") {
      return;
    }

    window.open(`tel:${phone.replace(/[^\d+]/g, "")}`);
  };

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="hospitals-wrapper">
      <div className="hospitals-header">
        <h1>Hospital Locator</h1>
        <p>Find nearby hospitals and emergency medical facilities using OpenStreetMap.</p>
      </div>

      <section className="search-section" aria-label="Hospital search">
        <div className="search-controls">
          <input
            type="text"
            placeholder="Enter city, area, or address"
            value={searchLocation}
            onChange={handleInputChange}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                searchByLocation();
              }
            }}
            className="search-input"
            aria-label="Search location"
          />
          <button onClick={() => searchByLocation()} className="search-btn" disabled={loading}>
            Search
          </button>
          <button onClick={getCurrentLocation} className="location-btn" disabled={loading}>
            Use My Location
          </button>
        </div>

        {locationLabel && <div className="location-info">Searching near: {locationLabel}</div>}
        <p className="data-source">
          Data from OpenStreetMap, geocoding by Nominatim, nearby facility search by Overpass API.
        </p>
      </section>

      {error && <div className="error-message">{error}</div>}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Finding nearby hospitals...</p>
        </div>
      )}

      {!loading && hospitals.length > 0 && (
        <div className="results-summary">
          Showing {hospitals.length} medical facilities sorted by distance.
        </div>
      )}

      <div className="hospitals-list">
        {hospitals.map((hospital) => (
          <article
            key={hospital.id}
            className="hospital-card"
            onClick={() => setSelectedHospital(hospital)}
          >
            <div className="hospital-info">
              <div className="hospital-title-row">
                <h2>{hospital.name}</h2>
                <span className="facility-type">{hospital.type}</span>
              </div>
              <p className="address">{hospital.address}</p>
              <p className="phone">Phone: {hospital.phone}</p>
              {hospital.distance !== null && (
                <p className="distance">{hospital.distance.toFixed(2)} km away</p>
              )}
              {hospital.emergency && <p className="emergency-badge">Emergency services listed</p>}
              {hospital.website && (
                <p className="website">
                  <a href={hospital.website} target="_blank" rel="noopener noreferrer">
                    Visit website
                  </a>
                </p>
              )}
            </div>
            <div className="hospital-actions">
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  getDirections(hospital);
                }}
                className="directions-btn"
              >
                Directions
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  callHospital(hospital.phone);
                }}
                className="call-btn"
                disabled={hospital.phone === "Not available"}
              >
                Call
              </button>
            </div>
          </article>
        ))}
      </div>

      {!loading && hospitals.length === 0 && !error && (
        <div className="no-results">
          <h2>Search for hospitals nearby</h2>
          <p>Use your current location or enter a city, area, or address.</p>
        </div>
      )}

      {selectedHospital && (
        <div className="modal-overlay" onClick={() => setSelectedHospital(null)}>
          <div className="modal-content" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedHospital.name}</h2>
              <button className="close-btn" onClick={() => setSelectedHospital(null)}>
                x
              </button>
            </div>

            <div className="modal-body">
              <div className="hospital-details">
                <div className="detail-section">
                  <h3>Address</h3>
                  <p>{selectedHospital.address}</p>
                </div>

                <div className="detail-section">
                  <h3>Contact</h3>
                  <p>
                    <strong>Phone:</strong> {selectedHospital.phone}
                  </p>
                  {selectedHospital.website && (
                    <p>
                      <strong>Website:</strong>{" "}
                      <a
                        href={selectedHospital.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {selectedHospital.website}
                      </a>
                    </p>
                  )}
                </div>

                <div className="detail-section">
                  <h3>Facility Details</h3>
                  <p>
                    <strong>Type:</strong> {selectedHospital.type}
                  </p>
                  <p>
                    <strong>Opening hours:</strong> {selectedHospital.openingHours}
                  </p>
                  {selectedHospital.distance !== null && (
                    <p>
                      <strong>Distance:</strong> {selectedHospital.distance.toFixed(2)} km away
                    </p>
                  )}
                  <p>
                    <strong>Emergency:</strong>{" "}
                    {selectedHospital.emergency ? "Listed" : "Not listed"}
                  </p>
                </div>

                <div className="detail-section">
                  <h3>Coordinates</h3>
                  <p>
                    {selectedHospital.lat.toFixed(6)}, {selectedHospital.lng.toFixed(6)}
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => getDirections(selectedHospital)}
                className="modal-btn primary"
              >
                Get Directions
              </button>
              <button
                onClick={() => callHospital(selectedHospital.phone)}
                className="modal-btn secondary"
                disabled={selectedHospital.phone === "Not available"}
              >
                Call Hospital
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
