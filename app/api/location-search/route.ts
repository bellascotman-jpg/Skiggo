import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query || query.length > 120) {
    return NextResponse.json({ error: "Enter a location to search." }, { status: 400 });
  }

  const params = new URLSearchParams({
    q: query + ", Onitsha, Anambra, Nigeria",
    lat: "6.1435",
    lon: "6.7805",
    limit: "5",
  });

  try {
    const response = await fetch("https://photon.komoot.io/api/?" + params.toString(), {
      headers: {
        Accept: "application/geo+json",
        "User-Agent": "Skiggo/1.0 (https://skiggo.vercel.app)",
      },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok) {
      return NextResponse.json({ error: "Location search is temporarily unavailable." }, { status: 502 });
    }

    const data = await response.json() as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: { name?: string; city?: string; district?: string; state?: string; country?: string; countrycode?: string };
      }>;
    };

    const features = (data.features ?? []).filter((feature) => {
      const [longitude, latitude] = feature.geometry?.coordinates ?? [NaN, NaN];
      const properties = feature.properties ?? {};
      return properties.countrycode?.toUpperCase() === "NG"
        && longitude >= 6.70 && longitude <= 6.90
        && latitude >= 6.05 && latitude <= 6.23;
    });

    return NextResponse.json({ features }, {
      headers: { "Cache-Control": "private, max-age=60" },
    });
  } catch {
    return NextResponse.json({ error: "Location search is temporarily unavailable. Please try again." }, { status: 502 });
  }
}
