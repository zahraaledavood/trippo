/**
 * Fallback links to provider websites, for results whose source gives no deep link.
 * Booking always happens on the provider's site, never on Trippo.
 */
export const PROVIDER_LINKS = {
  mrbilitBus: "https://mrbilit.com/buses",
  mrbilitFlight: "https://mrbilit.com/flights",
  mrbilitTrain: "https://mrbilit.com/trains",
  mrbilitTaxi: "https://mrbilit.com/taxi",
  mrbilitHotel: "https://mrbilit.com/hotels",
  alibabaBus: "https://www.alibaba.ir/bus-ticket",
  alibabaFlight: "https://www.alibaba.ir/",
  alibabaTrain: "https://www.alibaba.ir/train-ticket",
  alibabaStay: "https://www.alibaba.ir/accommodation",
  jabamaVilla: "https://www.jabama.com/",
  otaghakVilla: "https://www.otaghak.com/",
  snappfood: "https://snappfood.ir/",
  tiwall: "https://www.tiwall.com/",
} as const;
