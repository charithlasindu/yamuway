import { PLACE_SEARCH } from "@/lib/config";
import { autocompletePlaces, PlacesError } from "@/lib/server/google";
import { errorResponse } from "@/lib/server/placesResponse";
import type { AutocompleteResponse } from "@/lib/types";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const query = typeof body?.query === "string" ? body.query.trim() : "";

  if (
    query.length < PLACE_SEARCH.minChars ||
    query.length > PLACE_SEARCH.maxChars
  ) {
    return errorResponse(new PlacesError("bad_request"));
  }

  try {
    const result: AutocompleteResponse = {
      suggestions: await autocompletePlaces(query),
    };
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
