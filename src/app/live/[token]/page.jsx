"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios"; // ✅ must use this
import Map from "@/components/Map";

export default function LiveLocation() {

  const { token } = useParams();
  const decodedToken = decodeURIComponent(token);


  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [powerpod, setPowerpod] = useState({});

  const fetchPowerpod = async() => {
    try{
      const res = await axios.get('/api/powerpods', {
        params: { id: decodedToken }
      });
      console.log(res.data);
      setPowerpod(res.data);
    }catch(err){
        console.error("Error while fetching powerpod", err);
        setError(err.response?.data?.message || "Failed to fetch powerpod");
    }

  };

  const fetchLocation = async () => {
    try {

      const device_id = powerpod.device_id;
      const res = await axios.get(`/api/location/live`, {
        params: { device_id : device_id}
      });

      const data = res.data;
      console.log(data);
      if (data.error) {
        setError(data.error);
        return;
      }

      setLocation(data);
    } catch (err) {
      console.error("Live location fetch error:", err);
      setError(err.response?.data?.message || "Failed to fetch live location");
    }
  };

  useEffect(() => {
    console.log("Fetching powerpod");
    fetchPowerpod();
  }, []);

  useEffect(() => {
    if (powerpod.device_id) {
      fetchLocation();
      const interval = setInterval(fetchLocation, 10000);
      return () => clearInterval(interval);
    }
  }, [powerpod.device_id]);

  // 🌐 Google Maps not loaded yet
 
  // 🔐 Token expired or other error
  if (error) return <div className="p-6 text-center text-red-600 text-xl">{error}</div>;

  // 📍 Still fetching location data
  if (!location) return <div className="p-6 text-center">Fetching live location...</div>;

  return (
    <div className="w-full h-screen">
      <Map lat={location.lat} lng={location.lng} />
    </div>
  );
}
