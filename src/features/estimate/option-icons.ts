import {
  BedDouble,
  Bus,
  Car,
  Castle,
  House,
  Plane,
  Ticket,
  TrainFront,
  TramFront,
  Utensils,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ExtraKind, GroupId, OptionId, StayType, TransportMode } from "@/features/estimate/types";

export const MODE_ICONS: Record<TransportMode, LucideIcon> = {
  flight: Plane,
  bus: Bus,
  train: TrainFront,
  taxi: Car,
};

export const STAY_ICONS: Record<StayType, LucideIcon> = {
  hotel: BedDouble,
  villa: Castle,
  guesthouse: House,
};

export const EXTRA_ICONS: Record<ExtraKind, LucideIcon> = {
  food: Utensils,
  localTransport: TramFront,
  activities: Ticket,
};

export const GROUP_ICONS: Record<GroupId, LucideIcon> = {
  transport: Bus,
  stay: BedDouble,
  extras: Utensils,
};

/** Flat lookup so components can do `OPTION_ICONS[option]` (a static member access). */
export const OPTION_ICONS: Record<OptionId, LucideIcon> = {
  "transport:flight": MODE_ICONS.flight,
  "transport:bus": MODE_ICONS.bus,
  "transport:train": MODE_ICONS.train,
  "transport:taxi": MODE_ICONS.taxi,
  "stay:hotel": STAY_ICONS.hotel,
  "stay:villa": STAY_ICONS.villa,
  "stay:guesthouse": STAY_ICONS.guesthouse,
  "extra:food": EXTRA_ICONS.food,
  "extra:localTransport": EXTRA_ICONS.localTransport,
  "extra:activities": EXTRA_ICONS.activities,
};
