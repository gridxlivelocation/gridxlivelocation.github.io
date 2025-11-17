"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios"; // ✅ must use this
import Map from "@/components/Map";

export default function LiveLocation() {

  const { token } = useParams();
  const decodedToken = decodeURIComponent(token);


  const [location, setLocation] = useState(null);
  const [expired, setExpired] = useState(false);

  const fetchLocation = async () => {
    try {
      const res = await axios.get(`/api/location/live`, {
        params: { token: decodedToken }
      });

      const data = res.data;
      console.log(data);
      if (data.error === "Link expired" || res.status === 410) {
        setExpired(true);
        return;
      }

      setLocation(data);
    } catch (err) {
      console.error("Live location fetch error:", err);
      setExpired(true);
    }
  };

  useEffect(() => {
    fetchLocation();
    const interval = setInterval(fetchLocation, 10000);
    return () => clearInterval(interval);
  }, []);

  // 🌐 Google Maps not loaded yet
 
  // 🔐 Token expired
  if (expired) return <div className="p-6 text-center text-red-600 text-xl">Link expired</div>;

  // 📍 Still fetching location data
  if (!location) return <div className="p-6 text-center">Fetching live location...</div>;

  return (
    <div className="w-full h-screen">
      <Map lat={location.lat} lng={location.lng} />
    </div>
  );
}
