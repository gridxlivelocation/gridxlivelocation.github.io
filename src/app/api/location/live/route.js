import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const deviceId = searchParams.get("device_id");

    if (!deviceId) {
      return NextResponse.json(
        { error: "Device ID missing" },
        { status: 400 }
      );
    }

    // Fetch latest location from ThingsBoard
    const tbUrl = process.env.TB_URL;
    const tbRes = await axios.get(
      `${tbUrl}api/plugins/telemetry/DEVICE/${deviceId}/values/timeseries?keys=B_lat,B_lon`,
      {
        headers: {
          "X-Authorization": `Bearer ${process.env.THINGSBOARD_TOKEN}`,
        },
      }
    );

    const tb = await tbRes.data;
    console.log("telemetry data", tb);

    const lat = parseFloat(tb?.B_lat?.[0]?.value ?? "0");
    const lng = parseFloat(tb?.B_lon?.[0]?.value ?? "0");

    return NextResponse.json({ deviceId, lat, lng }, {status: 200});

  } catch (err) {
    console.error("Live location error:", err);
    return NextResponse.json(
      { error: "Failed to fetch live location" },
      { status: 500 }
    );
  }
}
