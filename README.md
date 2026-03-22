# Mapr

Mapr is a locally run browser app for visualizing live geo-based data on a 3D globe.

It includes:

- Live flight tracking from OpenSky Network
- Aviation weather overlays from AviationWeather.gov for METAR, TAF, SIGMET, G-AIRMET, and PIREP context
- FAA Graphic TFR / NOTAM area overlays for active restriction and hazard polygons
- Satellite tracking from CelesTrak TLE data with propagated orbital trails
- Maritime vessel tracking from optional AISHub AIS data plus Digitraffic / Fintraffic fallback coverage
- Marine station overlays from NOAA NDBC buoys and NOAA CO-OPS water level/current stations
- EMODnet Human Activities route-density overlay for annual all-vessel traffic context
- Road traffic incidents aggregated from Digitraffic / Fintraffic Road, open Main Roads WA feeds, and NZTA highway event feeds
- Earthquake overlays from the USGS public GeoJSON feeds
- USGS Water Services gauges for streamflow and gage height
- Wildfire, storm, and volcano overlays from NASA EONET plus NSW RFS and ACT ESA incident feeds, with optional NASA FIRMS active-fire hotspots
- Optional AirNow AQI monitor observations for smoke and industrial air-quality context
- NOAA / NWS active weather-alert polygons
- NOAA radar base reflectivity imagery overlay
- NOAA surface weather and ocean observation station markers
- NOAA / NHC active hurricane and tropical cyclone tracks
- Global CAP alert overlays from selected official Common Alerting Protocol feeds, including Australia emergency warning sources
- GDELT GeoJSON overlays for all mapped news geography from the last 12 hours, with optional filtering
- Toggleable layers and camera-bound feed queries to stay within free-tier limits
- Automatic 2D fallback mode for machines without reliable WebGL or DRI acceleration

## Run

```bash
cp .env.example .env
# edit .env if you want optional API-backed layers
python3 mapr.py
```

Or if you want to start only the Node server:

```bash
npm start
```

Then open `http://127.0.0.1:8000`.

## UI And Compatibility

- The app now starts in a lighter 2D Leaflet mode by default to avoid common Linux DRI3 and software-rendering issues.
- You can still try the 3D globe manually by opening `http://127.0.0.1:8000/?mode=globe`.
- The new `Graphics profile` control lets you switch between `performance`, `balanced`, and `detail`.
- The `Location` panel includes preset region scopes such as `NA`, `EMEA`, `APAC`, and `Oceania`, which move the map and scope feed refreshes to that region until you return to `Viewport`.
- For low-end machines, use `performance`.

## OpenSky Flight Tracking

```bash
OPENSKY_CLIENT_ID="your_client_id"
OPENSKY_CLIENT_SECRET="your_client_secret"
```

If those values are present in `.env`, the local server automatically uses OpenSky OAuth2 client credentials for flight polling. If they are missing, the app falls back to anonymous OpenSky access.

## AISHub Maritime Tracking

```bash
AISHUB_USERNAME="your_aishub_username"
```

If `AISHUB_USERNAME` is present in `.env`, the maritime layer adds AISHub vessel positions for the current viewport and falls back to Digitraffic / Fintraffic if AISHub is unavailable. Without it, the layer uses Digitraffic only.

## NASA FIRMS Active Fires

```bash
FIRMS_MAP_KEY="your_firms_map_key"
```

If `FIRMS_MAP_KEY` is present in `.env`, the wildfire portion of the Natural Events layer adds near-real-time NASA FIRMS hotspot detections from the VIIRS SNPP, NOAA-20, and NOAA-21 NRT feeds. Without it, wildfire coverage falls back to NASA EONET only.

## AirNow Air Quality

```bash
AIRNOW_API_KEY="your_airnow_api_key"
```

If `AIRNOW_API_KEY` is present in `.env`, the `Air Quality` layer queries the current viewport against AirNow monitoring-site observations and adds per-monitor AQI summaries into the incident feed. The app groups multiple pollutant observations by site and surfaces the highest AQI at each monitor.

## Notes

- OpenSky anonymous access still works for `/states/all`, but authenticated OAuth2 client credentials improve rate limits. OpenSky deprecated basic username/password authentication on March 18, 2026.
- Satellite tracking in this app uses CelesTrak orbital data and `satellite.js` propagation because OpenSky is an aircraft data provider, not a satellite provider.
- The maritime layer uses AISHub when `AISHUB_USERNAME` is configured and falls back to Digitraffic / Fintraffic open AIS endpoints. Digitraffic coverage is focused on Finnish waterways, and AISHub accounts are subject to AISHub contributor access rules and rate limits.
- The road traffic layer now aggregates Digitraffic road traffic announcements for Finland, Live Traffic NSW incidents for New South Wales, VicRoads unplanned disruptions for Victoria, open Main Roads WA incidents, road closures, roadworks, and traffic signal outages for Western Australia, and open NZTA highway event feeds for New Zealand with no API key.
- If you set `API_511_ORG_KEY` in `.env`, the road traffic layer also includes 511.org Bay Area traffic events.
- Earthquake overlays use the USGS public summary feeds and can be filtered by feed window and magnitude.
- USGS Water uses the USGS instantaneous values service for recent streamflow (`00060`) and gage height (`00065`) readings at active stream sites. It is intended for zoomed-in situational awareness, not nation-scale views.
- Marine Stations uses NOAA NDBC active station metadata and NOAA CO-OPS station metadata with no API key. It surfaces buoy, coastal, water-level, and current-meter station locations in the current view.
- EMODnet Density uses the EMODnet Human Activities WMS layer `routedensity_allavg` from `https://ows.emodnet-humanactivities.eu/wms?` for annual all-vessel route density context.
- Aviation weather overlays use the Aviation Weather Center Data API and render METARs, TAFs, PIREPs, SIGMETs, and G-AIRMETs as viewport-scoped operational context around airports and routes.
- NOTAM area overlays use FAA Graphic TFR data and render only active notices that publish usable area geometry. Active FAA notices without published geometry are counted in status text but are not drawn on the map.
- Fire, storm, and volcano overlays use NASA EONET plus NSW RFS major incidents and ACT ESA current incidents where those Australian feeds match the selected wildfire or storm categories. Wildfire hotspots additionally use NASA FIRMS when `FIRMS_MAP_KEY` is configured. FIRMS day range is clamped to the API's 1-5 day limit.
- Air quality overlays use the AirNow monitoring-site data API with viewport bounding boxes and require `AIRNOW_API_KEY`.
- NWS alerts use the `api.weather.gov/alerts/active` GeoJSON feed and render only alerts with usable geometry.
- NOAA radar uses NOAA's ArcGIS radar base reflectivity map service as a live imagery overlay.
- NOAA surface observations use NOAA's ArcGIS surface observation service and render recent station markers inside the current view.
- Hurricane tracks use the NHC active KML index and active advisory/forecast KML products, so the layer can be empty when no storms are active.
- Global CAP currently pulls selected official CAP feeds from MeteoAlarm Europe, the USGS Volcano Notification Service, NSW Rural Fire Service major incidents, SA Country Fire Service alerts, and ACT Emergency Services Agency incidents, and renders only alerts that publish usable geometry such as polygons, circles, or points.
- The GDELT layer uses GDELT's live GeoJSON feed and now runs curated violent-crime, terror, conflict, and critical-incident searches across the last 12 hours by default. The optional filter box adds one extra exact phrase such as `"mass shooting"` or `"missile strike"` on top of those presets.
- The frontend loads CesiumJS and `satellite.js` from public CDNs. The app itself runs locally, but it still needs internet access for live data and those libraries.
- The Node server binds to `127.0.0.1` by default so it stays local-only unless you override `HOST`.
