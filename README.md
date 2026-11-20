# Trippo — travel cost estimator

Estimate the minimum and maximum cost of a trip (transport, stay, daily costs), see where
every price comes from, and continue to the provider's own site to book. Trippo never books.

```bash
npm run dev          # http://localhost:3000
npm test             # pricing logic unit tests (vitest)
npm run build        # production build (PWA service worker is active only in production)
npm run build:icons  # regenerate PWA icons in public/icons
```

## How an estimate is made

```
URL (/search?from&to&date&nights&travelers&round&modes&stays&extras&own_<extra>)
  └─ search-params.ts        parse + validate → TripQuery
      └─ get-estimate.ts     in-process service, or ESTIMATE_API_URL if set
          └─ estimate-service.ts   asks every provider for every selected option
              ├─ providers/mrbilit-bus.ts    LIVE (MrBilit MCP)
              └─ providers/user-amounts.ts   USER (daily amounts the user typed in)
          └─ calc.ts         pure pricing → TripEstimate (JSON)
  └─ components/*            render only; no pricing logic in React
```

All of it lives in `src/features/estimate/`.

**Pricing rules** (`calc.ts`):

- Transport and stay options are alternatives, so their range runs from the cheapest to the most expensive quote.
- Extras are added together.
- Seats are priced per person per leg, and cars per vehicle per leg.
- Rooms and villas are priced per unit per night, with the unit count rounded up by capacity.
- Daily costs are priced per person for nights + 1 days.
- Missing data is reported, never counted as zero.

**No made-up prices.** Only real sources are registered. An option with no source is
`unavailable` and is left out of the total, and the UI says so ("no price source yet").
Other costs (food, getting around, activities) have no source, so users may type their
own daily amount per person (`own_food=…` in the URL); those quotes have `kind: "user"`.
Live quotes show their provider and `fetchedAt`.

## Adding a real provider

1. Create `src/features/estimate/server/providers/<name>.ts` implementing `PriceProvider`.
2. Register it in `estimate-service.ts` and list the option in `sources.ts` (the search UI
   uses it to say which options have live prices).
3. Put the outbound link rules in `providers/links.ts`.

## Moving to a Python backend

`GET /api/estimate` is the reference contract: it takes the same query string and returns a
`TripEstimate` (see `types.ts`). Implement that endpoint in Python, then set
`ESTIMATE_API_URL=https://…/estimate`. `get-estimate.ts` forwards the request, and the UI
does not change. `calc.test.ts` doubles as a spec for the port.

## PWA

- The manifest is in `src/app/manifest.ts` and the icons are in `public/icons`.
- The service worker is `public/sw.js`, with the offline page in `public/offline.html`.
- Static assets are cache-first. The home page is network-first and is cached for offline use.
- Search results and `/api/*` are **never cached**, so prices cannot go stale silently.
  Offline, the user gets the offline page instead, and a banner warns that prices on
  screen may be out of date.
