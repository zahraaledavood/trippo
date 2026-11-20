export type TransportMode = "bus" | "taxi" | "train" | "flight";

/** What `priceToman` means. Prices of different bases must not be added blindly. */
export type PriceBasis = "per-seat" | "per-adult" | "per-vehicle";

export type TripOption = {
  id: string;
  mode: TransportMode;
  provider: string;
  originLabel: string;
  destinationLabel: string;
  /** Local Iran time, "YYYY-MM-DDTHH:mm:ss", no timezone. Do not pass to `new Date()`. */
  departureAt: string;
  arrivalAt: string | null;
  /** Integer Toman. `null` means unknown. It never means free. */
  priceToman: number | null;
  priceBasis: PriceBasis;
  seatsLeft: number | null;
  tags: string[];
};

export type ModeResult =
  | { status: "ok"; options: TripOption[]; /** ISO time the data was fetched. */ fetchedAt: string }
  | { status: "unavailable" };