import { NextResponse } from "next/server";
import { searchCities } from "@/lib/us-cities";

/** GET ?q=comp → up to 8 "City, ST" matches for the crush gate's search. */
export function GET(request: Request): NextResponse {
  const q = new URL(request.url).searchParams.get("q")?.slice(0, 60) ?? "";
  return NextResponse.json(
    { cities: searchCities(q) },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
