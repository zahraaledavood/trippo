import { NextResponse } from "next/server";
import { resolveTripQuery } from "@/features/estimate/search-params";
import { estimateTrip, InvalidTripError } from "@/features/estimate/server/estimate-service";
import { tehranTodayIso } from "@/lib/date/jalaali";

/**
 * GET /api/estimate?from=…&to=…&date=…&nights=…&travelers=…&round=…&modes=…&stays=…&extras=…
 *
 * Returns a `TripEstimate` as JSON. This is the reference contract for the future Python
 * backend: a FastAPI `GET /estimate` with the same parameters and response shape can
 * replace it (see `get-estimate.ts`).
 *
 * Prices change, so the response must not be cached by browsers or the service worker.
 */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = resolveTripQuery(params, tehranTodayIso());
  if (!query) {
    return NextResponse.json({ error: "from and to must be city ids" }, { status: 400 });
  }

  try {
    const estimate = await estimateTrip(query);
    return NextResponse.json(estimate, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof InvalidTripError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[api/estimate]", error);
    return NextResponse.json({ error: "Estimate failed" }, { status: 502 });
  }
}
