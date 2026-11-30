# Live Armada

[![CI](https://github.com/sabiqsa/live-armada/actions/workflows/ci.yml/badge.svg)](https://github.com/sabiqsa/live-armada/actions/workflows/ci.yml)

A real-time fleet monitoring app built on the [MBTA V3 API](https://api-v3.mbta.com): vehicle cards with pagination, route and trip filters with infinite scroll, and a vehicle detail popup with a live map.

**Live demo:** <https://live-armada.vercel.app>

> The data comes from MBTA (Boston's public transit), so it follows Boston time (UTC−5). At night in Boston only a handful of vehicles are running; use a small page size (6) to see pagination.

## Screenshots

| Vehicle list                                                                                                             | Route search                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| ![Vehicle cards with vehicle type, status, coordinates and pagination](docs/screenshots/daftar-kendaraan.png)            | ![Route search across all routes, with official route colors and selected routes as chips](docs/screenshots/filter-rute.png) |
| **Trip search**                                                                                                          | **Vehicle detail**                                                                                                           |
| ![Trip search with destination, departure time, trip number and direction](docs/screenshots/filter-trip.png)             | ![Detail popup with status, route, trip and the vehicle on a map](docs/screenshots/detail-kendaraan.png)                     |
| **Loading between pages**                                                                                                | **Unknown URL**                                                                                                              |
| ![Centered progress card with a percentage while the next page loads](docs/screenshots/loading-halaman.png)              | ![Indonesian 404 page with a link back to the list](docs/screenshots/halaman-404.png)                                        |
| **Mobile list**                                                                                                          | **Mobile detail**                                                                                                            |
| <img src="docs/screenshots/mobile.png" alt="Vehicle list on a 390px-wide phone with the collapsible filter" width="260"> | <img src="docs/screenshots/mobile-detail.png" alt="Full-screen detail popup on a 390px-wide phone" width="260">              |

## Features

| Area                 | What you can do                                                                                                                                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vehicle list**     | Cards with label, vehicle type (bus, LRT, MRT, commuter rail, ferry), current status, latitude/longitude and last update. Vehicles not updated for more than 10 minutes get a \"Data lama\" badge. Data refreshes every 30 seconds. |
| **Pagination**       | "Menampilkan 1–12 dari 87 kendaraan", page size 6/12/24/48, total pages, first/previous/numbered/next/last buttons.                                                                                                                 |
| **Filters**          | Multi-select route and trip dropdowns with infinite scroll and a search box that covers every route or trip. Trips load for the selected routes. Trip options show the destination, departure time, trip number and direction.      |
| **Vehicle detail**   | Popup with status and current stop, position, bearing, speed, route, trip, direction, occupancy, carriages and a Leaflet map.                                                                                                       |
| **Loading & errors** | Top progress bar, skeletons, a centered progress card with a percentage, and plain-language error messages with a retry button.                                                                                                     |

Shared across the app: filters, page, page size and the open vehicle live in the URL (shareable, back/forward works), unknown URLs show an Indonesian 404 page, responsive from 320px, keyboard accessible, and colors based on the Transjakarta theme.

## Tech stack

| Tool                              | Version          |
| --------------------------------- | ---------------- |
| React                             | 19.3             |
| TypeScript (strict)               | 7.0              |
| Vite                              | 8.4              |
| TanStack Query                    | 5.108            |
| React Router                      | 8.5              |
| Tailwind CSS + Sass (CSS Modules) | 4.3 / 1.108      |
| Headless UI                       | 2.2              |
| react-icons (Tabler + Lucide)     | 5.7              |
| Leaflet + react-leaflet           | 1.9 / 5.0        |
| Vitest + Testing Library + MSW    | 5.1 / 16.3 / 3.0 |
| oxlint + Prettier                 | 1.95 / 3.10      |

## Getting started

**Prerequisites:** Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env
npm run dev
```

Then open **<http://localhost:5173>**.

| Env                      | Required    | Default                   | Notes                                                                                                                                                                 |
| ------------------------ | ----------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_MBTA_API_BASE_URL` | no          | `https://api-v3.mbta.com` |                                                                                                                                                                       |
| `VITE_MBTA_API_KEY`      | recommended | empty                     | Free key from <https://api-v3.mbta.com/register>. Without it the app works, but the rate limit is much stricter and you will quickly see "Terlalu banyak permintaan". |

## Scripts

| Command                           | What it does                                     |
| --------------------------------- | ------------------------------------------------ |
| `npm run dev`                     | Vite dev server.                                 |
| `npm run build`                   | Type-check and build to `dist/`.                 |
| `npm run preview`                 | Serve the production build.                      |
| `npm run typecheck`               | TypeScript only.                                 |
| `npm run lint`                    | oxlint.                                          |
| `npm run format` / `format:check` | Prettier (with the Tailwind class-order plugin). |
| `npm test` / `test:watch`         | Vitest once / in watch mode.                     |

## Architecture

```mermaid
flowchart LR
  Browser --> App["React SPA<br/>(Vite, static on Vercel)"]
  App --> Pages["pages/<br/>compose features"]
  Pages --> Vehicles["features/vehicles"]
  Pages --> Routes["features/routes"]
  Pages --> Trips["features/trips"]
  Vehicles & Routes & Trips --> Query["TanStack Query<br/>cache, retry, polling"]
  Query --> Client["lib/http client<br/>+ lib/jsonapi"]
  Client --> MBTA[(MBTA V3 API)]
  Vehicles -. lazy .-> Map["Leaflet map"] --> OSM[(OpenStreetMap tiles)]
```

```
src/
  app/          App, providers, router, React Query config (retry rules)
  pages/        VehiclesPage + VehicleFilterBar (joins routes + trips into vehicle filters)
  features/
    vehicles/   list, pagination total, detail popup, map
    routes/     route list for the filter
    trips/      trip list for the filter
  components/   generic UI: Button, Pagination, MultiSelectInfinite, ProgressBar, CenteredProgress, ...
  hooks/        URL pagination, IntersectionObserver, simulated progress, ...
  lib/          http client, JSON:API helpers, MBTA route types
  styles/       Tailwind entry (@theme tokens) + Sass mixins
  utils/        date/number formatting, WCAG color contrast, pagination math
```

Each feature keeps the same layers, and features never import each other (they are combined in `pages/`):

| Layer      | Path                     | Role                                                                                                        |
| ---------- | ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| api        | `features/*/api/`        | Fetch functions and query keys. Build the MBTA query (filters, `page[offset]`, sparse `fields`, `include`). |
| utils      | `features/*/utils/`      | Pure mappers from JSON:API resources to UI types, status and type labels.                                   |
| hooks      | `features/*/hooks/`      | React Query hooks (`useQuery`, `useInfiniteQuery`) and URL state.                                           |
| components | `features/*/components/` | Feature UI built on `components/`.                                                                          |

### MBTA endpoints used

| Endpoint             | Used for                           | Main params                                                                                                    |
| -------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `GET /vehicles`      | Vehicle list and total count       | `filter[route]` or `filter[trip]`, `page[limit]`, `page[offset]`, `sort=label`, `include=route`, `fields[...]` |
| `GET /vehicles/{id}` | Detail popup                       | `include=route,trip,stop`                                                                                      |
| `GET /routes`        | Route filter (infinite)            | `page[limit]=30`, `page[offset]`, `sort=sort_order`                                                            |
| `GET /trips`         | Trip filter (infinite)             | `filter[route]` (required), `filter[date]`, `page[limit]=30`, `page[offset]`, `include=route`                  |
| `GET /schedules`     | Departure time of each trip option | `filter[trip]` (one page of trips), `filter[stop_sequence]=first`                                              |

## Requirement mapping

| Requirement                                                                   | Where and how                                                                                                                                                                                    |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Fetch vehicles from the REST API**                                          | `features/vehicles/api/vehicles.api.ts` through the `fetch` wrapper in `lib/http/client.ts` (timeout, API key, typed `ApiError`); JSON:API `included` is resolved in `lib/jsonapi/normalize.ts`. |
| **Cards: label, status, lat/long, last update**                               | `features/vehicles/components/VehicleCard.tsx`.                                                                                                                                                  |
| **Pagination: range, page size, page count, buttons**                         | `components/ui/Pagination.tsx`, state in the URL via `hooks/usePaginationParams.ts`. See [Pagination](#pagination).                                                                              |
| **Route and trip filters, dropdown, multiple, infinite scroll**               | `components/ui/MultiSelectInfinite.tsx` (Headless UI combobox + IntersectionObserver), data from `useInfiniteRoutes` / `useInfiniteTrips`, wired in `pages/VehicleFilterBar.tsx`.                |
| **Vehicle detail popup (label, status, lat/long, update, route, trip, more)** | `features/vehicles/components/VehicleDetailModal.tsx` + `VehicleDetailContent.tsx`, opened with `?vehicle=<id>`.                                                                                 |
| **(Bonus) Map**                                                               | `features/vehicles/components/VehicleMap.tsx`: Leaflet + OpenStreetMap, lazy-loaded as its own chunk; marker rotates with the bearing.                                                           |
| **Loading indicator on every page and popup**                                 | `components/feedback/TopProgressBar.tsx`, `components/ui/CenteredProgress.tsx`, skeletons in the grid and the popup.                                                                             |
| **Easy-to-understand error messages**                                         | `lib/http/error-messages.ts` maps network, timeout, 400/403/404/429/5xx to Indonesian messages; `ErrorState` always has a retry button.                                                          |
| **Tailwind**                                                                  | Tailwind v4 for layout and utilities; Sass CSS Modules for the card, progress and map marker.                                                                                                    |
| **Functional components and hooks**                                           | Everything is function components; custom hooks in `hooks/` and `features/*/hooks/`.                                                                                                             |
| **(Bonus) TypeScript**                                                        | Strict mode with `noUncheckedIndexedAccess`; typed JSON:API resources in `lib/jsonapi/types.ts` and `types/mbta.ts`.                                                                             |

## Key decisions

- **Vite instead of Next.js.** It is a client-only app with no SEO or server needs, and the MBTA API can be called from the browser. A static Vite build keeps the setup small and deploys as plain files.
- **Server-side pagination.** The list uses `page[limit]` / `page[offset]`, so the browser only loads one page of vehicles.
- **State in the URL.** Page, page size, routes, trips and the open vehicle are search params, so any view can be shared or reloaded and the back button closes the popup.
- **React Query for all server data.** `keepPreviousData` keeps the old page on screen (dimmed) while the next one loads, `useInfiniteQuery` drives the dropdowns, and vehicle data polls every 30 seconds while the tab is visible.
- **Headless UI instead of a component library.** It gives the combobox and dialog correct keyboard and screen-reader behavior while every component is still styled by hand with Tailwind.
- **Labels for Indonesian users.** Statuses and vehicle types are translated in the UI; the raw API values stay available (tooltip and `data-status`).

### Pagination

MBTA does not return a total count, only `first`, `next` and `last` links.

- Total pages come from the offset in `links.last`.
- Total vehicles = last page offset + number of items on the last page, fetched with a light request (`fields[vehicle]=label`).
- The total query is keyed by filters and page size only, so moving between pages does not refetch it. On the last page no extra request is made.
- If live data shrinks and the current page no longer exists, the page is moved to the last page.

### Filters

- `/trips` returns 400 without a filter, so the trip dropdown is disabled until a route is chosen, then loads trips for those routes on today's service date in Boston time (service runs until about 3 AM).
- MBTA does not allow `filter[trip]` together with other filters. When trips are selected only `filter[trip]` is sent; those trips belong to the selected routes, so the result is the same.
- MBTA has no text search: `/routes` and `/trips` only accept exact filters such as `filter[id]` (`filter[name]=Red` or `?q=Red` returns "Unsupported filter"). So the search box works on the client: once the user stops typing (300 ms), the remaining pages are loaded one by one and searched by name, description and ID. Pages stay in the React Query cache, so later searches need no requests.

### Status and vehicle type labels

| `current_status` | Label            | Color |
| ---------------- | ---------------- | ----- |
| `IN_TRANSIT_TO`  | Dalam perjalanan | Blue  |
| `INCOMING_AT`    | Segera tiba      | Amber |
| `STOPPED_AT`     | Berhenti         | Green |
| empty            | Tidak diketahui  | Gray  |

| Route `type`   | Label          | Examples                                   |
| -------------- | -------------- | ------------------------------------------ |
| 0 (light rail) | LRT            | Green Line B/C/D/E, Mattapan               |
| 1 (subway)     | MRT            | Red, Orange, Blue Line                     |
| 2              | Kereta komuter | Commuter Rail                              |
| 3              | Bus            | 28, Silver Line, rail replacement shuttles |
| 4              | Kapal feri     | Ferry                                      |

Status is never shown by color alone: every badge has an icon and text.

## Trade-offs and known limitations

- **The API key is public.** `VITE_*` values are bundled into the JavaScript. That is acceptable for a free, read-only MBTA key, but a key with real permissions would need a server proxy.
- **The progress percentage is an estimate.** `fetch` gives no progress for responses this small, so the percentage rises quickly, holds at 90% and only reaches 100% when the data has arrived.
- **Rate limits.** MBTA does not expose its `x-ratelimit-*` headers to the browser (CORS), so the app cannot know when the limit resets. On 429 it does not retry automatically and pauses polling; the user retries manually.
- **Live data moves between pages.** Vehicles appear and disappear, so a vehicle can shift to another page between refreshes. Sorting by label keeps the order stable.
- **Searching loads the whole list.** Because search runs on the client, the first search loads every page of that list: about 6 requests for routes, and for the trips of a busy route 10–16 pages, each with one extra `/schedules` request for departure times. With an API key this is well within the limit; without one it can hit 429, which stops the loading and shows the error. If the schedule request fails, trips are still listed without times.
- **Unscheduled trips are not in the trip dropdown.** Extra trips MBTA adds during the day have IDs like `ADDED-1585118365` (common on the Red and Green Lines). Vehicles report them, but `/trips` does not return them, so they cannot be picked from the dropdown. Filtering by URL (`?route=Red&trip=ADDED-...`) still works. Bus routes such as 111 or 116 usually run scheduled trips only, so they are the easiest to test the trip filter with.
- **Official route colors are not always readable.** For example white on Orange Line orange is 2.5:1; chip text switches to black or white automatically to meet WCAG AA.

## Deployment

Deployed to Vercel as a static site (Vite preset, output `dist`).

- `vercel.json` rewrites every path to `index.html`, so reloading any URL works.
- Set `VITE_MBTA_API_KEY` in the Vercel project for Production and Preview. It is read at build time, so redeploy after changing it.
- No serverless functions: the browser calls MBTA directly, so rate limits apply per visitor's IP.

## Testing

```bash
npm test
```

180 tests in 48 files, all passing. Every component has its own test file next to it (`*.test.tsx`). They cover:

- **HTTP client:** URL building, JSON:API errors, timeout vs cancel, 429 with retry time (`lib/http/*.test.ts`).
- **JSON:API helpers:** offsets from pagination links, resolving `included` (`lib/jsonapi/*.test.ts`).
- **Mappers and labels:** vehicles, detail (route, trip, stop, direction, carriages), routes, trips, status and vehicle types (`features/*/utils/*.test.ts`, `lib/mbta/route-type.test.ts`).
- **Filters:** `filter[trip]` vs `filter[route]`, URL parsing and resetting the page (`vehicle-utils.test.ts`, `useVehicleFilterParams.test.tsx`).
- **Utils:** page items with ellipses, item range, Boston service date, relative time, WCAG contrast (`utils/*.test.ts`, `trip-utils.test.ts`).
- **Hooks:** URL pagination parsing, simulated progress and debounce with fake timers (`hooks/*.test.ts`), retry rules (`app/query-client.test.ts`).
- **Components:** every component in `components/`, `features/vehicles/components/` and `pages/`: rendering, accessible names and roles, states (loading, empty, error, stale data), and interactions. Highlights: `Pagination` (range, disabled buttons, page size), `MultiSelectInfinite` (multi-select, chips, search that loads every page, infinite load), `CenteredProgress` (percentage, 100% on finish, frozen label), `VehicleFilterBar` (trip options with departure time, dropping trips when a route is removed), `VehicleMap` (with a stubbed `react-leaflet`), `ErrorBoundary` and `RouteErrorPage`.
- **Routing:** unknown URLs show the Indonesian 404 page with a link back to the list (`app/router.test.tsx`).
- **Integration:** `pages/VehiclesPage.test.tsx` renders the real page with React Query and the router against MSW handlers that follow MBTA's rules (no total count, required trip filter, no trip + route combination): loading, pagination and URL, loading labels for page vs filter changes, route and trip filters, detail popup, server error with retry, and the empty state.

CI runs type-check, lint, format check, tests and build on every push (`.github/workflows/ci.yml`).

## Future improvements

- A small server proxy to keep the API key private and cache responses for all visitors.
- Show all vehicles of the selected routes on one map, not only in the detail popup.
- Server-side search for routes once an endpoint supports it.

## Credits

- Data: [MBTA V3 API](https://api-v3.mbta.com).
- Map: [Leaflet](https://leafletjs.com) with tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Icons: [Tabler Icons](https://tabler.io/icons) (MIT) for the UI and the bus favicon, [Lucide](https://lucide.dev) (ISC) for vehicle types, both through [react-icons](https://react-icons.github.io/react-icons).
- Color palette based on the [Transjakarta](https://transjakarta.co.id) website.
