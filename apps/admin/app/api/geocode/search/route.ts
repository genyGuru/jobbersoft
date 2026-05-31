import { NextResponse } from "next/server";
import {
  formatLocationSuggestion,
  NOMINATIM_HEADERS,
  pickCityName,
  type NominatimAddress,
} from "@jobbersoft/shared/nominatim";

type NominatimSearchResult = {
  place_id: number;
  address?: NominatimAddress;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", q);
    url.searchParams.set("format", "json");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("limit", "8");

    const res = await fetch(url.toString(), {
      headers: NOMINATIM_HEADERS,
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Location search failed" }, { status: 502 });
    }

    const data = (await res.json()) as NominatimSearchResult[];
    const results = data
      .filter((item) => {
        const address = item.address ?? {};
        return Boolean(pickCityName(address) || address.state);
      })
      .map((item) => {
        const address = item.address ?? {};
        const { label, city, countryCode } = formatLocationSuggestion(address);
        return {
          id: String(item.place_id),
          label,
          city,
          countryCode,
        };
      });

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "Location search failed" }, { status: 502 });
  }
}
