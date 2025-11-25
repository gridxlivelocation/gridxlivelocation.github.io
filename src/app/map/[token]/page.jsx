"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import Map from "@/components/Map";

export default function LiveLocation() {
  const { token } = useParams();
  const decodedToken = decodeURIComponent(token);

  const [location, setLocation] = useState(null);
  const [powerpod, setPowerpod] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [error, setError] = useState(null);

  // NEW: distance + time
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);

  // Fetch powerpod info
  const fetchPowerpod = async () => {
    try {
      const res = await axios.get(`${process.env.DOMAIN_URL}/api/powerpods`, {
        params: { id: decodedToken },
      });
      setPowerpod(res.data);
    } catch (err) {
      console.error("Error fetching powerpod", err);
      setError(err.response?.data?.message || "Failed to fetch powerpod");
    }
  };

  // Fetch powerpod live location
  const fetchLocation = async () => {
    try {
      const device_id = powerpod.device_id;
      const res = await axios.get(`${process.env.DOMAIN_URL}/api/location/live`, {
        params: { device_id },
      });

      const data = res.data;
      if (data.error) return setError(data.error);

      setLocation(data);
    } catch (err) {
      console.error("Live location error", err);
      setError(err.response?.data?.message || "Failed to fetch live location");
    }
  };

  // Get user location
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => alert("Please allow location permission.")
    );
  };

  // Calculate straight-line distance (backup)
  const calcDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  // 🔥 NEW: Compute distance and ETA when map updates directions
  const handleRouteData = (d, t) => {
    setDistance(d); // text like "1.3 km"
    setDuration(t); // text like "4 mins"
  };

  const removeUserLocation = () => {
    setUserLocation(null);
    setDistance(null);
    setDuration(null);
  };

  useEffect(() => {
    fetchPowerpod();
  }, []);

  useEffect(() => {
    if (powerpod.device_id) {
      fetchLocation();
      const interval = setInterval(fetchLocation, 10000);
      return () => clearInterval(interval);
    }
  }, [powerpod.device_id]);

  if (error)
    return (
      <div className="p-6 text-center text-red-600 text-xl">{error}</div>
    );

  if (!location)
    return (
      <div className="p-6 text-center">Fetching live location...</div>
    );

  return (
    <div className="w-full h-screen relative">
      
      {/* 🧭 Distance & ETA Display */}
      {distance && duration && (
        <div className="fixed top-30 left-4 z-20 bg-white shadow-xl px-4 py-2 rounded-lg text-black font-medium">
          <div>🚗 Driving Distance: {distance}</div>
          <div>⏱ Time: {duration}</div>
        </div>
      )}

      <Map
        markers={[
          {
            id: powerpod.device_id,
            lat: location.lat,
            lng: location.lng,
            prevLat: location.prevLat,
            prevLng: location.prevLng,
          },
        ]}
        userLocation={userLocation}
        onGetUserLocation={getUserLocation}
        onRemoveUserLocation={removeUserLocation}
        travelMode="DRIVING"                // <-- HERE
        onRouteData={handleRouteData}       // <-- HERE
      />
    </div>
  );
}
