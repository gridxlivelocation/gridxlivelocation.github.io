"use client";

import { GoogleMap, OverlayView, Marker } from "@react-google-maps/api";
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/context/MapProvider";
import { DirectionsRenderer } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "100vh",
};

export default function Map({
  markers,
  userLocation,
  onGetUserLocation,
  travelMode = "DRIVING", // "WALKING" or "DRIVING"
  onRouteData,
  onRemoveUserLocation, // Route Data (Distance and ETA)
}) {
  const { isLoaded, loadError } = useMap();
  const [bearings, setBearings] = useState({});
  const [directions, setDirections] = useState(null);

  const mapRef = useRef(null);

  // calculate bearings for powerpods
  useEffect(() => {
    const b = {};
    markers.forEach((m) => {
      if (m.prevLat && m.prevLng) {
        b[m.id] = calculateBearing(m.prevLat, m.prevLng, m.lat, m.lng);
      }
    });
    setBearings(b);
  }, [markers]);

  // 🧭 Generate Google Directions Route
  // 🧭 Generate Google Directions Route
  useEffect(() => {
    if (!userLocation) {
      setDirections(null); // <-- Clear route
      return;
    }
    if (markers.length === 0) return;
  
    const powerpod = markers[0];
    const directionsService = new google.maps.DirectionsService();
  
    directionsService.route(
      {
        origin: { lat: powerpod.lat, lng: powerpod.lng },
        destination: userLocation,
        travelMode: travelMode,
      },
      (result, status) => {
        if (status === "OK") {
          setDirections(result);
          if (onRouteData) {
            const leg = result.routes[0].legs[0];
            onRouteData(leg.distance.text, leg.duration.text);
          }
        }
      }
    );
  }, [userLocation, markers, travelMode]);
  

  if (loadError) return "Error loading Google Maps";
  if (!isLoaded) return "Loading Map...";

  const center = {
    lat: markers[0].lat,
    lng: markers[0].lng,
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Get My Location Button */}

      {userLocation ? (
        <button
          onClick={onRemoveUserLocation}
          style={{
            position: "absolute",
            zIndex: 10,
            top: 60,
            left: 10,
            padding: "10px 14px",
            background: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Remove My Location
        </button>
      ) : (
        <button
          onClick={onGetUserLocation}
          style={{
            position: "absolute",
            zIndex: 10,
            top: 60,
            left: 10,
            padding: "10px 14px",
            background: "#1d4ed8",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Get My Location
        </button>
      )}

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={16}
        onLoad={(map) => (mapRef.current = map)}
      >
        {/* 🔵 Google Directions Route Renderer */}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true, // otherwise it adds default markers
              polylineOptions: {
                strokeColor: "#1d4ed8",
                strokeWeight: 5,
              },
            }}
          />
        )}

        {/* 🔴 Powerpod Marker (scooter overlay) */}
        {markers.map((m) => (
          <OverlayView
            key={m.id}
            position={{ lat: m.lat, lng: m.lng }}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
          >
            <div
              style={{
                transform: `rotate(${bearings[m.id] || 0}deg)`,
                transformOrigin: "center center",
                width: "50px",
                height: "50px",
                transition: "transform 0.3s linear",
              }}
            >
              <img
                src="/scooter2.png"
                style={{ width: "60%", height: "100%" }}
              />
            </div>
          </OverlayView>
        ))}

        {/* 🔵 User Marker */}
        {userLocation && <Marker position={userLocation} />}
      </GoogleMap>
    </div>
  );
}

// Bearing calculation
function calculateBearing(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLon = toRad(lng2 - lng1);
  lat1 = toRad(lat1);
  lat2 = toRad(lat2);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
