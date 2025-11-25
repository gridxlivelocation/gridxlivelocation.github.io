"use client";

import { MapProvider } from "@/context/MapProvider";
import { useState } from "react";
import Image from "next/image";


export default function ClientLayout({ children }) {
  const powerpodLocation = { lat: 28.39, lng: 77.31 };
  const url = process.env.DOMAIN_URL; // Example powerpod location

  return (
    <>
        <span className="absolute right-20 top-4 font-bold z-10">
            <Image src={`${url}/X_logo_black.png`} alt="GridX Logo" width={80} height={50} />
        </span>
        <MapProvider
          powerpodLocation={powerpodLocation}
        >
          {children}
        </MapProvider>
    </>
  );
}
