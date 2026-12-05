# CLAUDE.md – Yamuway

## What this app is
**Yamuway** ("Yamu" = "let's go" in Sinhala + "way"). Tagline: *"Let's go, Sri Lanka."*
A web app for travelling inside Sri Lanka, for both Sri Lankans and foreign tourists. The user gives:
- **Start location** (current GPS location, or typed)
- **Destination / area** (optional – if empty, the app suggests a round trip)
- **Number of days** (1, 2, 3 … up to 7 for MVP)
- **Transport mode**: bike, car, van, private bus, public bus
- **Interests** (optional): nature, beaches, temples/history, waterfalls, wildlife, hiking, food
- **Group size** (number of people)
- **Budget**: Low / Medium / High (or "show all three")

### Multi-leg journeys (core feature)
A trip is a list of **legs**, and each leg can use a different mode. Example:
Galle → Moratuwa (bus/car) → Jaffna (train) → 3 days around Jaffna (hired van) → return.
- The app shows **2–3 route options** to reach the destination (e.g. train+van, drive all the way, night bus+tuk/van) with time and cost for each, and the user picks one.
- "Getting there" and "travelling around" are separate: the main leg (train/bus/drive) and a **local vehicle** at the destination (van/car/tuk/bike hire).
- Each day visits a **different set of places** – no repeats across days.

### Budget packages
Every plan comes in **Low / Medium / High** packages. The route and places stay mostly the same; what changes:
- Stay: guesthouse/homestay → mid-range hotel → top hotel
- Food: local eateries → mid restaurants → hotel/premium restaurants
- Transport: public bus / 3rd class → 2nd class / shared → 1st class AC / private van
Show an estimated total per person and per group, with a per-category breakdown.

The app returns a **day-by-day roadmap**:
- Route on a map for each day
- Places to visit along the route (with rough time to spend at each)
- Restaurants / places to eat (breakfast, lunch, dinner) near the route
- A place to stay for each night when the trip is more than 1 day
- Approximate distance and travel time per day

## Tech stack
- **Next.js (App Router) + TypeScript**
- **Tailwind CSS** for styling, mobile-first (most users will be on phones)
- **Geoapify** (free plan, no credit card, 3,000 credits/day): Geocoding + reverse geocoding, Address Autocomplete, Places API (attractions, restaurants, hotels), Routing API (distance/time), map tiles. Show "Powered by Geoapify" and "© OpenStreetMap contributors" attribution on the page (required by the free plan).
- **Leaflet** (react-leaflet) to show the map with Geoapify tiles
- Wrap all map/geo calls in one module (`lib/geo.ts`) so we can switch provider (e.g. to Google Maps) later without touching the rest of the app
- **Claude API** to turn the raw places + route data into a sensible day-by-day plan (JSON output)
- **Supabase** for saved trips and login (added after MVP)
- **Vercel** for hosting

## Planning rules (domain logic)
- Max comfortable travel per day (guidance, adjustable in one config file):
  - bike: ~150 km, car/van: ~250 km, private bus: ~200 km, public bus: ~120 km
- Driving in Sri Lanka is slow (hill country roads especially) – always use real route times from the Geoapify Routing API, not straight-line distance.
- **Public bus**: map providers have little reliable bus data for Sri Lanka. Use road time × 1.5 as an estimate and clearly label it "approximate". Prefer stops near main towns / bus stands.
- Each day: start ~7:00–8:00, end by ~18:00–19:00, include a lunch stop around 12:00–14:00 and a dinner stop.
- Last stop of each day (except the final day) must be near the night's accommodation.
- **Trains**: Sri Lanka Railways has no public API and schedules change often (e.g. the Northern line had cyclone closures and reduced-day schedules in 2026). Store train services in our own DB table (`train_services`: name, from, to, days of week, departure, arrival, classes, last_verified date). Show "last verified" on every train and a link to check the official railway site before booking.
- **Prices** (van hire per day, room rates per tier, meal costs, ticket fares) live in a DB table `price_estimates` with region, tier and last_updated – always shown as estimates, never as exact prices.
- Never invent places. Only use places returned by the Geoapify Places API. Claude may only choose and order them.

## Code rules
- Keep API keys only in `.env.local`. Never commit `.env*` files. Never expose server keys to the browser – call Geoapify and the Claude API from server routes (`app/api/...`). The key lives in `.env.local` as `GEOAPIFY_API_KEY`.
- Keep Geoapify usage low: debounce autocomplete (~300 ms, min 3 characters), cache results where possible.
- Small, focused components. Shared types in `lib/types.ts`.
- Transport speed limits and other tunable numbers live in `lib/config.ts`.
- UI text in English for now; keep strings easy to translate to Sinhala/Tamil later.
- After each feature: run `npm run build` and `npm run lint` and fix errors before saying it's done.

## Build order (MVP)
1. Trip form page (start, destination, days, transport, interests, group size, budget) – UI only, with the Yamuway name and tagline in the header
2. Get current location (browser geolocation) + place autocomplete
3. Server route: fetch route + nearby attractions/restaurants/hotels from Geoapify
4. Server route: send that data to Claude API → get day-by-day plan as JSON
5. Results page: day tabs, timeline list, map with route and markers
6. Multi-leg route options (train/bus/drive + local vehicle hire) using the `train_services` table
7. Low / Medium / High budget packages using the `price_estimates` table
8. Loading states, error handling, mobile polish
9. (After MVP) save/share trips, login, Sinhala UI, admin page to update trains and prices

## Test case (use this to check the planner)
Start: Galle. Destination: Jaffna. 3 days in Jaffna. Group of 4.
Expected option A: Galle → Moratuwa → train to Jaffna → hired van for 3 days → return by train.
Day ideas: Day 1 Jaffna town (Fort, Public Library, Nallur Kovil evening puja);
Day 2 islands (Kayts, Nainativu/Nagadeepa by ferry, Casuarina beach);
Day 3 north coast (Keerimalai, Dambakola Patuna, Point Pedro, Manalkadu dunes).
