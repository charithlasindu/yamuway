import "server-only";

import type { PlacesErrorCode, PlacesErrorResponse } from "@/lib/types";
import { PlacesError } from "@/lib/geo";

const STATUS: Record<PlacesErrorCode, number> = {
  bad_request: 400,
  not_found: 404,
  outside_sri_lanka: 422,
  unavailable: 502,
};

export function errorResponse(error: unknown) {
  const code = error instanceof PlacesError ? error.code : "unavailable";
  const body: PlacesErrorResponse = { error: code };
  return Response.json(body, { status: STATUS[code] });
}
