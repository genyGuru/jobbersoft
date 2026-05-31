import { NextResponse } from "next/server";
import {
  formatLocationSuggestion,
  NOMINATIM_HEADERS,
  pickCityName,
  type NominatimAddress,
} from "@jobbersoft/shared/nominatim";

type NominatimResponse = {
  address?: NominatimAddress;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon || Number.isNaN(Number(lat)) || Number.isNaN(Number(lon))) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("lat", lat);
    url.searchParams.set("lon", lon);
    url.searchParams.set("format", "json");

    const res = await fetch(url.toString(), {
      headers: NOMINATIM_HEADERS,
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Could not resolve location" }, { status: 502 });
    }

    const data = (await res.json()) as NominatimResponse;
    const address = data.address ?? {};
    const { label, city, countryCode } = formatLocationSuggestion(address);

    return NextResponse.json({
      city: city || pickCityName(address) || address.state || "",
      label: label || city,
      countryCode: countryCode ?? "",
    });
  } catch {
    return NextResponse.json({ error: "Could not resolve location" }, { status: 502 });
  }
}
