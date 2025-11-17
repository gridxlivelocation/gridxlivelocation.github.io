"use client";

import { GoogleMap, Marker } from "@react-google-maps/api";
import { useMap } from "@/context/MapProvider";

const containerStyle = {
  width: "100%",
  height: "100vh",
  borderRadius: "12px",
};

export default function Map({ lat, lng }) {
  const { isLoaded, loadError } = useMap();

  if (loadError) return "Error loading Google Maps";
  if (!isLoaded) return "Loading Map...";

  const center = { lat, lng };

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={15}>
      <Marker position={center} />
    </GoogleMap>
  );
}
