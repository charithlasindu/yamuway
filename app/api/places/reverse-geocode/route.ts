import { PlacesError, reverseGeocode } from "@/lib/server/google";
import { errorResponse } from "@/lib/server/placesResponse";
import type { ReverseGeocodeResponse } from "@/lib/types";

function isCoordinate(value: unknown, limit: number): value is number {
  return typeof value === "number" && Math.abs(value) <= limit;
}

// POST, so the user's coordinates don't end up in URLs in access logs.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const lat: unknown = body?.lat;
  const lng: unknown = body?.lng;

  if (!isCoordinate(lat, 90) || !isCoordinate(lng, 180)) {
    return errorResponse(new PlacesError("bad_request"));
  }

  try {
    const result: ReverseGeocodeResponse = {
      place: await reverseGeocode({ lat, lng }),
    };
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
