import { NextResponse } from "next/server";
import { decrypt } from "@/utils/crypto";
import axios from "axios";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { error: "Token missing" },
        { status: 400 }
      );
    }

    const decoded = decrypt(token);
    const { deviceId, expiresAt } = decoded;

    // expiry check
    if (expiresAt < Date.now()) {
      return NextResponse.json(
        { error: "Link expired" },
        { status: 410 }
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

    return NextResponse.json({ deviceId, lat, lng, expiresAt }, {status: 200});

  } catch (err) {
    console.error("Live location error:", err);
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 400 }
    );
  }
}
