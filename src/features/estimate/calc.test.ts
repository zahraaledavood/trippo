import { describe, expect, it } from "vitest";
import { calculateEstimate, selectedOptions, unitsFor } from "@/features/estimate/calc";
import { parseTripParams, resolveTripQuery, toSearchQuery } from "@/features/estimate/search-params";
import type { OptionId, Quote, TripQuery } from "@/features/estimate/types";

const query: TripQuery = {
  originId: 1,
  destinationId: 2,
  startDate: "2026-12-01",
  nights: 3,
  travelers: 3,
  roundTrip: true,
  modes: ["flight", "bus"],
  stays: ["hotel", "villa"],
  extras: ["food"],
  own: { food: 500_000 },
};

function quote(option: OptionId, price: number, extra: Partial<Quote> = {}): Quote {
  return {
    id: `${option}-${price}`,
    option,
    provider: "P",
    title: "T",
    details: [],
    departureAt: null,
    arrivalAt: null,
    unitPriceToman: price,
    basis: "per-person-leg",
    kind: "live",
    fetchedAt: null,
    url: null,
    ...extra,
  };
}

describe("unitsFor", () => {
  it("prices seats per traveller per leg", () => {
    expect(unitsFor(quote("transport:bus", 1), query)).toBe(6);
  });
  it("prices a car per vehicle per leg", () => {
    const car = quote("transport:taxi", 1, { basis: "per-vehicle-leg", unitCapacity: 4 });
    expect(unitsFor(car, { ...query, travelers: 5 })).toBe(4); // 2 cars × 2 legs
  });
  it("prices rooms per night, rounding rooms up", () => {
    const room = quote("stay:hotel", 1, { basis: "per-unit-night", unitCapacity: 2 });
    expect(unitsFor(room, query)).toBe(6); // 2 rooms × 3 nights
  });
  it("prices villas per unit night, respecting capacity", () => {
    // 3 travelers in a villa with capacity 4 needs 1 villa × 3 nights = 3 units
    const villa = quote("stay:villa", 1_000_000, { basis: "per-unit-night", unitCapacity: 4 });
    expect(unitsFor(villa, query)).toBe(3);

    // 7 travelers in a villa with capacity 4 needs 2 villas × 3 nights = 6 units
    expect(unitsFor(villa, { ...query, travelers: 7 })).toBe(6);
  });
  it("prices daily costs over nights + 1 days", () => {
    const food = quote("extra:food", 1, { basis: "per-person-day" });
    expect(unitsFor(food, query)).toBe(12); // 3 people × 4 days
  });
});

describe("calculateEstimate", () => {
  it("spans alternatives and adds groups", () => {
    const estimate = calculateEstimate(query, [
      { option: "transport:bus", status: "ok", quotes: [quote("transport:bus", 100), quote("transport:bus", 150)] },
      { option: "transport:flight", status: "ok", quotes: [quote("transport:flight", 400)] },
      {
        option: "stay:hotel",
        status: "ok",
        quotes: [quote("stay:hotel", 1000, { basis: "per-unit-night", unitCapacity: 2, unitPriceMaxToman: 2000 })],
      },
      {
        option: "stay:villa",
        status: "ok",
        quotes: [quote("stay:villa", 2000, { basis: "per-unit-night", unitCapacity: 4 })],
      },
      { option: "extra:food", status: "ok", quotes: [quote("extra:food", 10, { basis: "per-person-day", kind: "estimated" })] },
    ]);

    const transport = estimate.groups.find((g) => g.group === "transport")!;
    expect(transport.range).toEqual({ min: 600, max: 2400 }); // 100×6 … 400×6

    const stay = estimate.groups.find((g) => g.group === "stay")!;
    // hotel: 1000×6 (min) to 2000×6 (max) = 6000..12000
    // villa: 2000×3 = 6000
    // stay alternatives span: min 6000, max 12000
    expect(stay.range).toEqual({ min: 6000, max: 12000 });

    expect(estimate.total).toEqual({ min: 600 + 6000 + 120, max: 2400 + 12000 + 120 });
    expect(estimate.isComplete).toBe(true);
    expect(estimate.includesEstimates).toBe(true);
  });

  it("never counts missing data as zero", () => {
    const estimate = calculateEstimate(query, [
      { option: "transport:bus", status: "error" },
      { option: "transport:flight", status: "empty" },
      { option: "stay:hotel", status: "ok", quotes: [quote("stay:hotel", 1000, { basis: "per-unit-night" })] },
      { option: "extra:food", status: "empty" },
    ]);
    expect(estimate.total).toEqual({ min: 6000, max: 6000 });
    expect(estimate.missingGroups).toEqual(["transport", "extras"]);
    expect(estimate.isComplete).toBe(false);
  });

  it("reports options without a connected source as unavailable", () => {
    const estimate = calculateEstimate(query, [
      { option: "transport:bus", status: "ok", quotes: [quote("transport:bus", 100)] },
      { option: "transport:flight", status: "unavailable" },
      { option: "stay:hotel", status: "unavailable" },
      { option: "extra:food", status: "unavailable" },
    ]);
    const flight = estimate.groups[0].options.find((o) => o.option === "transport:flight")!;
    expect(flight.state).toBe("unavailable");
    expect(estimate.total).toEqual({ min: 600, max: 600 });
    expect(estimate.missingGroups).toEqual(["stay", "extras"]);
  });

  it("returns no total when nothing has data", () => {
    const estimate = calculateEstimate(query, [{ option: "transport:bus", status: "error" }]);
    expect(estimate.total).toBeNull();
  });

  it("skips stays on a same-day trip", () => {
    expect(selectedOptions({ ...query, nights: 0 })).not.toContain("stay:hotel");
    expect(selectedOptions({ ...query, nights: 0 })).not.toContain("stay:villa");
  });
});

describe("search params", () => {
  it("round-trips through the URL", () => {
    const back = resolveTripQuery(toSearchQuery(query), "2026-11-20");
    expect(back).toEqual(query);
  });
  it("keeps old bus-only links working with defaults", () => {
    const parsed = parseTripParams({ from: "1", to: "2" });
    expect(parsed?.modes).toContain("bus");
    expect(parsed?.travelers).toBe(1);
  });
  it("rejects past dates and garbage", () => {
    const q = resolveTripQuery({ from: "1", to: "2", date: "2020-01-01", travelers: "99", modes: "boat,bus" }, "2026-11-20");
    expect(q?.startDate).toBe("2026-11-21");
    expect(q?.travelers).toBe(1);
    expect(q?.modes).toEqual(["bus"]);
  });
});
