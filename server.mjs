import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
const port = Number.parseInt(process.env.PORT ?? "8000", 10);
const host = process.env.HOST ?? "127.0.0.1";
const envPath = path.join(__dirname, ".env");

const OPEN_SKY_TOKEN_URL =
  "https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token";
const OPEN_SKY_STATES_URL = "https://opensky-network.org/api/states/all";
const CELESTRAK_URL = "https://celestrak.org/NORAD/elements/gp.php";
const AISHUB_MARITIME_URL = "https://data.aishub.net/ws.php";
const DIGITRAFFIC_MARINE_LOCATIONS_URL = "https://meri.digitraffic.fi/api/ais/v1/locations";
const DIGITRAFFIC_MARINE_VESSELS_URL = "https://meri.digitraffic.fi/api/ais/v1/vessels";
const DIGITRAFFIC_ROAD_TRAFFIC_ANNOUNCEMENTS_URL = "https://tie.digitraffic.fi/api/traffic-message/v2/traffic-announcements";
const LIVE_TRAFFIC_NSW_INCIDENTS_URL = "https://data.livetraffic.com/traffic/hazards/incident.json";
const VICTORIA_UNPLANNED_DISRUPTIONS_URL = "https://data-exchange-api.vicroads.vic.gov.au/opendata/disruptions/v2/unplanned";
const MAINROADS_WA_FEEDS = [
  {
    id: "mainroads-wa-incidents",
    source: "Main Roads WA Incidents",
    coverage: "Western Australia roads",
    url: "https://services2.arcgis.com/cHGEnmsJ165IBJRM/arcgis/rest/services/WebEoc_RoadIncidents/FeatureServer/1/query",
    provider: "Main Roads WA",
    datasetUrl: "https://catalogue.data.wa.gov.au/dataset/mrwa-webeoc-road-incidents",
    fallbackType: "road incident",
  },
  {
    id: "mainroads-wa-closures",
    source: "Main Roads WA Road Closures",
    coverage: "Western Australia roads",
    url: "https://services2.arcgis.com/cHGEnmsJ165IBJRM/arcgis/rest/services/WebEoc_RoadClosures/FeatureServer/0/query",
    provider: "Main Roads WA",
    datasetUrl: "https://catalogue.data.wa.gov.au/dataset/mrwa-webeoc-road-closures",
    fallbackType: "road closure",
  },
  {
    id: "mainroads-wa-roadworks",
    source: "Main Roads WA Roadworks",
    coverage: "Western Australia roads",
    url: "https://services2.arcgis.com/cHGEnmsJ165IBJRM/arcgis/rest/services/WebEoc_Roadworks/FeatureServer/2/query",
    provider: "Main Roads WA",
    datasetUrl: "https://catalogue.data.wa.gov.au/dataset/mrwa-webeoc-roadworks",
    fallbackType: "roadworks",
  },
  {
    id: "mainroads-wa-signals",
    source: "Main Roads WA Traffic Signals",
    coverage: "Western Australia roads",
    url: "https://services2.arcgis.com/cHGEnmsJ165IBJRM/arcgis/rest/services/WebEoc_TrafficSignals/FeatureServer/3/query",
    provider: "Main Roads WA",
    datasetUrl: "https://catalogue.data.wa.gov.au/dataset/mrwa-webeoc-traffic-signal-outage",
    fallbackType: "traffic signal outage",
  },
];
const NZTA_TRAFFIC_FEEDS = [
  {
    id: "nzta-road-events",
    source: "NZTA Road Events",
    coverage: "New Zealand state highways",
    url: "https://services.arcgis.com/CXBb7LAjgIIdcsPt/arcgis/rest/services/NZTA_Highway_Information/FeatureServer/0/query",
    provider: "NZ Transport Agency Waka Kotahi",
    datasetUrl: "https://services.arcgis.com/CXBb7LAjgIIdcsPt/arcgis/rest/services/NZTA_Highway_Information/FeatureServer/0",
    fallbackType: "road event",
  },
  {
    id: "nzta-road-area-events",
    source: "NZTA Road Area Events",
    coverage: "New Zealand state highways",
    url: "https://services.arcgis.com/CXBb7LAjgIIdcsPt/arcgis/rest/services/NZTA_Highway_Information/FeatureServer/1/query",
    provider: "NZ Transport Agency Waka Kotahi",
    datasetUrl: "https://services.arcgis.com/CXBb7LAjgIIdcsPt/arcgis/rest/services/NZTA_Highway_Information/FeatureServer/1",
    fallbackType: "road area event",
  },
];
const AUSTRALIA_TRAFFIC_FEEDS = [
  {
    id: "nsw-live-traffic",
    source: "Live Traffic NSW",
    coverage: "New South Wales roads",
    url: LIVE_TRAFFIC_NSW_INCIDENTS_URL,
    provider: "Transport for NSW",
    datasetUrl:
      "https://opendata.transport.nsw.gov.au/data/dataset/live-traffic-nsw/resource/f2bd3d60-3070-4479-931c-28ebb215315d",
    fallbackType: "road incident",
  },
  {
    id: "vic-unplanned-disruptions",
    source: "VicRoads Unplanned Disruptions",
    coverage: "Victoria roads",
    url: VICTORIA_UNPLANNED_DISRUPTIONS_URL,
    provider: "Department of Transport and Planning Victoria / VicRoads",
    datasetUrl:
      "https://discover.data.vic.gov.au/dataset/unplanned-disruptions-road/resource/f85a41e7-0803-4a3b-8316-329f87e4716c",
    fallbackType: "road disruption",
  },
];
const OPEN511_TRAFFIC_EVENTS_URL = "https://api.511.org/traffic/events";
const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";
const GDELT_GEOJSON_API_URL = "https://api.gdeltproject.org/api/v1/gkg_geojson";
const FAA_TFR_GEOJSON_URL =
  "https://tfr.faa.gov/geoserver/TFR/ows?service=WFS&version=1.1.0&request=GetFeature&typeName=TFR:V_TFR_LOC&maxFeatures=300&outputFormat=application/json&srsname=EPSG:4326";
const FAA_TFR_LIST_URL = "https://tfr.faa.gov/tfrapi/getTfrList";
const FAA_TFR_NOSHAPE_URL = "https://tfr.faa.gov/tfrapi/noShapeTfrList";
const GDELT_SIGNAL_PROFILES = [
  {
    id: "violentCrime",
    label: "Violent Crime",
    query:
      '"mass shooting" OR "active shooter" OR "mass stabbing" OR "hostage situation" OR "armed standoff" OR "barricaded suspect" OR "school shooting" OR "officer involved shooting"',
  },
  {
    id: "terror",
    label: "Terror / Militant Attack",
    query:
      '"terror attack" OR "terrorist attack" OR "suicide bombing" OR "car bomb" OR "IED attack" OR "improvised explosive device" OR "vehicle ramming" OR "knife attack"',
  },
  {
    id: "conflict",
    label: "Conflict / War",
    query:
      '"missile strike" OR "drone strike" OR "rocket attack" OR "artillery strike" OR "shelling" OR "armed clashes" OR "heavy fighting" OR "airstrike"',
  },
  {
    id: "criticalIncident",
    label: "Critical Incident",
    query:
      '"mass casualty incident" OR "hazmat incident" OR "chemical spill" OR "industrial explosion" OR "refinery fire" OR "train derailment" OR "building collapse" OR "shelter in place"',
  },
];
const NWS_ALERTS_URL = "https://api.weather.gov/alerts/active";
const NHC_ACTIVE_KML_URL = "https://www.nhc.noaa.gov/gis/kml/nhc_active.kml";
const NOAA_SURFACE_OBS_LAYER_URL = "https://mapservices.weather.noaa.gov/vector/rest/services/obs/surface_obs/MapServer/10/query";
const NDBC_ACTIVE_STATIONS_URL = "https://www.ndbc.noaa.gov/activestations.xml";
const NOAA_COOPS_STATIONS_URL = "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json";
const USGS_WATER_SERVICES_IV_URL = "https://waterservices.usgs.gov/nwis/iv/";
const AIRNOW_OBSERVATIONS_URL = "https://www.airnowapi.org/aq/data/";
const AVIATION_WEATHER_BASE_URL = "https://aviationweather.gov/api/data";
const FIRMS_API_BASE_URL = "https://firms.modaps.eosdis.nasa.gov/api/area/csv";
const FIRMS_SOURCE_IDS = ["VIIRS_SNPP_NRT", "VIIRS_NOAA20_NRT", "VIIRS_NOAA21_NRT"];
const FIRMS_PORTAL_URL = "https://firms.modaps.eosdis.nasa.gov/";
const NSW_RFS_MAJOR_INCIDENTS_JSON_URL = "http://www.rfs.nsw.gov.au/feeds/majorIncidents.json";
const ACT_ESA_CURRENT_INCIDENTS_URL = "http://esa.act.gov.au/feeds/currentincidents.xml";
const GLOBAL_CAP_FEEDS = [
  {
    id: "meteoalarm-europe",
    label: "MeteoAlarm Europe",
    provider: "EUMETNET / MeteoAlarm",
    url: "https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-rss-europe",
    format: "syndication",
    maxEntries: 16,
  },
  {
    id: "usgs-volcanoes",
    label: "USGS Volcano Notices",
    provider: "U.S. Geological Survey",
    url: "https://volcanoes.usgs.gov/hans2/cap/rss/",
    format: "syndication",
    maxEntries: 16,
  },
  {
    id: "nsw-rfs-cap",
    label: "NSW RFS Major Incidents",
    provider: "NSW Rural Fire Service",
    url: "http://www.rfs.nsw.gov.au/feeds/majorIncidentsCAP.xml",
    format: "cap-direct",
  },
  {
    id: "sa-cfs-cap",
    label: "SA CFS Alerts",
    provider: "SA Country Fire Service",
    url: "https://data.eso.sa.gov.au/prod/cfs/criimson/alertsa-fire.xml",
    format: "cap-direct",
  },
  {
    id: "act-esa-cap",
    label: "ACT ESA CAP Incidents",
    provider: "ACT Emergency Services Agency",
    url: "https://data.esa.act.gov.au/feeds/esa-cap-incidents.xml",
    format: "cap-direct",
  },
];
const METEOALARM_REGION_CENTERS = new Map([
  ["AD", { latitude: 42.5063, longitude: 1.5218 }],
  ["BA", { latitude: 43.9159, longitude: 17.6791 }],
  ["CH", { latitude: 46.8182, longitude: 8.2275 }],
  ["CY", { latitude: 35.1264, longitude: 33.4299 }],
  ["DE", { latitude: 51.1657, longitude: 10.4515 }],
  ["DK", { latitude: 56.2639, longitude: 9.5018 }],
  ["EE", { latitude: 58.5953, longitude: 25.0136 }],
  ["ES", { latitude: 40.4637, longitude: -3.7492 }],
  ["FR", { latitude: 46.2276, longitude: 2.2137 }],
  ["GR", { latitude: 39.0742, longitude: 21.8243 }],
  ["HR", { latitude: 45.1, longitude: 15.2 }],
  ["IL", { latitude: 31.0461, longitude: 34.8516 }],
  ["IS", { latitude: 64.9631, longitude: -19.0208 }],
  ["IT", { latitude: 41.8719, longitude: 12.5674 }],
  ["LT", { latitude: 55.1694, longitude: 23.8813 }],
  ["LV", { latitude: 56.8796, longitude: 24.6032 }],
  ["ME", { latitude: 42.7087, longitude: 19.3744 }],
  ["NO", { latitude: 60.472, longitude: 8.4689 }],
  ["PL", { latitude: 51.9194, longitude: 19.1451 }],
  ["PT", { latitude: 39.3999, longitude: -8.2245 }],
  ["RO", { latitude: 45.9432, longitude: 24.9668 }],
  ["SE", { latitude: 60.1282, longitude: 18.6435 }],
  ["UA", { latitude: 48.3794, longitude: 31.1656 }],
]);
const METEOALARM_SEVERITY_MAP = new Map([
  [1, "Minor"],
  [2, "Moderate"],
  [3, "Severe"],
  [4, "Extreme"],
]);
const USGS_EARTHQUAKE_FEEDS = new Map([
  ["significant_hour", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_hour.geojson"],
  ["significant_day", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_day.geojson"],
  ["significant_week", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson"],
  ["significant_month", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson"],
  ["4.5_hour", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_hour.geojson"],
  ["4.5_day", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson"],
  ["4.5_week", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson"],
  ["4.5_month", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson"],
  ["2.5_hour", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson"],
  ["2.5_day", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson"],
  ["2.5_week", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson"],
  ["2.5_month", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson"],
  ["1.0_hour", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/1.0_hour.geojson"],
  ["1.0_day", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/1.0_day.geojson"],
  ["1.0_week", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/1.0_week.geojson"],
  ["1.0_month", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/1.0_month.geojson"],
  ["all_hour", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson"],
  ["all_day", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"],
  ["all_week", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson"],
  ["all_month", "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson"],
]);
const EONET_EVENTS_GEOJSON_URL = "https://eonet.gsfc.nasa.gov/api/v3/events/geojson";
const MAPR_USER_AGENT = "Mapr/1.0 (local geospatial visualizer)";

let openSkyTokenCache = {
  token: null,
  expiresAt: 0,
};
let maritimeMetadataCache = {
  items: new Map(),
  expiresAt: 0,
};
let aishubMaritimeCache = {
  bounds: null,
  vessels: [],
  fetchedAt: 0,
};
let responseCache = new Map();

function getCachedResponse(key) {
  const entry = responseCache.get(key);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt <= Date.now()) {
    responseCache.delete(key);
    return null;
  }
  return entry.payload;
}

async function getOrSetCachedResponse(key, ttlMs, loader) {
  const cached = getCachedResponse(key);
  if (cached) {
    return cached;
  }

  const payload = await loader();
  responseCache.set(key, {
    expiresAt: Date.now() + ttlMs,
    payload,
  });
  return payload;
}

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

const mimeTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "application/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".ico", "image/x-icon"],
]);

async function loadDotEnv() {
  if (!existsSync(envPath)) {
    return;
  }

  const raw = await readFile(envPath, "utf8");
  for (const line of raw.split(/\r?\n/u)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separator = trimmed.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && process.env[key] == null) {
      process.env[key] = value;
    }
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function sendText(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function parseCsvRow(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (character === "," && !inQuotes) {
      values.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  values.push(current);
  return values;
}

function parseCsv(text) {
  const lines = String(text ?? "")
    .split(/\r?\n/u)
    .filter((line) => line.trim().length > 0);

  if (!lines.length) {
    return [];
  }

  const headers = parseCsvRow(lines[0]).map((value) => value.trim());
  return lines.slice(1).map((line) => {
    const values = parseCsvRow(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] ?? "";
    });
    return row;
  });
}

function padAcquisitionTime(value) {
  const digits = String(value ?? "").replace(/\D/gu, "");
  if (!digits) {
    return null;
  }
  return digits.padStart(4, "0").slice(-4);
}

function buildFirmsTimestamp(dateValue, timeValue) {
  const normalizedDate = String(dateValue ?? "").trim();
  const normalizedTime = padAcquisitionTime(timeValue);
  if (!normalizedDate || !normalizedTime) {
    return null;
  }

  const hours = normalizedTime.slice(0, 2);
  const minutes = normalizedTime.slice(2, 4);
  const isoString = `${normalizedDate}T${hours}:${minutes}:00Z`;
  return Number.isNaN(Date.parse(isoString)) ? null : isoString;
}

function normalizeFirmsConfidence(value) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return null;
  }

  const numeric = Number(raw);
  if (Number.isFinite(numeric)) {
    return `${numeric}`;
  }

  const lowered = raw.toLowerCase();
  if (lowered === "l") {
    return "low";
  }
  if (lowered === "n") {
    return "nominal";
  }
  if (lowered === "h") {
    return "high";
  }
  return raw;
}

async function getOpenSkyToken() {
  const clientId = process.env.OPENSKY_CLIENT_ID;
  const clientSecret = process.env.OPENSKY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  if (openSkyTokenCache.token && Date.now() < openSkyTokenCache.expiresAt) {
    return openSkyTokenCache.token;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch(OPEN_SKY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenSky auth failed: ${response.status} ${errorText}`);
  }

  const tokenPayload = await response.json();
  openSkyTokenCache = {
    token: tokenPayload.access_token,
    expiresAt: Date.now() + Math.max((tokenPayload.expires_in ?? 1800) - 30, 60) * 1000,
  };

  return openSkyTokenCache.token;
}

function buildBounds(searchParams) {
  const lamin = Number.parseFloat(searchParams.get("lamin"));
  const lomin = Number.parseFloat(searchParams.get("lomin"));
  const lamax = Number.parseFloat(searchParams.get("lamax"));
  const lomax = Number.parseFloat(searchParams.get("lomax"));

  if ([lamin, lomin, lamax, lomax].some((value) => Number.isNaN(value))) {
    return null;
  }

  const normalized = {
    lamin: Math.max(-90, Math.min(90, Math.min(lamin, lamax))),
    lamax: Math.max(-90, Math.min(90, Math.max(lamin, lamax))),
    lomin: Math.max(-180, Math.min(180, Math.min(lomin, lomax))),
    lomax: Math.max(-180, Math.min(180, Math.max(lomin, lomax))),
  };

  return normalized;
}

function buildAviationWeatherBbox(bounds) {
  if (!bounds) {
    return null;
  }

  return `${bounds.lamin},${bounds.lomin},${bounds.lamax},${bounds.lomax}`;
}

function normalizeFaaTfrTimestamp(value) {
  const digits = String(value ?? "").replace(/\D/gu, "");
  if (digits.length < 12) {
    return null;
  }

  const isoString = `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}T${digits.slice(8, 10)}:${digits.slice(10, 12)}:00Z`;
  return Number.isNaN(Date.parse(isoString)) ? null : isoString;
}

async function handleFlights(req, res) {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host}`);
    const bounds = buildBounds(requestUrl.searchParams);
    const upstreamUrl = new URL(OPEN_SKY_STATES_URL);

    if (bounds) {
      upstreamUrl.searchParams.set("lamin", `${bounds.lamin}`);
      upstreamUrl.searchParams.set("lomin", `${bounds.lomin}`);
      upstreamUrl.searchParams.set("lamax", `${bounds.lamax}`);
      upstreamUrl.searchParams.set("lomax", `${bounds.lomax}`);
    }
    upstreamUrl.searchParams.set("extended", "1");

    const headers = {};
    const token = await getOpenSkyToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const upstream = await fetch(upstreamUrl, { headers });
    if (!upstream.ok) {
      const detail = await upstream.text();
      return sendJson(res, upstream.status, {
        error: "OpenSky request failed",
        detail,
      });
    }

    const data = await upstream.json();
    return sendJson(res, 200, {
      source: "OpenSky Network",
      authenticated: Boolean(token),
      bounds,
      fetchedAt: new Date().toISOString(),
      data,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch flights",
      detail: error.message,
    });
  }
}

async function handleSatelliteCatalog(req, res) {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host}`);
    const group = (requestUrl.searchParams.get("group") ?? "stations").trim().toUpperCase();
    const limit = Math.max(1, Math.min(100, Number.parseInt(requestUrl.searchParams.get("limit") ?? "24", 10)));
    const upstreamUrl = new URL(CELESTRAK_URL);
    upstreamUrl.searchParams.set("GROUP", group);
    upstreamUrl.searchParams.set("FORMAT", "TLE");

    const upstream = await fetch(upstreamUrl);
    if (!upstream.ok) {
      const detail = await upstream.text();
      return sendJson(res, upstream.status, {
        error: "CelesTrak request failed",
        detail,
      });
    }

    const rawTle = await upstream.text();
    const lines = rawTle
      .split(/\r?\n/u)
      .map((line) => line.trimEnd())
      .filter(Boolean);
    const items = [];

    for (let index = 0; index < lines.length; ) {
      let objectName = null;
      let line1 = null;
      let line2 = null;

      if (lines[index]?.startsWith("1 ") && lines[index + 1]?.startsWith("2 ")) {
        line1 = lines[index];
        line2 = lines[index + 1];
        index += 2;
      } else if (
        lines[index + 1]?.startsWith("1 ") &&
        lines[index + 2]?.startsWith("2 ")
      ) {
        objectName = lines[index];
        line1 = lines[index + 1];
        line2 = lines[index + 2];
        index += 3;
      } else {
        index += 1;
        continue;
      }

      const noradCatalogId = line1.slice(2, 7).trim();
      items.push({
        OBJECT_NAME: objectName ?? `NORAD ${noradCatalogId}`,
        OBJECT_ID: noradCatalogId,
        NORAD_CAT_ID: noradCatalogId,
        TLE_LINE1: line1,
        TLE_LINE2: line2,
      });
    }

    return sendJson(res, 200, {
      source: "CelesTrak",
      group,
      fetchedAt: new Date().toISOString(),
      count: Math.min(limit, items.length),
      items: items.slice(0, limit),
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch satellites",
      detail: error.message,
    });
  }
}

async function handleGeocode(req, res) {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host}`);
    const query = (requestUrl.searchParams.get("q") ?? "").trim();
    if (!query) {
      return sendJson(res, 400, {
        error: "Missing location query",
      });
    }

    const upstreamUrl = new URL(NOMINATIM_SEARCH_URL);
    upstreamUrl.searchParams.set("q", query);
    upstreamUrl.searchParams.set("format", "jsonv2");
    upstreamUrl.searchParams.set("limit", "5");
    upstreamUrl.searchParams.set("addressdetails", "1");

    const upstream = await fetch(upstreamUrl, {
      headers: {
        "Accept-Language": "en",
        "User-Agent": MAPR_USER_AGENT,
      },
    });
    if (!upstream.ok) {
      const detail = await upstream.text();
      return sendJson(res, upstream.status, {
        error: "Geocoding request failed",
        detail,
      });
    }

    const payload = await upstream.json();
    const results = Array.isArray(payload)
      ? payload
          .map((item) => {
            const latitude = Number(item.lat);
            const longitude = Number(item.lon);
            const box = Array.isArray(item.boundingbox) ? item.boundingbox.map((value) => Number(value)) : [];
            if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
              return null;
            }
            return {
              name: item.display_name ?? query,
              latitude,
              longitude,
              bounds: box.length === 4
                ? {
                    lamin: Math.min(box[0], box[1]),
                    lamax: Math.max(box[0], box[1]),
                    lomin: Math.min(box[2], box[3]),
                    lomax: Math.max(box[2], box[3]),
                  }
                : null,
            };
          })
          .filter(Boolean)
      : [];

    return sendJson(res, 200, {
      query,
      count: results.length,
      results,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to geocode location",
      detail: error.message,
    });
  }
}

function normalizeAviationWeatherFeatureCollection(payload) {
  if (payload?.type !== "FeatureCollection" || !Array.isArray(payload.features)) {
    return [];
  }

  return payload.features
    .map((feature, index) => {
      if (!feature?.geometry) {
        return null;
      }

      const properties = feature.properties ?? {};
      const geometry = feature.geometry;
      const center = getGeometryCenter(geometry);
      const bounds = getGeometryBounds(geometry);

      return {
        id:
          properties.id ??
          properties.icaoId ??
          properties.icaoid ??
          properties.stationId ??
          properties.airSigmetId ??
          properties.airsigmetId ??
          properties.gairmetId ??
          properties.pirepId ??
          properties.rawOb ??
          `feature-${index}`,
        geometry,
        center,
        bounds,
        properties,
      };
    })
    .filter(Boolean);
}

async function fetchAviationWeatherGeoJson(endpoint, bounds, extraParams = {}) {
  const upstreamUrl = new URL(`${AVIATION_WEATHER_BASE_URL}/${endpoint}`);
  upstreamUrl.searchParams.set("format", "geojson");

  const bbox = buildAviationWeatherBbox(bounds);
  if (bbox && ["metar", "taf", "pirep"].includes(endpoint)) {
    upstreamUrl.searchParams.set("bbox", bbox);
  }

  for (const [key, value] of Object.entries(extraParams)) {
    if (value != null && `${value}`.trim() !== "") {
      upstreamUrl.searchParams.set(key, `${value}`);
    }
  }

  const upstream = await fetch(upstreamUrl, {
    headers: {
      Accept: "application/geo+json, application/json;q=0.9",
      "User-Agent": MAPR_USER_AGENT,
    },
  });

  if (upstream.status === 204) {
    return {
      features: [],
      upstreamUrl: upstreamUrl.toString(),
    };
  }

  if (!upstream.ok) {
    const detail = await upstream.text();
    const error = new Error(detail || `${upstream.status}`);
    error.status = upstream.status;
    throw error;
  }

  const payload = await upstream.json();
  return {
    features: normalizeAviationWeatherFeatureCollection(payload).filter((feature) =>
      doBoundsIntersect(bounds, feature.bounds),
    ),
    upstreamUrl: upstreamUrl.toString(),
  };
}

async function handleAviationWeather(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const product = (requestUrl.searchParams.get("product") ?? "").trim().toLowerCase();
  const bounds = buildBounds(requestUrl.searchParams);
  const definitions = {
    metar: {
      endpoint: "metar",
      source: "NOAA / Aviation Weather Center METAR",
      extraParams: {},
    },
    taf: {
      endpoint: "taf",
      source: "NOAA / Aviation Weather Center TAF",
      extraParams: {},
    },
    pirep: {
      endpoint: "pirep",
      source: "NOAA / Aviation Weather Center PIREP",
      extraParams: {
        age: requestUrl.searchParams.get("age") ?? "3",
      },
    },
    sigmet: {
      endpoint: "airsigmet",
      source: "NOAA / Aviation Weather Center CONUS SIGMET",
      extraParams: {},
    },
    isigmet: {
      endpoint: "isigmet",
      source: "NOAA / Aviation Weather Center International SIGMET",
      extraParams: {},
    },
    gairmet: {
      endpoint: "gairmet",
      source: "NOAA / Aviation Weather Center G-AIRMET",
      extraParams: {},
    },
  };

  if (!definitions[product]) {
    return sendJson(res, 400, {
      error: "Unsupported aviation weather product",
      supportedProducts: Object.keys(definitions),
    });
  }

  try {
    const result = await fetchAviationWeatherGeoJson(
      definitions[product].endpoint,
      bounds,
      definitions[product].extraParams,
    );

    return sendJson(res, 200, {
      product,
      source: definitions[product].source,
      fetchedAt: new Date().toISOString(),
      count: result.features.length,
      bounds,
      features: result.features,
      upstreamUrl: result.upstreamUrl,
    });
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: `Unable to fetch ${product.toUpperCase()} data`,
      detail: error.message,
    });
  }
}

async function handleNotams(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const bounds = buildBounds(requestUrl.searchParams);

  try {
    const [featureCollection, notamList, noShapeNotams] = await Promise.all([
      getOrSetCachedResponse("faa-tfr-geojson", 60_000, async () => {
        const upstream = await fetch(FAA_TFR_GEOJSON_URL, {
          headers: {
            Accept: "application/json, application/geo+json;q=0.9",
            "User-Agent": MAPR_USER_AGENT,
          },
        });

        if (!upstream.ok) {
          throw createHttpError(upstream.status, `FAA TFR geometry feed failed: ${upstream.status}`);
        }

        return upstream.json();
      }),
      getOrSetCachedResponse("faa-tfr-list", 60_000, async () => {
        const upstream = await fetch(FAA_TFR_LIST_URL, {
          headers: {
            Accept: "application/json",
            "User-Agent": MAPR_USER_AGENT,
          },
        });

        if (!upstream.ok) {
          throw createHttpError(upstream.status, `FAA TFR notice feed failed: ${upstream.status}`);
        }

        return upstream.json();
      }),
      getOrSetCachedResponse("faa-tfr-noshape", 60_000, async () => {
        const upstream = await fetch(FAA_TFR_NOSHAPE_URL, {
          headers: {
            Accept: "application/json",
            "User-Agent": MAPR_USER_AGENT,
          },
        });

        if (!upstream.ok) {
          throw createHttpError(upstream.status, `FAA no-shape TFR feed failed: ${upstream.status}`);
        }

        return upstream.json();
      }),
    ]);

    const noticesById = new Map(
      Array.isArray(notamList)
        ? notamList
            .filter((item) => item?.notam_id)
            .map((item) => [String(item.notam_id).trim(), item])
        : [],
    );

    const areas = Array.isArray(featureCollection?.features)
      ? featureCollection.features
          .map((feature, index) => {
            const geometry = feature?.geometry ?? null;
            if (!geometry) {
              return null;
            }

            const geometryBounds = getGeometryBounds(geometry);
            if (bounds && geometryBounds && !doBoundsIntersect(bounds, geometryBounds)) {
              return null;
            }

            const properties = feature.properties ?? {};
            const notamId = String(feature.id ?? properties.NOTAM_ID ?? properties.GID ?? `tfr-${index}`).replace(/^V_TFR_LOC\./u, "");
            const notice = noticesById.get(notamId) ?? null;
            const center = getGeometryCenter(geometry);
            if (!center) {
              return null;
            }

            return {
              id: notamId,
              notamId,
              notamKey: properties.NOTAM_KEY ?? `${notamId}-1-FDC-F`,
              facility: properties.CNS_LOCATION_ID ?? notice?.facility ?? null,
              state: properties.STATE ?? notice?.state ?? null,
              type: properties.LEGAL ?? notice?.type ?? "TFR",
              title: properties.TITLE ?? notice?.description ?? `FAA TFR ${notamId}`,
              description: notice?.description ?? properties.TITLE ?? null,
              isNew: notice?.is_new === "Y",
              updatedAt: normalizeFaaTfrTimestamp(properties.LAST_MODIFICATION_DATETIME ?? notice?.mod_abs_time),
              rawUpdatedAt: properties.LAST_MODIFICATION_DATETIME ?? notice?.mod_abs_time ?? null,
              latitude: center.latitude,
              longitude: center.longitude,
              bounds: geometryBounds,
              geometry,
              detailUrl: `https://tfr.faa.gov/tfr3/?page=detail_${notamId.replace("/", "_")}`,
              source: "FAA Graphic TFRs",
            };
          })
          .filter(Boolean)
      : [];

    return sendJson(res, 200, {
      source: "FAA Graphic TFRs",
      fetchedAt: new Date().toISOString(),
      count: areas.length,
      bounds,
      noShapeCount: Array.isArray(noShapeNotams) ? noShapeNotams.length : 0,
      areas,
      upstreamUrls: {
        geometries: FAA_TFR_GEOJSON_URL,
        notices: FAA_TFR_LIST_URL,
        noShape: FAA_TFR_NOSHAPE_URL,
      },
    });
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: "Unable to fetch FAA NOTAM/TFR areas",
      detail: error.message,
    });
  }
}

function writeSse(res, event, payload) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function isWithinBounds(point, bounds) {
  if (!bounds) {
    return true;
  }

  return (
    point.latitude >= bounds.lamin &&
    point.latitude <= bounds.lamax &&
    point.longitude >= bounds.lomin &&
    point.longitude <= bounds.lomax
  );
}

function normalizeBounds(bounds) {
  if (!bounds) {
    return null;
  }

  return {
    lamin: Math.min(bounds.lamin, bounds.lamax),
    lamax: Math.max(bounds.lamin, bounds.lamax),
    lomin: Math.min(bounds.lomin, bounds.lomax),
    lomax: Math.max(bounds.lomin, bounds.lomax),
  };
}

function doBoundsIntersect(left, right) {
  if (!left || !right) {
    return true;
  }

  const a = normalizeBounds(left);
  const b = normalizeBounds(right);
  return !(a.lamax < b.lamin || a.lamin > b.lamax || a.lomax < b.lomin || a.lomin > b.lomax);
}

function extractPointsFromGeometry(geometry) {
  if (!geometry?.type || geometry.coordinates == null) {
    return [];
  }

  if (geometry.type === "Point") {
    return [geometry.coordinates];
  }

  if (geometry.type === "LineString" || geometry.type === "MultiPoint") {
    return geometry.coordinates;
  }

  if (geometry.type === "Polygon") {
    return geometry.coordinates.flat();
  }

  if (geometry.type === "MultiLineString" || geometry.type === "MultiPolygon") {
    return geometry.coordinates.flat(2);
  }

  return [];
}

function getGeometryBounds(geometry) {
  const points = extractPointsFromGeometry(geometry)
    .map((coordinate) => ({
      longitude: Number(coordinate?.[0]),
      latitude: Number(coordinate?.[1]),
    }))
    .filter((point) => Number.isFinite(point.longitude) && Number.isFinite(point.latitude));

  if (!points.length) {
    return null;
  }

  return points.reduce(
    (acc, point) => ({
      lamin: Math.min(acc.lamin, point.latitude),
      lamax: Math.max(acc.lamax, point.latitude),
      lomin: Math.min(acc.lomin, point.longitude),
      lomax: Math.max(acc.lomax, point.longitude),
    }),
    {
      lamin: points[0].latitude,
      lamax: points[0].latitude,
      lomin: points[0].longitude,
      lomax: points[0].longitude,
    },
  );
}

function getGeometryCenter(geometry) {
  const points = extractPointsFromGeometry(geometry)
    .map((coordinate) => ({
      longitude: Number(coordinate?.[0]),
      latitude: Number(coordinate?.[1]),
    }))
    .filter((point) => Number.isFinite(point.longitude) && Number.isFinite(point.latitude));

  if (!points.length) {
    return null;
  }

  const sums = points.reduce(
    (acc, point) => ({
      latitude: acc.latitude + point.latitude,
      longitude: acc.longitude + point.longitude,
    }),
    { latitude: 0, longitude: 0 },
  );

  return {
    latitude: sums.latitude / points.length,
    longitude: sums.longitude / points.length,
  };
}

function decodeXmlText(value) {
  return String(value ?? "")
    .replace(/<!\[CDATA\[(.*?)\]\]>/gsu, "$1")
    .replace(/&lt;/gu, "<")
    .replace(/&gt;/gu, ">")
    .replace(/&quot;/gu, '"')
    .replace(/&apos;/gu, "'")
    .replace(/&amp;/gu, "&")
    .trim();
}

function stripKmlTags(value) {
  return decodeXmlText(String(value ?? "").replace(/<[^>]+>/gu, " "));
}

function stripHtmlTags(value) {
  return decodeXmlText(String(value ?? "").replace(/<[^>]+>/gu, " "));
}

function escapeRegExp(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function extractXmlTagValues(xml, localName) {
  const pattern = new RegExp(
    `<(?:[\\w.-]+:)?${escapeRegExp(localName)}\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${escapeRegExp(localName)}>`,
    "giu",
  );
  return [...String(xml ?? "").matchAll(pattern)].map((match) => decodeXmlText(match[1]));
}

function extractFirstXmlTagValue(xml, localName) {
  return extractXmlTagValues(xml, localName)[0] ?? null;
}

function extractXmlAttributeValue(xml, attributeName) {
  const pattern = new RegExp(`\\b${escapeRegExp(attributeName)}=(['"])(.*?)\\1`, "iu");
  const match = String(xml ?? "").match(pattern);
  return match?.[2] ? decodeXmlText(match[2]) : null;
}

function extractAtomLinks(xml, baseUrl) {
  const links = [];
  const linkRegex = /<link\b([^>]*)\/?>/giu;
  for (const match of String(xml ?? "").matchAll(linkRegex)) {
    const attributes = match[1] ?? "";
    const hrefMatch = attributes.match(/\shref=(['"])(.*?)\1/iu);
    if (!hrefMatch?.[2]) {
      continue;
    }
    try {
      links.push(new URL(decodeXmlText(hrefMatch[2]), baseUrl).toString());
    } catch {
      continue;
    }
  }
  return [...new Set(links)];
}

function extractFeedEntryLinks(entryXml, baseUrl) {
  const links = [
    ...extractXmlTagValues(entryXml, "link"),
    ...extractAtomLinks(entryXml, baseUrl),
  ]
    .map((value) => decodeXmlText(value))
    .filter(Boolean)
    .map((value) => {
      try {
        return new URL(value, baseUrl).toString();
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return [...new Set(links)];
}

function parseSyndicationFeed(feedXml, baseUrl) {
  const xml = String(feedXml ?? "");
  const entryMatches = [...xml.matchAll(/<(entry|item)\b[\s\S]*?<\/\1>/giu)];

  return entryMatches.map((match, index) => {
    const rawXml = match[0];
    return {
      index,
      rawXml,
      id:
        extractFirstXmlTagValue(rawXml, "id") ??
        extractFirstXmlTagValue(rawXml, "guid") ??
        extractFirstXmlTagValue(rawXml, "identifier") ??
        null,
      title: extractFirstXmlTagValue(rawXml, "title"),
      summary:
        extractFirstXmlTagValue(rawXml, "summary") ??
        extractFirstXmlTagValue(rawXml, "description") ??
        extractFirstXmlTagValue(rawXml, "content"),
      published:
        extractFirstXmlTagValue(rawXml, "updated") ??
        extractFirstXmlTagValue(rawXml, "published") ??
        extractFirstXmlTagValue(rawXml, "pubDate") ??
        extractFirstXmlTagValue(rawXml, "issued"),
      links: extractFeedEntryLinks(rawXml, baseUrl),
    };
  });
}

function parseCapAlertDocuments(xml, feed) {
  const rawXml = String(xml ?? "");
  const matches = [...rawXml.matchAll(/<alert\b[\s\S]*?<\/alert>/giu)];
  const alertDocuments = matches.length ? matches.map((match) => match[0]) : [rawXml];

  return alertDocuments
    .map((alertXml, index) =>
      parseCapAlertXml(
        alertXml,
        {
          index,
          rawXml: alertXml,
          id: extractFirstXmlTagValue(alertXml, "identifier"),
          title: extractFirstXmlTagValue(alertXml, "headline") ?? extractFirstXmlTagValue(alertXml, "event"),
          summary: extractFirstXmlTagValue(alertXml, "description"),
          published: extractFirstXmlTagValue(alertXml, "sent"),
          links: [],
        },
        feed,
      ),
    )
    .filter(Boolean);
}

function closeLinearRing(coordinates) {
  if (!coordinates.length) {
    return coordinates;
  }

  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) {
    return coordinates;
  }
  return [...coordinates, first];
}

function parseCapPolygonValue(rawValue) {
  const coordinates = String(rawValue ?? "")
    .trim()
    .split(/\s+/u)
    .map((pair) => pair.split(","))
    .map(([latitude, longitude]) => [Number(longitude), Number(latitude)])
    .filter(([longitude, latitude]) => Number.isFinite(longitude) && Number.isFinite(latitude));

  if (coordinates.length < 3) {
    return null;
  }

  return closeLinearRing(coordinates);
}

function parsePosListPolygon(rawValue) {
  const numbers = String(rawValue ?? "")
    .trim()
    .split(/\s+/u)
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value));

  if (numbers.length < 6 || numbers.length % 2 !== 0) {
    return null;
  }

  const coordinates = [];
  for (let index = 0; index < numbers.length; index += 2) {
    coordinates.push([numbers[index + 1], numbers[index]]);
  }

  return closeLinearRing(coordinates);
}

function buildCirclePolygon(latitude, longitude, radiusKm, steps = 48) {
  const earthRadiusKm = 6371.0088;
  const angularDistance = radiusKm / earthRadiusKm;
  const latitudeRad = (latitude * Math.PI) / 180;
  const longitudeRad = (longitude * Math.PI) / 180;
  const sinLatitude = Math.sin(latitudeRad);
  const cosLatitude = Math.cos(latitudeRad);
  const sinAngular = Math.sin(angularDistance);
  const cosAngular = Math.cos(angularDistance);
  const ring = [];

  for (let step = 0; step <= steps; step += 1) {
    const bearing = (step / steps) * 2 * Math.PI;
    const sinLat2 = sinLatitude * cosAngular + cosLatitude * sinAngular * Math.cos(bearing);
    const lat2 = Math.asin(Math.max(-1, Math.min(1, sinLat2)));
    const lon2 =
      longitudeRad +
      Math.atan2(
        Math.sin(bearing) * sinAngular * cosLatitude,
        cosAngular - sinLatitude * Math.sin(lat2),
      );

    let normalizedLongitude = ((lon2 * 180) / Math.PI + 540) % 360 - 180;
    if (normalizedLongitude === -180) {
      normalizedLongitude = 180;
    }
    ring.push([normalizedLongitude, (lat2 * 180) / Math.PI]);
  }

  return closeLinearRing(ring);
}

function parseCapCircleValue(rawValue) {
  const [pointPart, radiusPart] = String(rawValue ?? "").trim().split(/\s+/u);
  if (!pointPart || !radiusPart) {
    return null;
  }

  const [latitude, longitude] = pointPart.split(",").map((value) => Number(value));
  const radiusKm = Number(radiusPart);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(radiusKm) || radiusKm <= 0) {
    return null;
  }

  return buildCirclePolygon(latitude, longitude, radiusKm);
}

function extractQueryParamFromUrl(rawUrl, name) {
  if (!rawUrl) {
    return null;
  }

  try {
    return new URL(rawUrl).searchParams.get(name);
  } catch {
    return null;
  }
}

function buildMeteoAlarmFallback(entry, feed) {
  const regionCode = extractQueryParamFromUrl(entry?.links?.[0], "region")?.toUpperCase() ?? null;
  const center = regionCode ? METEOALARM_REGION_CENTERS.get(regionCode) : null;
  if (!center) {
    return null;
  }

  const severityLevels = [...String(entry.rawXml ?? "").matchAll(/data-awareness-level=(['"])(\d+)\1/giu)]
    .map((match) => Number(match[2]))
    .filter((value) => Number.isFinite(value));
  const highestSeverity = severityLevels.length ? Math.max(...severityLevels) : null;
  const severity = highestSeverity ? (METEOALARM_SEVERITY_MAP.get(highestSeverity) ?? `Level ${highestSeverity}`) : "Unknown";
  const timingValues = [...String(entry.rawXml ?? "").matchAll(/<i>(.*?)<\/i>/giu)].map((match) => decodeXmlText(match[1]));
  const areaDesc = entry.title?.replace(/^MeteoAlarm\s+/u, "") ?? entry.title ?? "MeteoAlarm region";

  return {
    id: entry.id ?? `${feed.id}-${regionCode ?? entry.index ?? "unknown"}`,
    feedId: feed.id,
    feedLabel: feed.label,
    source: feed.provider,
    feedUrl: feed.url,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: {
      type: "Point",
      coordinates: [center.longitude, center.latitude],
    },
    bounds: {
      lamin: center.latitude,
      lamax: center.latitude,
      lomin: center.longitude,
      lomax: center.longitude,
    },
    event: "Weather alert",
    headline: entry.title ?? "MeteoAlarm alert",
    description: stripKmlTags(entry.summary ?? ""),
    instruction: null,
    severity,
    urgency: "Expected",
    certainty: "Likely",
    areaDesc,
    category: "Met",
    responseType: null,
    sender: feed.provider,
    sent: entry.published ?? null,
    effective: timingValues[0] ?? null,
    onset: timingValues[0] ?? null,
    expires: timingValues[1] ?? null,
    status: "Actual",
    messageType: "Alert",
    scope: "Public",
    language: "en",
    url: entry?.links?.[0] ?? feed.url,
    fallbackGeometry: true,
    regionCode,
  };
}

function buildCapGeometry(xml) {
  const polygons = [
    ...extractXmlTagValues(xml, "polygon").map(parseCapPolygonValue),
    ...extractXmlTagValues(xml, "posList").map(parsePosListPolygon),
    ...extractXmlTagValues(xml, "circle").map(parseCapCircleValue),
  ].filter(Boolean);

  if (polygons.length === 1) {
    return {
      type: "Polygon",
      coordinates: [polygons[0]],
    };
  }

  if (polygons.length > 1) {
    return {
      type: "MultiPolygon",
      coordinates: polygons.map((ring) => [ring]),
    };
  }

  const points = [
    ...extractXmlTagValues(xml, "point"),
    ...extractXmlTagValues(xml, "georss:point"),
  ];
  for (const value of points) {
    const numbers = String(value)
      .trim()
      .split(/[\s,]+/u)
      .map((item) => Number(item))
      .filter((item) => Number.isFinite(item));
    if (numbers.length >= 2) {
      return {
        type: "Point",
        coordinates: [numbers[1], numbers[0]],
      };
    }
  }

  return null;
}

function pickFirstValue(...values) {
  return values.find((value) => value != null && String(value).trim() !== "") ?? null;
}

function parseCapAlertXml(xml, entry, feed) {
  const geometry = buildCapGeometry(xml);
  if (!geometry) {
    return null;
  }

  const bounds = getGeometryBounds(geometry);
  const center = getGeometryCenter(geometry);
  if (!center) {
    return null;
  }

  const identifier =
    pickFirstValue(
      extractFirstXmlTagValue(xml, "identifier"),
      extractFirstXmlTagValue(xml, "id"),
      entry?.id,
      entry?.links?.[0],
    ) ?? `${feed.id}-${entry?.index ?? 0}-${center.longitude}-${center.latitude}`;

  return {
    id: identifier,
    feedId: feed.id,
    feedLabel: feed.label,
    source: feed.provider,
    feedUrl: feed.url,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry,
    bounds,
    event: pickFirstValue(extractFirstXmlTagValue(xml, "event"), entry?.title, "CAP alert"),
    headline: pickFirstValue(
      extractFirstXmlTagValue(xml, "headline"),
      extractFirstXmlTagValue(xml, "title"),
      entry?.title,
      "CAP alert",
    ),
    description: pickFirstValue(
      extractFirstXmlTagValue(xml, "description"),
      extractFirstXmlTagValue(xml, "summary"),
      entry?.summary,
      null,
    ),
    instruction: extractFirstXmlTagValue(xml, "instruction"),
    severity: pickFirstValue(extractFirstXmlTagValue(xml, "severity"), extractFirstXmlTagValue(xml, "priority"), "Unknown"),
    urgency: pickFirstValue(extractFirstXmlTagValue(xml, "urgency"), "Unknown"),
    certainty: pickFirstValue(extractFirstXmlTagValue(xml, "certainty"), "Unknown"),
    areaDesc: extractFirstXmlTagValue(xml, "areaDesc"),
    category: extractFirstXmlTagValue(xml, "category"),
    responseType: extractFirstXmlTagValue(xml, "responseType"),
    sender: pickFirstValue(extractFirstXmlTagValue(xml, "senderName"), extractFirstXmlTagValue(xml, "sender"), feed.provider),
    sent: pickFirstValue(extractFirstXmlTagValue(xml, "sent"), entry?.published),
    effective: extractFirstXmlTagValue(xml, "effective"),
    onset: extractFirstXmlTagValue(xml, "onset"),
    expires: pickFirstValue(extractFirstXmlTagValue(xml, "expires"), extractFirstXmlTagValue(xml, "expiresDate")),
    status: extractFirstXmlTagValue(xml, "status"),
    messageType: extractFirstXmlTagValue(xml, "msgType"),
    scope: extractFirstXmlTagValue(xml, "scope"),
    language: extractFirstXmlTagValue(xml, "language"),
    url: pickFirstValue(extractFirstXmlTagValue(xml, "web"), entry?.links?.[0], feed.url),
  };
}

async function fetchCapAlertFromEntry(entry, feed) {
  const embeddedAlert = parseCapAlertXml(entry.rawXml, entry, feed);
  if (embeddedAlert?.geometry) {
    return embeddedAlert;
  }

  if (feed.id === "meteoalarm-europe") {
    const fallback = buildMeteoAlarmFallback(entry, feed);
    if (fallback?.geometry) {
      return fallback;
    }
  }

  for (const link of entry.links.slice(0, 3)) {
    try {
      const response = await fetch(link, {
        headers: {
          "User-Agent": "Mapr/1.0 (local CAP alert viewer)",
        },
      });
      if (!response.ok) {
        continue;
      }

      const text = await response.text();
      const parsed = parseCapAlertXml(text, { ...entry, links: [link] }, feed);
      if (parsed?.geometry) {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return null;
}

function parseKmlCoordinates(rawValue) {
  return String(rawValue ?? "")
    .trim()
    .split(/\s+/u)
    .map((value) => value.split(","))
    .map(([longitude, latitude]) => ({
      longitude: Number(longitude),
      latitude: Number(latitude),
    }))
    .filter((point) => Number.isFinite(point.longitude) && Number.isFinite(point.latitude));
}

function parseKmlDocumentName(kmlText) {
  const documentMatch = kmlText.match(/<Document\b[\s\S]*?<name>([\s\S]*?)<\/name>/iu);
  return documentMatch ? stripKmlTags(documentMatch[1]) : null;
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

function findSiteProperty(properties, name) {
  const match = Array.isArray(properties)
    ? properties.find((property) => property?.name === name)
    : null;
  return match?.value ?? null;
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeArcGisGeometry(geometry) {
  if (!geometry || typeof geometry !== "object") {
    return null;
  }

  if (Number.isFinite(geometry.x) && Number.isFinite(geometry.y)) {
    return {
      type: "Point",
      coordinates: [Number(geometry.x), Number(geometry.y)],
    };
  }

  if (Array.isArray(geometry.points) && geometry.points.length) {
    if (geometry.points.length === 1) {
      return {
        type: "Point",
        coordinates: geometry.points[0],
      };
    }

    return {
      type: "MultiPoint",
      coordinates: geometry.points,
    };
  }

  if (Array.isArray(geometry.paths) && geometry.paths.length) {
    return geometry.paths.length === 1
      ? {
          type: "LineString",
          coordinates: geometry.paths[0],
        }
      : {
          type: "MultiLineString",
          coordinates: geometry.paths,
        };
  }

  if (Array.isArray(geometry.rings) && geometry.rings.length) {
    return {
      type: "Polygon",
      coordinates: geometry.rings,
    };
  }

  return null;
}

function normalizeFeatureGeometry(geometry) {
  if (!geometry || typeof geometry !== "object") {
    return null;
  }

  if (typeof geometry.type === "string" && geometry.coordinates != null) {
    return geometry;
  }

  return normalizeArcGisGeometry(geometry);
}

function normalizeDigitrafficLocations(payload) {
  if (Array.isArray(payload?.features)) {
    return payload.features
      .map((feature) => {
        const coordinates = feature.geometry?.coordinates ?? [];
        const props = feature.properties ?? {};
        const mmsi = props.mmsi ?? props.mmsiNumber ?? props.userId ?? props.id;
        if (coordinates.length < 2 || !mmsi) {
          return null;
        }

        return {
          mmsi: String(mmsi),
          longitude: Number(coordinates[0]),
          latitude: Number(coordinates[1]),
          sog: Number(props.sog ?? 0),
          cog: Number(props.cog ?? 0),
          heading: Number(props.heading ?? 0),
          navStatus: props.navStat ?? props.navigationStatus ?? "n/a",
          timestamp: props.timestampExternal ?? props.timestamp ?? props.time ?? null,
        };
      })
      .filter(Boolean);
  }

  if (Array.isArray(payload)) {
    return payload
      .map((item) => {
        const mmsi = item.mmsi ?? item.mmsiNumber ?? item.userId ?? item.id;
        const longitude = item.lon ?? item.longitude;
        const latitude = item.lat ?? item.latitude;
        if (mmsi == null || longitude == null || latitude == null) {
          return null;
        }

        return {
          mmsi: String(mmsi),
          longitude: Number(longitude),
          latitude: Number(latitude),
          sog: Number(item.sog ?? 0),
          cog: Number(item.cog ?? 0),
          heading: Number(item.heading ?? 0),
          navStatus: item.navStat ?? item.navigationStatus ?? "n/a",
          timestamp: item.timestampExternal ?? item.timestamp ?? item.time ?? null,
        };
      })
      .filter(Boolean);
  }

  return [];
}

function normalizeDigitrafficMetadata(payload) {
  const rows = Array.isArray(payload?.features)
    ? payload.features.map((feature) => feature.properties ?? {})
    : Array.isArray(payload)
      ? payload
      : [];

  return rows.reduce((acc, item) => {
    const mmsi = item.mmsi ?? item.mmsiNumber ?? item.userId ?? item.id;
    if (mmsi == null) {
      return acc;
    }

    acc.set(String(mmsi), {
      name: item.name ?? item.shipName ?? null,
      callSign: item.callSign ?? null,
      destination: item.destination ?? null,
      imo: item.imo ?? null,
      type: item.type ?? item.shipType ?? null,
      draught: item.draught ?? null,
    });
    return acc;
  }, new Map());
}

function normalizeAishubLocations(payload) {
  const rows = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? Array.isArray(payload[1])
        ? payload[1]
        : payload
      : Array.isArray(payload?.vessels)
        ? payload.vessels
        : [];

  return rows
    .map((item) => {
      const mmsi = item?.MMSI ?? item?.mmsi ?? item?.id;
      const longitude = item?.LONGITUDE ?? item?.longitude ?? item?.lon;
      const latitude = item?.LATITUDE ?? item?.latitude ?? item?.lat;
      if (mmsi == null || longitude == null || latitude == null) {
        return null;
      }

      const parsedLongitude = Number(longitude);
      const parsedLatitude = Number(latitude);
      if (!Number.isFinite(parsedLongitude) || !Number.isFinite(parsedLatitude)) {
        return null;
      }

      return {
        mmsi: String(mmsi),
        longitude: parsedLongitude,
        latitude: parsedLatitude,
        sog: Number(item?.SPEED ?? item?.sog ?? 0),
        cog: Number(item?.COURSE ?? item?.cog ?? 0),
        heading: Number(item?.HEADING ?? item?.heading ?? 0),
        navStatus: item?.STATUS_NAME ?? item?.STATUS ?? item?.navStatus ?? "n/a",
        timestamp: item?.TIME ?? item?.timestamp ?? null,
        source: "AISHub",
        metadata: {
          name: item?.SHIPNAME ?? item?.NAME ?? null,
          callSign: item?.CALLSIGN ?? item?.CALL_SIGN ?? null,
          destination: item?.DESTINATION ?? null,
          imo: item?.IMO ?? null,
          type: item?.SHIPTYPE ?? item?.TYPE_NAME ?? item?.TYPE ?? null,
          draught: item?.DRAUGHT ?? null,
        },
      };
    })
    .filter(Boolean);
}

function normalizeTrafficAnnouncements(payload, bounds) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const properties = feature.properties ?? {};
          const geometry = feature.geometry ?? null;
          const center = getGeometryCenter(geometry);
          const geometryBounds = getGeometryBounds(geometry);
          const announcement = Array.isArray(properties.announcements)
            ? properties.announcements.find((item) => item?.language === "en") ??
              properties.announcements.find((item) => item?.language === "fi") ??
              properties.announcements[0]
            : null;

          if (!announcement || !center || !doBoundsIntersect(bounds, geometryBounds)) {
            return null;
          }

          const roadLocation = announcement.locationDetails?.roadAddressLocation ?? {};
          const primaryPoint = roadLocation.primaryPoint ?? {};
          const secondaryPoint = roadLocation.secondaryPoint ?? {};
          const roadAddress = primaryPoint.roadAddress ?? {};
          const features = Array.isArray(announcement.features)
            ? announcement.features.map((item) => item?.name).filter(Boolean)
            : [];
          const locationName =
            announcement.location?.description ??
            primaryPoint.alertCLocation?.name ??
            secondaryPoint.alertCLocation?.name ??
            announcement.title ??
            "Traffic announcement";

          const point = {
            id: properties.situationId ?? `traffic-${index}`,
            longitude: center.longitude,
            latitude: center.latitude,
            title: announcement.title ?? properties.trafficAnnouncementType ?? "Traffic announcement",
            locationName,
            municipality: primaryPoint.municipality ?? secondaryPoint.municipality ?? null,
            roadNumber: roadAddress.road ?? null,
            roadName: primaryPoint.roadName ?? null,
            trafficAnnouncementType: properties.trafficAnnouncementType ?? "general",
            situationType: properties.situationType ?? "traffic announcement",
            releaseTime: properties.releaseTime ?? null,
            versionTime: properties.versionTime ?? null,
            startTime: announcement.timeAndDuration?.startTime ?? null,
            endTime: announcement.timeAndDuration?.endTime ?? null,
            direction: roadLocation.directionDescription ?? roadLocation.direction ?? null,
            comment: announcement.comment ?? null,
            additionalInformation: announcement.additionalInformation ?? null,
            sender: announcement.sender ?? null,
            features,
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeMainRoadsWaIncidents(payload, bounds, feedConfig) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const properties = feature.attributes ?? feature.properties ?? {};
          const geometry = normalizeArcGisGeometry(feature.geometry);
          const center = getGeometryCenter(geometry);
          const geometryBounds = getGeometryBounds(geometry);
          if (!center || !doBoundsIntersect(bounds, geometryBounds)) {
            return null;
          }

          const roadName = firstNonEmpty(
            properties.RoadName,
            properties.ROADNAME,
            properties.StreetName,
            properties.STREETNAME,
            properties.Name,
            properties.NAME,
          );
          const municipality = firstNonEmpty(
            properties.Locality,
            properties.LOCALITY,
            properties.Town,
            properties.TOWN,
            properties.Suburb,
            properties.SUBURB,
          );
          const locationName = firstNonEmpty(
            properties.Location,
            properties.LOCATION,
            properties.Description,
            properties.DESCRIPTION,
            properties.Advice,
            properties.ADVICE,
            roadName,
            municipality,
            "Road incident",
          );
          const trafficAnnouncementType = firstNonEmpty(
            properties.IncidentType,
            properties.INCIDENTTYPE,
            properties.ClosureTyp,
            properties.CLOSURETYP,
            properties.Category,
            properties.CATEGORY,
            feedConfig.fallbackType,
          );
          const comment = firstNonEmpty(
            properties.Advice,
            properties.ADVICE,
            properties.Description,
            properties.DESCRIPTION,
            properties.Comment,
            properties.COMMENT,
          );
          const startTime = firstNonEmpty(
            properties.LastUpdated,
            properties.LASTUPDATED,
            properties.CreatedDate,
            properties.CREATEDDATE,
            properties.DateStart,
            properties.DATESTART,
          );
          const endTime = firstNonEmpty(
            properties.EndDate,
            properties.ENDDATE,
            properties.EstimatedC,
            properties.ESTIMATEDC,
          );
          const features = [
            firstNonEmpty(properties.ClosureTyp, properties.CLOSURETYP),
            firstNonEmpty(properties.IncidentType, properties.INCIDENTTYPE),
            firstNonEmpty(properties.Status, properties.STATUS),
          ].filter(Boolean);

          const point = {
            id: String(
              properties.GlobalID ??
                properties.GLOBALID ??
                properties.OBJECTID ??
                properties.ObjectId ??
                properties.ID ??
                `${feedConfig.id}-${index}`,
            ),
            longitude: center.longitude,
            latitude: center.latitude,
            title: locationName,
            locationName,
            municipality,
            roadNumber: firstNonEmpty(properties.Route, properties.ROUTE, properties.RouteNo, properties.ROUTENO),
            roadName,
            trafficAnnouncementType,
            situationType: "road incident",
            releaseTime: startTime,
            versionTime: firstNonEmpty(properties.LastUpdated, properties.LASTUPDATED, startTime),
            startTime,
            endTime,
            direction: firstNonEmpty(properties.Direction, properties.DIRECTION),
            comment,
            additionalInformation: firstNonEmpty(properties.Advice, properties.ADVICE),
            sender: "Main Roads Western Australia",
            features,
            provider: feedConfig.source,
            providerCoverage: feedConfig.coverage,
            sources: [
              {
                label: `${feedConfig.source} dataset`,
                url: feedConfig.datasetUrl,
              },
            ],
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeNztaTrafficIncidents(payload, bounds, feedConfig) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const properties = feature.attributes ?? feature.properties ?? {};
          const geometry = normalizeArcGisGeometry(feature.geometry);
          const center = getGeometryCenter(geometry);
          const geometryBounds = getGeometryBounds(geometry);
          if (!center || !doBoundsIntersect(bounds, geometryBounds)) {
            return null;
          }

          const roadName = firstNonEmpty(
            properties.locationArea,
            properties.Location,
            properties.location,
            properties.LocationArea,
            properties.eventIsland,
            "State highway",
          );
          const trafficAnnouncementType = firstNonEmpty(
            properties.eventType,
            properties.impact,
            properties.status,
            feedConfig.fallbackType,
          );
          const comment = firstNonEmpty(
            properties.eventComments,
            properties.eventDescription,
            properties.status,
            properties.alternativeRoute,
          );
          const features = [
            firstNonEmpty(properties.impact),
            firstNonEmpty(properties.status),
            firstNonEmpty(properties.restrictions),
            properties.planned != null ? `Planned: ${properties.planned}` : null,
          ].filter(Boolean);

          const point = {
            id: String(properties.GlobalID ?? properties.eventId ?? `${feedConfig.id}-${index}`),
            longitude: center.longitude,
            latitude: center.latitude,
            title: firstNonEmpty(properties.status, properties.eventDescription, trafficAnnouncementType, "Road event"),
            locationName: firstNonEmpty(properties.locationArea, properties.status, roadName, "Road event"),
            municipality: null,
            roadNumber: null,
            roadName,
            trafficAnnouncementType,
            situationType: firstNonEmpty(properties.impact, properties.eventType, "road event"),
            releaseTime: properties.eventCreated ?? properties.CreationDate ?? null,
            versionTime: properties.eventModified ?? properties.EditDate ?? null,
            startTime: properties.startDate ?? properties.eventCreated ?? null,
            endTime: properties.endDate ?? null,
            direction: null,
            comment,
            additionalInformation: firstNonEmpty(properties.alternativeRoute, properties.informationSource, properties.supplier),
            sender: feedConfig.provider,
            features,
            provider: feedConfig.source,
            providerCoverage: feedConfig.coverage,
            sources: [
              {
                label: `${feedConfig.source} dataset`,
                url: feedConfig.datasetUrl,
              },
            ],
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeOpen511TrafficEvents(payload, bounds) {
  return Array.isArray(payload?.events)
    ? payload.events
        .map((event, index) => {
          const geometry =
            event.geography && typeof event.geography === "object" && event.geography.type
              ? event.geography
              : null;
          const center = getGeometryCenter(geometry);
          const geometryBounds = getGeometryBounds(geometry);
          if (!center || !doBoundsIntersect(bounds, geometryBounds)) {
            return null;
          }

          const roads = toArray(event.roads);
          const firstRoad = roads[0] ?? {};
          const schedule = toArray(event.schedule);
          const recurringSchedules = toArray(event.schedule?.recurring_schedules);
          const startTime = firstNonEmpty(
            event.created,
            event.updated,
            schedule[0]?.intervals?.[0]?.start,
            recurringSchedules[0]?.start_date,
          );
          const endTime = firstNonEmpty(
            schedule[0]?.intervals?.[0]?.end,
            recurringSchedules[0]?.end_date,
          );

          const point = {
            id: String(event.id ?? `open511-${index}`),
            longitude: center.longitude,
            latitude: center.latitude,
            title: firstNonEmpty(event.headline, event.description, "Traffic event"),
            locationName: firstNonEmpty(firstRoad.name, event.headline, event.description, "Traffic event"),
            municipality: null,
            roadNumber: firstNonEmpty(firstRoad.name),
            roadName: firstNonEmpty(firstRoad.name),
            trafficAnnouncementType: firstNonEmpty(event.event_subtype, event.event_type, "road event"),
            situationType: firstNonEmpty(event.event_type, "road event"),
            releaseTime: event.created ?? null,
            versionTime: event.updated ?? null,
            startTime,
            endTime,
            direction: firstNonEmpty(firstRoad.direction),
            comment: firstNonEmpty(event.description, event.headline),
            additionalInformation: null,
            sender: "511 SF Bay",
            features: [
              firstNonEmpty(event.severity),
              firstNonEmpty(event.status),
              ...roads.map((road) => firstNonEmpty(road.direction)).filter(Boolean).slice(0, 2),
            ].filter(Boolean),
            provider: "511 SF Bay",
            providerCoverage: "San Francisco Bay Area highways",
            sources: [
              ...(event.url ? [{ label: "511 event", url: event.url }] : []),
              { label: "511 open data", url: "https://511.org/open-data/traffic" },
            ],
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeNswTrafficIncidents(payload, bounds, feedConfig) {
  const features = Array.isArray(payload?.features)
    ? payload.features
    : Array.isArray(payload)
      ? payload
      : [];

  return features
    .map((feature, index) => {
      const properties = feature?.properties ?? feature ?? {};
      const geometry = normalizeFeatureGeometry(feature?.geometry);
      const center = getGeometryCenter(geometry);
      const geometryBounds = getGeometryBounds(geometry);
      if (!center || !doBoundsIntersect(bounds, geometryBounds)) {
        return null;
      }

      const roads = toArray(properties.roads);
      const firstRoad = roads[0] ?? {};
      const roadName = firstNonEmpty(
        firstRoad.roadName,
        firstRoad.displayName,
        firstRoad.mainStreet,
        properties.roadName,
        properties.displayName,
        "Road incident",
      );
      const locationName = firstNonEmpty(
        firstRoad.crossStreet ? `${roadName} at ${firstRoad.crossStreet}` : null,
        firstRoad.locationQualifier,
        properties.displayName,
        properties.headline,
        roadName,
        "Road incident",
      );
      const trafficAnnouncementType = firstNonEmpty(
        properties.displayName,
        properties.mainCategory,
        properties.incidentKind,
        feedConfig.fallbackType,
      );
      const featuresList = [
        firstNonEmpty(properties.incidentKind),
        firstNonEmpty(properties.mainCategory),
        firstNonEmpty(properties.subCategoryA),
        firstNonEmpty(firstRoad.affectedDirection),
        Number.isFinite(Number(properties.expectedDelay)) && Number(properties.expectedDelay) >= 0
          ? `Delay: ${Number(properties.expectedDelay)} min`
          : null,
      ].filter(Boolean);

      return {
        id: String(properties.id ?? properties.guid ?? `${feedConfig.id}-${index}`),
        longitude: center.longitude,
        latitude: center.latitude,
        title: firstNonEmpty(properties.displayName, properties.headline, trafficAnnouncementType, "Road incident"),
        locationName,
        municipality: firstNonEmpty(properties.lga, properties.region),
        roadNumber: firstNonEmpty(firstRoad.roadNumber, firstRoad.route, properties.roadNumber),
        roadName,
        trafficAnnouncementType,
        situationType: firstNonEmpty(properties.incidentKind, properties.mainCategory, "road incident"),
        releaseTime: properties.created ?? null,
        versionTime: properties.lastUpdated ?? properties.created ?? null,
        startTime: properties.start ?? properties.created ?? null,
        endTime: properties.end ?? null,
        direction: firstNonEmpty(firstRoad.affectedDirection),
        comment: firstNonEmpty(properties.adviceA, properties.adviceB, properties.adviceC, properties.otherAdvice),
        additionalInformation: firstNonEmpty(properties.otherAdvice, properties.comments),
        sender: feedConfig.provider,
        features: featuresList,
        provider: feedConfig.source,
        providerCoverage: feedConfig.coverage,
        sources: [
          {
            label: `${feedConfig.source} dataset`,
            url: feedConfig.datasetUrl,
          },
        ],
      };
    })
    .filter(Boolean);
}

function normalizeVictoriaTrafficIncidents(payload, bounds, feedConfig) {
  const features = Array.isArray(payload?.features)
    ? payload.features
    : Array.isArray(payload?.results)
      ? payload.results
      : [];

  return features
    .map((feature, index) => {
      const properties = feature?.properties ?? feature ?? {};
      const geometry = normalizeFeatureGeometry(feature?.geometry);
      const center = getGeometryCenter(geometry);
      const geometryBounds = getGeometryBounds(geometry);
      if (!center || !doBoundsIntersect(bounds, geometryBounds)) {
        return null;
      }

      const reference = properties.reference ?? {};
      const impact = properties.impact ?? {};
      const source = properties.source ?? {};
      const roadName = firstNonEmpty(
        reference.localRoadName,
        reference.roadName,
        reference.startIntersectionRoadName,
        "Road disruption",
      );
      const trafficAnnouncementType = firstNonEmpty(
        impact.impactType,
        properties.eventType,
        properties.severity,
        feedConfig.fallbackType,
      );

      return {
        id: String(properties.id ?? properties.eventId ?? source.sourceId ?? `${feedConfig.id}-${index}`),
        longitude: center.longitude,
        latitude: center.latitude,
        title: firstNonEmpty(properties.headline, properties.description, trafficAnnouncementType, "Road disruption"),
        locationName: firstNonEmpty(
          roadName,
          reference.startIntersectionRoadName,
          reference.localGovernmentArea,
          "Road disruption",
        ),
        municipality: firstNonEmpty(reference.localGovernmentArea),
        roadNumber: firstNonEmpty(reference.declaredRoadNumber, reference.Srns),
        roadName,
        trafficAnnouncementType,
        situationType: firstNonEmpty(properties.eventType, impact.impactType, "road disruption"),
        releaseTime: properties.created ?? properties.updated ?? null,
        versionTime: properties.updated ?? properties.created ?? null,
        startTime: properties.startTime ?? properties.created ?? null,
        endTime: properties.endTime ?? null,
        direction: firstNonEmpty(impact.direction),
        comment: firstNonEmpty(properties.description, properties.headline),
        additionalInformation: firstNonEmpty(reference.roadAuthority, reference.closedRoadTransportRegion),
        sender: feedConfig.provider,
        features: [
          firstNonEmpty(impact.impactType),
          firstNonEmpty(impact.direction),
          firstNonEmpty(properties.severity),
          firstNonEmpty(reference.closedRoadTransportRegion),
        ].filter(Boolean),
        provider: feedConfig.source,
        providerCoverage: feedConfig.coverage,
        sources: [
          {
            label: `${feedConfig.source} dataset`,
            url: feedConfig.datasetUrl,
          },
        ],
      };
    })
    .filter(Boolean);
}

async function fetchDigitrafficTraffic(bounds) {
  const upstream = await fetch(DIGITRAFFIC_ROAD_TRAFFIC_ANNOUNCEMENTS_URL);

  if (!upstream.ok) {
    const detail = await upstream.text();
    throw new Error(`Digitraffic traffic request failed: ${upstream.status} ${detail}`);
  }

  const payload = await upstream.json();
  return {
    source: "Digitraffic / Fintraffic Road",
    coverage: "Finnish roads",
    events: normalizeTrafficAnnouncements(payload, bounds).map((event) => ({
      ...event,
      provider: "Digitraffic / Fintraffic Road",
      providerCoverage: "Finnish roads",
      sources: [
        {
          label: "Digitraffic road traffic",
          url: "https://www.digitraffic.fi/en/road-traffic/",
        },
      ],
    })),
  };
}

async function fetchMainRoadsWaTrafficFeed(bounds, feedConfig) {
  const upstreamUrl = new URL(feedConfig.url);
  upstreamUrl.searchParams.set("where", "1=1");
  upstreamUrl.searchParams.set("outFields", "*");
  upstreamUrl.searchParams.set("returnGeometry", "true");
  upstreamUrl.searchParams.set("f", "json");
  upstreamUrl.searchParams.set("outSR", "4326");
  if (bounds) {
    upstreamUrl.searchParams.set("geometryType", "esriGeometryEnvelope");
    upstreamUrl.searchParams.set("spatialRel", "esriSpatialRelIntersects");
    upstreamUrl.searchParams.set("inSR", "4326");
    upstreamUrl.searchParams.set("geometry", `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}`);
  }

  const upstream = await fetch(upstreamUrl);
  if (!upstream.ok) {
    const detail = await upstream.text();
    throw new Error(`${feedConfig.source} request failed: ${upstream.status} ${detail}`);
  }

  const payload = await upstream.json();
  return {
    source: feedConfig.source,
    coverage: feedConfig.coverage,
    events: normalizeMainRoadsWaIncidents(payload, bounds, feedConfig),
  };
}

async function fetchNztaTrafficFeed(bounds, feedConfig) {
  const upstreamUrl = new URL(feedConfig.url);
  upstreamUrl.searchParams.set("where", "1=1");
  upstreamUrl.searchParams.set("outFields", "*");
  upstreamUrl.searchParams.set("returnGeometry", "true");
  upstreamUrl.searchParams.set("f", "json");
  upstreamUrl.searchParams.set("outSR", "4326");
  if (bounds) {
    upstreamUrl.searchParams.set("geometryType", "esriGeometryEnvelope");
    upstreamUrl.searchParams.set("spatialRel", "esriSpatialRelIntersects");
    upstreamUrl.searchParams.set("inSR", "4326");
    upstreamUrl.searchParams.set("geometry", `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}`);
  }

  const upstream = await fetch(upstreamUrl);
  if (!upstream.ok) {
    const detail = await upstream.text();
    throw new Error(`${feedConfig.source} request failed: ${upstream.status} ${detail}`);
  }

  const payload = await upstream.json();
  return {
    source: feedConfig.source,
    coverage: feedConfig.coverage,
    events: normalizeNztaTrafficIncidents(payload, bounds, feedConfig),
  };
}

async function fetchNswTrafficFeed(bounds, feedConfig) {
  const upstream = await fetch(feedConfig.url, {
    headers: {
      Accept: "application/json",
      "User-Agent": MAPR_USER_AGENT,
    },
  });
  if (!upstream.ok) {
    const detail = await upstream.text();
    throw new Error(`${feedConfig.source} request failed: ${upstream.status} ${detail}`);
  }

  const payload = await upstream.json();
  return {
    source: feedConfig.source,
    coverage: feedConfig.coverage,
    events: normalizeNswTrafficIncidents(payload, bounds, feedConfig),
  };
}

async function fetchVictoriaTrafficFeed(bounds, feedConfig) {
  const upstreamUrl = new URL(feedConfig.url);
  upstreamUrl.searchParams.set("limit", "1000");

  const upstream = await fetch(upstreamUrl, {
    headers: {
      Accept: "application/json",
      "User-Agent": MAPR_USER_AGENT,
    },
  });
  if (!upstream.ok) {
    const detail = await upstream.text();
    throw new Error(`${feedConfig.source} request failed: ${upstream.status} ${detail}`);
  }

  const payload = await upstream.json();
  return {
    source: feedConfig.source,
    coverage: feedConfig.coverage,
    events: normalizeVictoriaTrafficIncidents(payload, bounds, feedConfig),
  };
}

async function fetchOpen511Traffic(bounds) {
  const apiKey = process.env.API_511_ORG_KEY;
  if (!apiKey) {
    return null;
  }

  const upstreamUrl = new URL(OPEN511_TRAFFIC_EVENTS_URL);
  upstreamUrl.searchParams.set("api_key", apiKey);
  upstreamUrl.searchParams.set("format", "json");
  upstreamUrl.searchParams.set("status", "ACTIVE");
  if (bounds) {
    const polygon = `POLYGON((${bounds.lomin} ${bounds.lamin},${bounds.lomax} ${bounds.lamin},${bounds.lomax} ${bounds.lamax},${bounds.lomin} ${bounds.lamax},${bounds.lomin} ${bounds.lamin}))`;
    upstreamUrl.searchParams.set("geography", polygon);
  }

  const upstream = await fetch(upstreamUrl);
  if (!upstream.ok) {
    const detail = await upstream.text();
    throw new Error(`511 SF Bay traffic request failed: ${upstream.status} ${detail}`);
  }

  const payload = await upstream.json();
  return {
    source: "511 SF Bay",
    coverage: "San Francisco Bay Area highways",
    events: normalizeOpen511TrafficEvents(payload, bounds),
  };
}

function normalizeEarthquakeFeed(payload, bounds, minMagnitude) {
  const threshold = Number.isFinite(minMagnitude) ? minMagnitude : -Infinity;
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature) => {
          const coordinates = feature.geometry?.coordinates ?? [];
          const properties = feature.properties ?? {};
          if (coordinates.length < 2) {
            return null;
          }

          const longitude = Number(coordinates[0]);
          const latitude = Number(coordinates[1]);
          const depthKm = Number(coordinates[2] ?? 0);
          const magnitude = Number(properties.mag ?? 0);
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || !Number.isFinite(magnitude)) {
            return null;
          }
          if (magnitude < threshold) {
            return null;
          }

          const point = {
            id: feature.id ?? `${properties.time ?? "eq"}-${longitude}-${latitude}`,
            longitude,
            latitude,
            depthKm,
            magnitude,
            place: properties.place ?? "Unknown location",
            title: properties.title ?? properties.place ?? "Earthquake",
            time: properties.time ?? null,
            updated: properties.updated ?? null,
            tsunami: properties.tsunami ?? 0,
            felt: properties.felt ?? null,
            status: properties.status ?? null,
            alert: properties.alert ?? null,
            detail: properties.detail ?? null,
            url: properties.url ?? null,
            significance: properties.sig ?? null,
            type: properties.type ?? "earthquake",
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeEonetEvents(payload, bounds) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature) => {
          const coordinates = feature.geometry?.coordinates ?? [];
          const properties = feature.properties ?? {};
          if (coordinates.length < 2) {
            return null;
          }

          const longitude = Number(coordinates[0]);
          const latitude = Number(coordinates[1]);
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
            return null;
          }

          const categories = Array.isArray(properties.categories) ? properties.categories : [];
          const categoryIds = categories
            .map((category) => category?.id)
            .filter(Boolean);
          const categoryTitles = categories
            .map((category) => category?.title)
            .filter(Boolean);

          const point = {
            id: feature.id ?? properties.id ?? `${properties.title ?? "event"}-${longitude}-${latitude}`,
            longitude,
            latitude,
            title: properties.title ?? "Natural event",
            description: properties.description ?? "",
            date: properties.date ?? null,
            closed: properties.closed ?? null,
            categories: categoryIds,
            categoryTitles,
            sources: Array.isArray(properties.sources) ? properties.sources : [],
            magnitudeValue: properties.magnitudeValue ?? null,
            magnitudeUnit: properties.magnitudeUnit ?? null,
            magnitudeDescription: properties.magnitudeDescription ?? null,
            link: properties.link ?? null,
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function extractGeoJsonFeaturePoint(geometry) {
  if (!geometry || typeof geometry !== "object") {
    return null;
  }

  if (geometry.type === "Point" && Array.isArray(geometry.coordinates) && geometry.coordinates.length >= 2) {
    return {
      longitude: Number(geometry.coordinates[0]),
      latitude: Number(geometry.coordinates[1]),
    };
  }

  if (geometry.type === "GeometryCollection" && Array.isArray(geometry.geometries)) {
    for (const part of geometry.geometries) {
      const point = extractGeoJsonFeaturePoint(part);
      if (point) {
        return point;
      }
    }
  }

  return null;
}

function mapAustralianIncidentKind(category, type, agency) {
  const categoryText = String(category ?? "").toLowerCase();
  const typeText = String(type ?? "").toLowerCase();
  const agencyText = String(agency ?? "").toLowerCase();
  const combined = `${categoryText} ${typeText} ${agencyText}`;

  if (
    combined.includes("bush fire") ||
    combined.includes("grass fire") ||
    combined.includes("hazard reduction") ||
    combined.includes("planned burn") ||
    combined.includes("fire")
  ) {
    return { kind: "wildfire", categories: ["wildfires"], categoryTitles: ["Wildfires"] };
  }

  if (combined.includes("storm") || combined.includes("flood")) {
    return { kind: "storm", categories: ["severeStorms"], categoryTitles: ["Severe Storms"] };
  }

  return null;
}

function normalizeNswRfsEvents(payload, bounds, requestedCategories) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const point = extractGeoJsonFeaturePoint(feature?.geometry);
          if (!point || !Number.isFinite(point.longitude) || !Number.isFinite(point.latitude)) {
            return null;
          }

          const properties = feature?.properties ?? {};
          const description = stripHtmlTags(properties.description);
          const typeMatch = description.match(/TYPE:\s*([^\n\r]+)/iu);
          const statusMatch = description.match(/STATUS:\s*([^\n\r]+)/iu);
          const areaMatch = description.match(/COUNCIL AREA:\s*([^\n\r]+)/iu);
          const sizeMatch = description.match(/SIZE:\s*([^\n\r]+)/iu);
          const agencyMatch = description.match(/RESPONSIBLE AGENCY:\s*([^\n\r]+)/iu);
          const updatedMatch = description.match(/UPDATED:\s*([^\n\r]+)/iu);
          const classification = mapAustralianIncidentKind(properties.category, typeMatch?.[1], agencyMatch?.[1]);
          if (!classification) {
            return null;
          }
          if (Array.isArray(requestedCategories) && requestedCategories.length) {
            const matchesCategory = classification.categories.some((category) => requestedCategories.includes(category));
            if (!matchesCategory) {
              return null;
            }
          }

          const event = {
            id: properties.guid ?? `nsw-rfs-${index}`,
            kind: classification.kind,
            longitude: point.longitude,
            latitude: point.latitude,
            title: properties.title ?? "NSW RFS incident",
            description,
            date: properties.pubDate ?? null,
            closed: null,
            categories: classification.categories,
            categoryTitles: classification.categoryTitles,
            sources: [
              { id: "nsw-rfs", url: properties.link ?? "https://www.rfs.nsw.gov.au/fire-information/fires-near-me" },
            ],
            magnitudeValue: sizeMatch?.[1] ?? null,
            magnitudeUnit: null,
            magnitudeDescription: statusMatch?.[1] ?? null,
            link: properties.link ?? null,
            sourceProvider: "NSW Rural Fire Service",
            status: statusMatch?.[1] ?? null,
            area: areaMatch?.[1] ?? null,
            agency: agencyMatch?.[1] ?? null,
            updated: updatedMatch?.[1] ?? null,
          };

          return isWithinBounds(event, bounds) ? event : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeActEseIncidents(xml, bounds, requestedCategories) {
  return parseSyndicationFeed(xml, ACT_ESA_CURRENT_INCIDENTS_URL)
    .map((entry, index) => {
      const pointGeometry = buildCapGeometry(entry.rawXml);
      const center = getGeometryCenter(pointGeometry);
      if (!center) {
        return null;
      }

      const type = extractFirstXmlTagValue(entry.rawXml, "type");
      const agency = extractFirstXmlTagValue(entry.rawXml, "agency");
      const status = extractFirstXmlTagValue(entry.rawXml, "status");
      const classification = mapAustralianIncidentKind(type, type, agency);
      if (!classification) {
        return null;
      }
      if (Array.isArray(requestedCategories) && requestedCategories.length) {
        const matchesCategory = classification.categories.some((category) => requestedCategories.includes(category));
        if (!matchesCategory) {
          return null;
        }
      }

      const description = stripHtmlTags(entry.summary);
      const suburbMatch = description.match(/Suburb:\s*([^\n\r]+)/iu);
      const updatedMatch = description.match(/Updated:\s*([^\n\r]+)/iu);
      const calledMatch = description.match(/Time of Call:\s*([^\n\r]+)/iu);

      const event = {
        id: entry.id ?? `act-esa-${index}`,
        kind: classification.kind,
        longitude: center.longitude,
        latitude: center.latitude,
        title: entry.title ?? "ACT ESA incident",
        description,
        date: calledMatch?.[1] ?? entry.published ?? null,
        closed: null,
        categories: classification.categories,
        categoryTitles: classification.categoryTitles,
        sources: [{ id: "act-esa", url: entry.links[0] ?? ACT_ESA_CURRENT_INCIDENTS_URL }],
        magnitudeValue: null,
        magnitudeUnit: null,
        magnitudeDescription: status ?? null,
        link: entry.links[0] ?? ACT_ESA_CURRENT_INCIDENTS_URL,
        sourceProvider: "ACT Emergency Services Agency",
        status,
        area: suburbMatch?.[1] ?? null,
        agency,
        updated: updatedMatch?.[1] ?? null,
      };

      return isWithinBounds(event, bounds) ? event : null;
    })
    .filter(Boolean);
}

function normalizeFirmsDetections(rows, bounds, sourceId) {
  return rows
    .map((row, index) => {
      const latitude = Number.parseFloat(row.latitude);
      const longitude = Number.parseFloat(row.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return null;
      }

      const point = {
        id: `${sourceId}-${row.latitude}-${row.longitude}-${row.acq_date ?? "date"}-${row.acq_time ?? "time"}-${index}`,
        latitude,
        longitude,
        source: sourceId,
        satellite: row.satellite || null,
        instrument: row.instrument || null,
        confidence: normalizeFirmsConfidence(row.confidence),
        dayNight: row.daynight || null,
        acquisitionDate: row.acq_date || null,
        acquisitionTime: row.acq_time || null,
        timestamp: buildFirmsTimestamp(row.acq_date, row.acq_time),
        frp: Number.isFinite(Number.parseFloat(row.frp)) ? Number.parseFloat(row.frp) : null,
        brightness: Number.isFinite(Number.parseFloat(row.bright_ti4))
          ? Number.parseFloat(row.bright_ti4)
          : Number.isFinite(Number.parseFloat(row.brightness))
            ? Number.parseFloat(row.brightness)
            : null,
        brightTi5: Number.isFinite(Number.parseFloat(row.bright_ti5)) ? Number.parseFloat(row.bright_ti5) : null,
        scan: Number.isFinite(Number.parseFloat(row.scan)) ? Number.parseFloat(row.scan) : null,
        track: Number.isFinite(Number.parseFloat(row.track)) ? Number.parseFloat(row.track) : null,
        version: row.version || null,
      };

      return isWithinBounds(point, bounds) ? point : null;
    })
    .filter(Boolean);
}

async function fetchNswRfsEvents(bounds, requestedCategories) {
  const upstream = await fetch(NSW_RFS_MAJOR_INCIDENTS_JSON_URL, {
    headers: {
      Accept: "application/json",
      "User-Agent": MAPR_USER_AGENT,
    },
  });
  if (!upstream.ok) {
    throw createHttpError(upstream.status, `NSW RFS events request failed: ${upstream.status}`);
  }

  const payload = await upstream.json();
  return {
    source: "NSW Rural Fire Service",
    coverage: "New South Wales incidents",
    events: normalizeNswRfsEvents(payload, bounds, requestedCategories),
  };
}

async function fetchActEseEvents(bounds, requestedCategories) {
  const upstream = await fetch(ACT_ESA_CURRENT_INCIDENTS_URL, {
    headers: {
      Accept: "application/rss+xml, application/xml;q=0.9, text/xml;q=0.8",
      "User-Agent": MAPR_USER_AGENT,
    },
  });
  if (!upstream.ok) {
    throw createHttpError(upstream.status, `ACT ESA incidents request failed: ${upstream.status}`);
  }

  const xml = await upstream.text();
  return {
    source: "ACT Emergency Services Agency",
    coverage: "ACT current incidents",
    events: normalizeActEseIncidents(xml, bounds, requestedCategories),
  };
}

function normalizeGdeltEvents(payload, bounds) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const coordinates = feature.geometry?.coordinates ?? [];
          const properties = feature.properties ?? {};
          if (coordinates.length < 2) {
            return null;
          }

          const longitude = Number(coordinates[0]);
          const latitude = Number(coordinates[1]);
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
            return null;
          }

          const title =
            properties.name ??
            properties.title ??
            properties.label ??
            properties.location ??
            properties.admin1 ??
            properties.country ??
            "GDELT mention";
          const tone = Number(properties.urltone);
          const splitField = (value) =>
            typeof value === "string"
              ? value.split(";").map((item) => item.trim()).filter(Boolean)
              : [];
          const articleCounts = [properties.count, properties.mentions, properties.nummentions, properties.value, properties.numarticles]
            .map((value) => Number(value))
            .find((value) => Number.isFinite(value) && value >= 0);
          const point = {
            id: feature.id ?? properties.id ?? properties.url ?? `gdelt-${index}-${longitude}-${latitude}`,
            longitude,
            latitude,
            title: String(title),
            headline: properties.title ?? properties.name ?? properties.label ?? String(title),
            locationName: properties.name ?? properties.location ?? String(title),
            count: articleCounts ?? null,
            context: properties.description ?? properties.snippet ?? properties.html ?? null,
            sourceCountry: properties.sourcecountry ?? properties.sourcename ?? null,
            sourceName: properties.sourcename ?? properties.domain ?? properties.sourcecountry ?? null,
            url: properties.url ?? properties.link ?? properties.shareimage ?? null,
            publishedAt: properties.urlpubtimedate ?? null,
            tone: Number.isFinite(tone) ? tone : null,
            themes: splitField(properties.mentionedthemes),
            persons: splitField(properties.persons),
            organizations: splitField(properties.organizations),
            locations: splitField(properties.locations),
          };

          return isWithinBounds(point, bounds) ? point : null;
        })
        .filter(Boolean)
    : [];
}

function normalizeSignalText(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function buildGdeltSignalDedupKey(item) {
  const publishedAt = Date.parse(item.publishedAt ?? "");
  const timeBucket = Number.isFinite(publishedAt) ? Math.floor(publishedAt / (60 * 60 * 1000)) : "na";
  const roundedLat = Number.isFinite(Number(item.latitude)) ? Number(item.latitude).toFixed(2) : "na";
  const roundedLon = Number.isFinite(Number(item.longitude)) ? Number(item.longitude).toFixed(2) : "na";
  const urlKey = item.url ? normalizeSignalText(item.url) : "";
  if (urlKey) {
    return `url:${urlKey}`;
  }
  const titleKey = normalizeSignalText(item.headline ?? item.title ?? item.locationName ?? item.id);
  const locationKey = normalizeSignalText(item.locationName ?? "");
  return `title:${titleKey}|location:${locationKey}|coords:${roundedLat},${roundedLon}|t:${timeBucket}`;
}

function mergeGdeltSignalItems(existing, candidate) {
  const existingCount = Number(existing.count);
  const candidateCount = Number(candidate.count);
  const existingTime = Date.parse(existing.publishedAt ?? "");
  const candidateTime = Date.parse(candidate.publishedAt ?? "");
  const mergedProfiles = [...new Set([...(existing.signalProfiles ?? []), ...(candidate.signalProfiles ?? [])])];
  const mergedQueries = [...new Set([...(existing.matchedQueries ?? []), ...(candidate.matchedQueries ?? [])])];

  return {
    ...existing,
    ...candidate,
    signalProfile: existing.signalProfile ?? candidate.signalProfile,
    signalProfiles: mergedProfiles,
    matchedQuery: existing.matchedQuery ?? candidate.matchedQuery,
    matchedQueries: mergedQueries,
    count:
      Number.isFinite(existingCount) || Number.isFinite(candidateCount)
        ? Math.max(Number.isFinite(existingCount) ? existingCount : 0, Number.isFinite(candidateCount) ? candidateCount : 0)
        : null,
    publishedAt:
      Number.isFinite(existingTime) && Number.isFinite(candidateTime)
        ? new Date(Math.max(existingTime, candidateTime)).toISOString()
        : existing.publishedAt ?? candidate.publishedAt ?? null,
  };
}

function dedupeGdeltSignalEvents(events) {
  const deduped = new Map();
  events.forEach((item) => {
    const key = buildGdeltSignalDedupKey(item);
    const existing = deduped.get(key);
    if (!existing) {
      deduped.set(key, item);
      return;
    }
    deduped.set(key, mergeGdeltSignalItems(existing, item));
  });
  return [...deduped.values()];
}

async function fetchGdeltSignalProfile({ profile, timespan, maxPoints, bounds }) {
  const upstreamUrl = new URL(GDELT_GEOJSON_API_URL);
  upstreamUrl.searchParams.set("QUERY", profile.query);
  upstreamUrl.searchParams.set("TIMESPAN", `${timespan}`);
  upstreamUrl.searchParams.set("MAXROWS", `${maxPoints}`);

  const upstream = await fetch(upstreamUrl);
  if (!upstream.ok) {
    throw new Error(`${profile.label}: ${upstream.status} ${await upstream.text()}`);
  }

  const payload = await upstream.json();
  return normalizeGdeltEvents(payload, bounds).map((event) => ({
    ...event,
    signalProfile: profile.id,
    signalProfiles: [profile.id],
    matchedQuery: profile.query,
    matchedQueries: [profile.query],
  }));
}

function firstAirNowCategoryName(category) {
  if (!category) {
    return null;
  }
  if (typeof category === "string") {
    return category;
  }
  if (typeof category === "object") {
    return firstNonEmpty(category.Name, category.name, category.CategoryName, category.categoryName);
  }
  return null;
}

function normalizeAirNowObservations(payload, bounds) {
  if (!Array.isArray(payload)) {
    return [];
  }

  const grouped = new Map();

  payload.forEach((entry, index) => {
    const longitude = Number(entry.Longitude ?? entry.longitude);
    const latitude = Number(entry.Latitude ?? entry.latitude);
    const aqi = Number(entry.AQI ?? entry.aqi);
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || !Number.isFinite(aqi)) {
      return;
    }

    const point = { longitude, latitude };
    if (!isWithinBounds(point, bounds)) {
      return;
    }

    const siteId = firstNonEmpty(
      entry.SiteCode,
      entry.siteCode,
      entry.FullAQSCode,
      entry.fullAqsCode,
      entry.SiteName,
      entry.siteName,
      entry.ReportingArea,
      entry.reportingArea,
      `airnow-${index}`,
    );
    const key = `${siteId}:${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
    const category = firstAirNowCategoryName(entry.Category);
    const record = grouped.get(key) ?? {
      id: key,
      longitude,
      latitude,
      siteName: firstNonEmpty(entry.SiteName, entry.siteName, entry.ReportingArea, entry.reportingArea, "Air quality monitor"),
      reportingArea: firstNonEmpty(entry.ReportingArea, entry.reportingArea),
      stateCode: firstNonEmpty(entry.StateCode, entry.stateCode),
      countryCode: firstNonEmpty(entry.CountryCode, entry.countryCode),
      dateObserved: firstNonEmpty(entry.DateObserved, entry.dateObserved),
      hourObserved: firstNonEmpty(entry.HourObserved, entry.hourObserved),
      utcOffset: firstNonEmpty(entry.LocalTimeZone, entry.localTimeZone, entry.UtcOffset, entry.utcOffset),
      primaryParameter: firstNonEmpty(entry.ParameterName, entry.parameterName, "AQI"),
      aqi,
      category,
      rawConcentration: firstNonEmpty(entry.RawConcentration, entry.rawConcentration),
      unit: firstNonEmpty(entry.Unit, entry.unit),
      siteCode: firstNonEmpty(entry.SiteCode, entry.siteCode),
      fullAqsCode: firstNonEmpty(entry.FullAQSCode, entry.fullAqsCode),
      observations: [],
    };

    record.observations.push({
      parameter: firstNonEmpty(entry.ParameterName, entry.parameterName, "AQI"),
      aqi,
      category,
      rawConcentration: firstNonEmpty(entry.RawConcentration, entry.rawConcentration),
      unit: firstNonEmpty(entry.Unit, entry.unit),
    });

    if (aqi >= record.aqi) {
      record.aqi = aqi;
      record.primaryParameter = firstNonEmpty(entry.ParameterName, entry.parameterName, record.primaryParameter);
      record.category = category ?? record.category;
      record.rawConcentration = firstNonEmpty(entry.RawConcentration, entry.rawConcentration, record.rawConcentration);
      record.unit = firstNonEmpty(entry.Unit, entry.unit, record.unit);
    }

    grouped.set(key, record);
  });

  return [...grouped.values()];
}

function normalizeNwsAlerts(payload, bounds) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const properties = feature.properties ?? {};
          const geometry = feature.geometry ?? null;
          const center = getGeometryCenter(geometry);
          const geometryBounds = getGeometryBounds(geometry);
          if (!geometry || !center || !doBoundsIntersect(bounds, geometryBounds)) {
            return null;
          }

          return {
            id: feature.id ?? properties.id ?? `nws-alert-${index}`,
            latitude: center.latitude,
            longitude: center.longitude,
            geometry,
            event: properties.event ?? "Alert",
            severity: properties.severity ?? "Unknown",
            certainty: properties.certainty ?? "Unknown",
            urgency: properties.urgency ?? "Unknown",
            areaDesc: properties.areaDesc ?? "n/a",
            headline: properties.headline ?? properties.description ?? properties.event ?? "Alert",
            description: properties.description ?? null,
            instruction: properties.instruction ?? null,
            response: properties.response ?? null,
            senderName: properties.senderName ?? null,
            sent: properties.sent ?? null,
            effective: properties.effective ?? null,
            onset: properties.onset ?? null,
            expires: properties.expires ?? null,
            ends: properties.ends ?? null,
            status: properties.status ?? null,
            messageType: properties.messageType ?? null,
            category: properties.category ?? null,
            url: properties["@id"] ?? properties.id ?? null,
          };
        })
        .filter(Boolean)
    : [];
}

function normalizeNoaaSurfaceObservations(payload, bounds) {
  return Array.isArray(payload?.features)
    ? payload.features
        .map((feature, index) => {
          const properties = feature.properties ?? {};
          const coordinates = feature.geometry?.coordinates ?? [];
          if (coordinates.length < 2) {
            return null;
          }

          const longitude = Number(coordinates[0]);
          const latitude = Number(coordinates[1]);
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
            return null;
          }

          const point = { longitude, latitude };
          if (!isWithinBounds(point, bounds)) {
            return null;
          }

          return {
            id: firstNonEmpty(properties.objectid, properties.stationname, `surface-obs-${index}`),
            longitude,
            latitude,
            stationName: firstNonEmpty(properties.stationname, properties.locationname, "Surface station"),
            locationName: firstNonEmpty(properties.locationname, properties.stationname),
            observedAt: properties.timeobs ?? null,
            temperatureF: properties.temperature ?? null,
            dewpointF: properties.dewpoint ?? null,
            windDirection: properties.winddir ?? null,
            windSpeedKt: properties.windspeed ?? null,
            windGustKt: properties.windgust ?? null,
            pressureMb: properties.sealevelpress ?? null,
            visibilityMi: properties.visibility ?? null,
            cloudCover: properties.cloudcover ?? null,
            seaSurfaceTempF: properties.sst ?? null,
            waveHeightFt: properties.waveheight ?? null,
            elevationFt: properties.elevation ?? null,
            rawData: properties.rawdata ?? null,
          };
        })
        .filter(Boolean)
    : [];
}

function normalizeNdbcStations(xml, bounds, maxStations = 250) {
  const stations = [];
  const pattern = /<station\b([^>]*?)\/?>/giu;

  for (const match of String(xml ?? "").matchAll(pattern)) {
    const attributes = match[1] ?? "";
    const latitude = Number(extractXmlAttributeValue(attributes, "lat"));
    const longitude = Number(extractXmlAttributeValue(attributes, "lon"));
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      continue;
    }
    if (bounds && !isWithinBounds({ latitude, longitude }, bounds)) {
      continue;
    }

    const id = extractXmlAttributeValue(attributes, "id");
    if (!id) {
      continue;
    }

    stations.push({
      id,
      source: "NOAA NDBC",
      stationName: extractXmlAttributeValue(attributes, "name") ?? `NDBC station ${id}`,
      latitude,
      longitude,
      category: firstNonEmpty(extractXmlAttributeValue(attributes, "type"), "buoy"),
      owner: extractXmlAttributeValue(attributes, "owner"),
      program: extractXmlAttributeValue(attributes, "pgm"),
      stationUrl: `https://www.ndbc.noaa.gov/station_page.php?station=${encodeURIComponent(id)}`,
    });

    if (stations.length >= maxStations) {
      break;
    }
  }

  return stations;
}

function normalizeNoaaCoopsStations(payload, bounds, stationType, maxStations = 250) {
  const rows = Array.isArray(payload?.stations)
    ? payload.stations
    : Array.isArray(payload?.stationList)
      ? payload.stationList
      : [];

  const stations = [];
  for (const item of rows) {
    const latitude = Number(item?.lat);
    const longitude = Number(item?.lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      continue;
    }
    if (bounds && !isWithinBounds({ latitude, longitude }, bounds)) {
      continue;
    }

    const id = item?.id;
    if (!id) {
      continue;
    }

    stations.push({
      id: `${stationType}-${id}`,
      source: "NOAA CO-OPS",
      stationId: String(id),
      stationName: item?.name ?? `CO-OPS station ${id}`,
      latitude,
      longitude,
      category: stationType === "currents" ? "current meter" : "water level",
      stateCode: item?.state ?? null,
      affiliations: item?.affiliations ?? null,
      tidal: item?.tidal ?? null,
      greatLakes: item?.greatlakes ?? null,
      stationUrl: `https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/${encodeURIComponent(id)}.json`,
    });

    if (stations.length >= maxStations) {
      break;
    }
  }

  return stations;
}

function normalizeUsgsWaterServices(payload, bounds, { maxAgeHours = 72, maxSites = 250 } = {}) {
  const series = Array.isArray(payload?.value?.timeSeries) ? payload.value.timeSeries : [];
  const maxAgeMs = Math.max(1, maxAgeHours) * 60 * 60 * 1000;
  const now = Date.now();
  const sites = new Map();

  for (const item of series) {
    const sourceInfo = item?.sourceInfo ?? {};
    const siteCode = sourceInfo.siteCode?.[0]?.value ?? null;
    const latitude = Number(sourceInfo.geoLocation?.geogLocation?.latitude);
    const longitude = Number(sourceInfo.geoLocation?.geogLocation?.longitude);
    const variableCode =
      item?.variable?.variableCode?.find((code) => code?.default)?.value ??
      item?.variable?.variableCode?.[0]?.value ??
      null;

    if (!siteCode || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      continue;
    }

    if (!isWithinBounds({ latitude, longitude }, bounds)) {
      continue;
    }

    const flattenedValues = Array.isArray(item?.values)
      ? item.values.flatMap((entry) => (Array.isArray(entry?.value) ? entry.value : []))
      : [];
    const noDataValue = Number(item?.variable?.noDataValue);
    const latest = flattenedValues
      .map((entry) => {
        const numericValue = Number(entry?.value);
        const observedAt = entry?.dateTime ?? null;
        const observedAtMs = observedAt ? Date.parse(observedAt) : Number.NaN;
        const qualifiers = Array.isArray(entry?.qualifiers) ? entry.qualifiers.map((value) => String(value)) : [];
        if (!Number.isFinite(numericValue)) {
          return null;
        }
        if (Number.isFinite(noDataValue) && numericValue === noDataValue) {
          return null;
        }
        if (qualifiers.includes("Dis")) {
          return null;
        }
        if (Number.isFinite(observedAtMs) && now - observedAtMs > maxAgeMs) {
          return null;
        }
        return {
          numericValue,
          observedAt,
          observedAtMs,
          qualifiers,
        };
      })
      .filter(Boolean)
      .sort((left, right) => {
        const leftTime = Number.isFinite(left.observedAtMs) ? left.observedAtMs : 0;
        const rightTime = Number.isFinite(right.observedAtMs) ? right.observedAtMs : 0;
        return rightTime - leftTime;
      })[0];

    if (!latest) {
      continue;
    }

    let site = sites.get(siteCode);
    if (!site) {
      site = {
        id: siteCode,
        siteCode,
        siteName: sourceInfo.siteName ?? `USGS site ${siteCode}`,
        latitude,
        longitude,
        siteType: findSiteProperty(sourceInfo.siteProperty, "siteTypeCd"),
        huc: findSiteProperty(sourceInfo.siteProperty, "hucCd"),
        stateCode: findSiteProperty(sourceInfo.siteProperty, "stateCd"),
        countyCode: findSiteProperty(sourceInfo.siteProperty, "countyCd"),
        timezone:
          sourceInfo.timeZoneInfo?.daylightSavingsTimeZone?.zoneAbbreviation ??
          sourceInfo.timeZoneInfo?.defaultTimeZone?.zoneAbbreviation ??
          null,
        observedAt: latest.observedAt,
        provisional: latest.qualifiers.includes("P"),
        qualifiers: [...latest.qualifiers],
        dischargeCfs: null,
        gageHeightFt: null,
        dischargeObservedAt: null,
        gageHeightObservedAt: null,
        siteUrl: `https://waterdata.usgs.gov/nwis/uv?site_no=${encodeURIComponent(siteCode)}`,
      };
      sites.set(siteCode, site);
    }

    const observedAtMs = latest.observedAt ? Date.parse(latest.observedAt) : Number.NaN;
    const currentObservedAtMs = site.observedAt ? Date.parse(site.observedAt) : Number.NaN;
    if (!site.observedAt || (Number.isFinite(observedAtMs) && observedAtMs > currentObservedAtMs)) {
      site.observedAt = latest.observedAt;
    }

    site.provisional = site.provisional || latest.qualifiers.includes("P");
    site.qualifiers = [...new Set(site.qualifiers.concat(latest.qualifiers))];

    if (variableCode === "00060") {
      site.dischargeCfs = latest.numericValue;
      site.dischargeObservedAt = latest.observedAt;
    }
    if (variableCode === "00065") {
      site.gageHeightFt = latest.numericValue;
      site.gageHeightObservedAt = latest.observedAt;
    }
  }

  return [...sites.values()]
    .filter((site) => Number.isFinite(site.dischargeCfs) || Number.isFinite(site.gageHeightFt))
    .sort((left, right) => {
      const leftTime = left.observedAt ? Date.parse(left.observedAt) : 0;
      const rightTime = right.observedAt ? Date.parse(right.observedAt) : 0;
      if (leftTime !== rightTime) {
        return rightTime - leftTime;
      }
      return left.siteName.localeCompare(right.siteName);
    })
    .slice(0, maxSites);
}

function extractKmlLinks(kmlText, baseUrl) {
  const links = [];
  const hrefRegex = /<href>([\s\S]*?)<\/href>/giu;
  for (const match of kmlText.matchAll(hrefRegex)) {
    const href = decodeXmlText(match[1]);
    if (!href) {
      continue;
    }
    try {
      const resolved = new URL(href, baseUrl).toString();
      if (/\.kml(?:[?#].*)?$/iu.test(resolved)) {
        links.push(resolved);
      }
    } catch {
      continue;
    }
  }
  return [...new Set(links)];
}

function parseHurricaneKml(kmlText, sourceUrl) {
  const documentName = parseKmlDocumentName(kmlText) ?? "Tropical cyclone";
  const placemarks = [];
  const placemarkRegex = /<Placemark\b[\s\S]*?<\/Placemark>/giu;

  for (const [index, match] of [...kmlText.matchAll(placemarkRegex)].entries()) {
    const placemarkText = match[0];
    const nameMatch = placemarkText.match(/<name>([\s\S]*?)<\/name>/iu);
    const descriptionMatch = placemarkText.match(/<description>([\s\S]*?)<\/description>/iu);
    const lineMatch = placemarkText.match(/<LineString\b[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>[\s\S]*?<\/LineString>/iu);
    const pointMatch = placemarkText.match(/<Point\b[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>[\s\S]*?<\/Point>/iu);
    const placemarkName = nameMatch ? stripKmlTags(nameMatch[1]) : `${documentName} item ${index + 1}`;
    const description = descriptionMatch ? stripKmlTags(descriptionMatch[1]) : null;

    if (lineMatch) {
      const coordinates = parseKmlCoordinates(lineMatch[1]);
      if (coordinates.length >= 2) {
        const midpoint = coordinates[Math.floor(coordinates.length / 2)];
        placemarks.push({
          id: `${sourceUrl}#line-${index}`,
          latitude: midpoint.latitude,
          longitude: midpoint.longitude,
          geometry: {
            type: "LineString",
            coordinates: coordinates.map((point) => [point.longitude, point.latitude]),
          },
          stormName: documentName,
          title: placemarkName,
          description,
          url: sourceUrl,
        });
      }
    } else if (pointMatch) {
      const coordinates = parseKmlCoordinates(pointMatch[1]);
      if (coordinates.length) {
        placemarks.push({
          id: `${sourceUrl}#point-${index}`,
          latitude: coordinates[0].latitude,
          longitude: coordinates[0].longitude,
          geometry: {
            type: "Point",
            coordinates: [coordinates[0].longitude, coordinates[0].latitude],
          },
          stormName: documentName,
          title: placemarkName,
          description,
          url: sourceUrl,
        });
      }
    }
  }

  return placemarks;
}

async function getMaritimeMetadata() {
  if (Date.now() < maritimeMetadataCache.expiresAt && maritimeMetadataCache.items.size > 0) {
    return maritimeMetadataCache.items;
  }

  const response = await fetch(DIGITRAFFIC_MARINE_VESSELS_URL);
  if (!response.ok) {
    throw new Error(`Digitraffic metadata failed: ${response.status}`);
  }

  const payload = await response.json();
  maritimeMetadataCache = {
    items: normalizeDigitrafficMetadata(payload),
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  return maritimeMetadataCache.items;
}

function areBoundsSubset(inner, outer) {
  if (!inner || !outer) {
    return false;
  }
  return (
    inner.south >= outer.south &&
    inner.north <= outer.north &&
    inner.west >= outer.west &&
    inner.east <= outer.east
  );
}

function mergeMaritimeProviders(providers, bounds) {
  const vesselsByMmsi = new Map();
  for (const provider of providers) {
    for (const vessel of provider.vessels) {
      if (!vessel?.mmsi) {
        continue;
      }
      if (!vesselsByMmsi.has(vessel.mmsi)) {
        vesselsByMmsi.set(vessel.mmsi, vessel);
      }
    }
  }

  const sources = providers.map((provider) => ({
    source: provider.source,
    coverage: provider.coverage,
    count: provider.vessels.length,
  }));

  return {
    source: providers.length > 1 ? "Aggregated maritime feeds" : providers[0].source,
    coverage: sources.map((item) => item.coverage).join("; "),
    fetchedAt: new Date().toISOString(),
    count: vesselsByMmsi.size,
    bounds,
    sources,
    warnings: [],
    vessels: Array.from(vesselsByMmsi.values()),
  };
}

async function fetchDigitrafficMaritime(bounds) {
  const [locationsResponse, metadata] = await Promise.all([
    fetch(DIGITRAFFIC_MARINE_LOCATIONS_URL),
    getMaritimeMetadata(),
  ]);

  if (!locationsResponse.ok) {
    const detail = await locationsResponse.text();
    throw new Error(`Digitraffic maritime request failed: ${locationsResponse.status} ${detail}`);
  }

  const payload = await locationsResponse.json();
  const vessels = normalizeDigitrafficLocations(payload)
    .filter((point) => isWithinBounds(point, bounds))
    .map((point) => ({
      ...point,
      source: "Digitraffic / Fintraffic",
      metadata: metadata.get(point.mmsi) ?? null,
    }));

  return {
    source: "Digitraffic / Fintraffic",
    coverage: "Finnish waterways",
    vessels,
  };
}

async function fetchAishubMaritime(bounds) {
  const now = Date.now();
  if (
    now - aishubMaritimeCache.fetchedAt < 60 * 1000 &&
    areBoundsSubset(bounds, aishubMaritimeCache.bounds)
  ) {
    return {
      source: "AISHub",
      coverage: "Global community AIS contributors",
      vessels: aishubMaritimeCache.vessels.filter((vessel) => isWithinBounds(vessel, bounds)),
    };
  }

  const username = process.env.AISHUB_USERNAME?.trim();
  if (!username) {
    throw new Error("AISHub is not configured");
  }

  const query = new URLSearchParams({
    username,
    format: "1",
    output: "json",
    compress: "0",
    latmin: String(bounds.south),
    latmax: String(bounds.north),
    lonmin: String(bounds.west),
    lonmax: String(bounds.east),
    interval: "15",
  });
  const response = await fetch(`${AISHUB_MARITIME_URL}?${query.toString()}`);
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AISHub maritime request failed: ${response.status} ${detail}`);
  }

  const payload = await response.json();
  if (payload?.ERROR || payload?.error) {
    throw new Error(`AISHub maritime request failed: ${payload.ERROR ?? payload.error}`);
  }
  const vessels = normalizeAishubLocations(payload).filter((point) => isWithinBounds(point, bounds));
  aishubMaritimeCache = {
    bounds,
    vessels,
    fetchedAt: now,
  };

  return {
    source: "AISHub",
    coverage: "Global community AIS contributors",
    vessels,
  };
}

async function handleMaritime(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const providers = await Promise.allSettled([
      fetchDigitrafficMaritime(bounds),
      process.env.AISHUB_USERNAME?.trim() ? fetchAishubMaritime(bounds) : Promise.resolve(null),
    ]);

    const availableProviders = providers
      .filter((result) => result.status === "fulfilled" && result.value)
      .map((result) => result.value);
    const failedProviders = providers
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason?.message ?? "Unknown maritime provider error");

    if (!availableProviders.length) {
      return sendJson(res, 502, {
        error: "Unable to fetch maritime data",
        detail: failedProviders.join("; ") || "No maritime providers available",
      });
    }

    const payload = mergeMaritimeProviders(availableProviders, bounds);
    payload.warnings = failedProviders;
    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch maritime data",
      detail: error.message,
    });
  }
}

async function handleTraffic(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const payload = await getOrSetCachedResponse(`traffic:${requestUrl.search}`, 30_000, async () => {
      const providers = await Promise.allSettled([
        fetchDigitrafficTraffic(bounds),
        fetchNswTrafficFeed(bounds, AUSTRALIA_TRAFFIC_FEEDS[0]),
        fetchVictoriaTrafficFeed(bounds, AUSTRALIA_TRAFFIC_FEEDS[1]),
        ...MAINROADS_WA_FEEDS.map((feedConfig) => fetchMainRoadsWaTrafficFeed(bounds, feedConfig)),
        ...NZTA_TRAFFIC_FEEDS.map((feedConfig) => fetchNztaTrafficFeed(bounds, feedConfig)),
        fetchOpen511Traffic(bounds),
      ]);

      const availableProviders = providers
        .filter((result) => result.status === "fulfilled" && result.value)
        .map((result) => result.value);
      const failedProviders = providers
        .filter((result) => result.status === "rejected")
        .map((result) => result.reason?.message ?? "Unknown traffic provider error");

      if (!availableProviders.length) {
        throw createHttpError(502, failedProviders.join("; ") || "No traffic providers available");
      }

      const events = availableProviders.flatMap((provider) => provider.events);
      const sources = availableProviders.map((provider) => ({
        source: provider.source,
        coverage: provider.coverage,
        count: provider.events.length,
      }));

      return {
        source: "Aggregated traffic feeds",
        coverage: sources.map((item) => item.coverage).join("; "),
        fetchedAt: new Date().toISOString(),
        count: events.length,
        bounds,
        sources,
        warnings: failedProviders,
        events,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: "Unable to fetch traffic data",
      detail: error.message,
    });
  }
}

async function handleEarthquakes(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const period = (requestUrl.searchParams.get("period") ?? "day").trim().toLowerCase();
    const minimum = (requestUrl.searchParams.get("minimum") ?? "2.5").trim().toLowerCase();
    const key = `${minimum}_${period}`;
    const upstreamUrl = USGS_EARTHQUAKE_FEEDS.get(key) ?? USGS_EARTHQUAKE_FEEDS.get("2.5_day");
    const minMagnitude = Number.parseFloat(requestUrl.searchParams.get("minMagnitude") ?? minimum);
    const payload = await getOrSetCachedResponse(`earthquakes:${requestUrl.search}`, 30_000, async () => {
      const upstream = await fetch(upstreamUrl);
      if (!upstream.ok) {
        throw createHttpError(upstream.status, await upstream.text());
      }

      const upstreamPayload = await upstream.json();
      const events = normalizeEarthquakeFeed(upstreamPayload, bounds, minMagnitude);

      return {
        source: "USGS Earthquake Hazards Program",
        feed: key,
        fetchedAt: new Date().toISOString(),
        count: events.length,
        bounds,
        events,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: error.status ? "USGS earthquake request failed" : "Unable to fetch earthquakes",
      detail: error.message,
    });
  }
}

async function handleEvents(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const categories = (requestUrl.searchParams.get("categories") ?? "wildfires,severeStorms,volcanoes")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    const days = Math.max(1, Math.min(60, Number.parseInt(requestUrl.searchParams.get("days") ?? "14", 10)));
    const limit = Math.max(1, Math.min(200, Number.parseInt(requestUrl.searchParams.get("limit") ?? "100", 10)));
    const status = (requestUrl.searchParams.get("status") ?? "open").trim().toLowerCase();

    const payload = await getOrSetCachedResponse(`events:${requestUrl.search}`, 60_000, async () => {
      const upstreamUrl = new URL(EONET_EVENTS_GEOJSON_URL);
      upstreamUrl.searchParams.set("category", categories.join(","));
      upstreamUrl.searchParams.set("status", status);
      upstreamUrl.searchParams.set("days", `${days}`);
      upstreamUrl.searchParams.set("limit", `${limit}`);
      if (bounds) {
        upstreamUrl.searchParams.set("bbox", `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}`);
      }

      const providers = await Promise.allSettled([
        fetch(upstreamUrl).then(async (upstream) => {
          if (!upstream.ok) {
            throw createHttpError(upstream.status, await upstream.text());
          }

          const upstreamPayload = await upstream.json();
          return {
            source: "NASA EONET",
            coverage: "Global natural events",
            events: normalizeEonetEvents(upstreamPayload, bounds),
          };
        }),
        fetchNswRfsEvents(bounds, categories),
        fetchActEseEvents(bounds, categories),
      ]);

      const availableProviders = providers
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);
      const warnings = providers
        .flatMap((result, index) =>
          result.status === "rejected"
            ? [
                `${
                  ["NASA EONET", "NSW Rural Fire Service", "ACT Emergency Services Agency"][index] ?? `Provider ${index + 1}`
                }: ${result.reason?.message ?? "Unknown event provider error"}`,
              ]
            : [],
        );

      if (!availableProviders.length) {
        throw createHttpError(502, warnings.join("; ") || "No event providers available");
      }

      const events = availableProviders.flatMap((provider) => provider.events);
      const sources = availableProviders.map((provider) => ({
        source: provider.source,
        coverage: provider.coverage,
        count: provider.events.length,
      }));

      return {
        source: availableProviders.length > 1 ? "Aggregated event feeds" : availableProviders[0].source,
        categories,
        days,
        status,
        fetchedAt: new Date().toISOString(),
        count: events.length,
        bounds,
        sources,
        warnings,
        events,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: error.status ? "Event feed request failed" : "Unable to fetch event layers",
      detail: error.message,
    });
  }
}

async function handleFirms(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const mapKey = process.env.FIRMS_MAP_KEY;

  if (!mapKey) {
    return sendJson(res, 503, {
      error: "NASA FIRMS is not configured",
      detail: "Set FIRMS_MAP_KEY in the local environment to enable NASA FIRMS active fire detections.",
    });
  }

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const area = bounds ? `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}` : "world";
    const dayRange = Math.max(1, Math.min(5, Number.parseInt(requestUrl.searchParams.get("dayRange") ?? "1", 10)));

    const providerResults = await Promise.allSettled(
      FIRMS_SOURCE_IDS.map(async (sourceId) => {
        const upstreamUrl = new URL(
          `${FIRMS_API_BASE_URL}/${encodeURIComponent(mapKey)}/${encodeURIComponent(sourceId)}/${area}/${dayRange}`,
        );
        const upstream = await fetch(upstreamUrl);
        if (!upstream.ok) {
          throw new Error(`${sourceId}: ${upstream.status} ${await upstream.text()}`);
        }

        const csvText = await upstream.text();
        return {
          source: sourceId,
          detections: normalizeFirmsDetections(parseCsv(csvText), bounds, sourceId),
        };
      }),
    );

    const successfulProviders = providerResults
      .filter((result) => result.status === "fulfilled")
      .map((result) => result.value);
    const warnings = providerResults
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason?.message ?? "Unknown FIRMS provider error");

    if (!successfulProviders.length) {
      return sendJson(res, 502, {
        error: "NASA FIRMS request failed",
        detail: warnings.join("; ") || "No FIRMS sources returned data",
      });
    }

    const detections = successfulProviders.flatMap((provider) => provider.detections);
    return sendJson(res, 200, {
      source: "NASA FIRMS",
      portal: FIRMS_PORTAL_URL,
      sensors: successfulProviders.map((provider) => provider.source),
      dayRange,
      fetchedAt: new Date().toISOString(),
      count: detections.length,
      bounds,
      warnings,
      detections,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch NASA FIRMS active fires",
      detail: error.message,
    });
  }
}

async function handleGdelt(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const baseQuery = (requestUrl.searchParams.get("query") ?? "").trim();
    const timespan = Math.max(1, Math.min(72 * 60, Number.parseInt(requestUrl.searchParams.get("timespan") ?? "720", 10)));
    const maxPoints = Math.max(1, Math.min(500, Number.parseInt(requestUrl.searchParams.get("maxPoints") ?? "250", 10)));
    const mode = (requestUrl.searchParams.get("mode") ?? "signals").trim().toLowerCase();

    const payload = await getOrSetCachedResponse(`gdelt:${requestUrl.search}`, 60_000, async () => {
      if (mode === "raw") {
        const upstreamUrl = new URL(GDELT_GEOJSON_API_URL);
        upstreamUrl.searchParams.set("QUERY", baseQuery);
        upstreamUrl.searchParams.set("TIMESPAN", `${timespan}`);
        upstreamUrl.searchParams.set("MAXROWS", `${maxPoints}`);

        const upstream = await fetch(upstreamUrl);
        if (!upstream.ok) {
          throw createHttpError(upstream.status, await upstream.text());
        }

        const upstreamPayload = await upstream.json();
        const events = normalizeGdeltEvents(upstreamPayload, bounds);

        return {
          source: "GDELT GKG GeoJSON",
          mode,
          query: baseQuery,
          baseQuery,
          timespan,
          maxPoints,
          viewportScoped: Boolean(bounds),
          fetchedAt: new Date().toISOString(),
          count: events.length,
          bounds,
          events,
        };
      }

      const signalProfiles = [...GDELT_SIGNAL_PROFILES];
      if (baseQuery) {
        signalProfiles.push({
          id: "custom",
          label: "Custom",
          query: baseQuery,
        });
      }

      const perProfileMaxPoints = Math.max(20, Math.min(80, Math.ceil(maxPoints / Math.max(signalProfiles.length, 1))));
      const profileResults = await Promise.allSettled(
        signalProfiles.map((profile) => fetchGdeltSignalProfile({ profile, timespan, maxPoints: perProfileMaxPoints, bounds })),
      );
      const warnings = profileResults
        .filter((result) => result.status === "rejected")
        .map((result) => result.reason?.message ?? "Unknown GDELT profile error");
      const successfulResults = profileResults
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value);

      if (!successfulResults.length) {
        throw createHttpError(502, warnings.join("; ") || "No GDELT signal profiles returned data");
      }

      const events = dedupeGdeltSignalEvents(successfulResults)
        .sort((left, right) => {
          const rightCount = Number(right.count);
          const leftCount = Number(left.count);
          if (Number.isFinite(rightCount) || Number.isFinite(leftCount)) {
            return (Number.isFinite(rightCount) ? rightCount : 0) - (Number.isFinite(leftCount) ? leftCount : 0);
          }
          return Date.parse(right.publishedAt ?? "") - Date.parse(left.publishedAt ?? "");
        })
        .slice(0, maxPoints);

      return {
        source: "GDELT GKG GeoJSON",
        mode,
        query: baseQuery,
        baseQuery,
        timespan,
        maxPoints,
        viewportScoped: Boolean(bounds),
        fetchedAt: new Date().toISOString(),
        profiles: signalProfiles.map(({ id, label, query }) => ({ id, label, query })),
        count: events.length,
        bounds,
        warnings,
        events,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: error.status ? "GDELT request failed" : "Unable to fetch GDELT events",
      detail: error.message,
    });
  }
}

async function handleNwsAlerts(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const upstreamUrl = new URL(NWS_ALERTS_URL);
    upstreamUrl.searchParams.set("status", "actual");
    upstreamUrl.searchParams.set("message_type", "alert");

    const payload = await getOrSetCachedResponse(`nws-alerts:${requestUrl.search}`, 60_000, async () => {
      const upstream = await fetch(upstreamUrl, {
        headers: {
          Accept: "application/geo+json",
          "User-Agent": "Mapr/1.0 (local NOAA/NWS viewer)",
        },
      });

      if (!upstream.ok) {
        throw createHttpError(upstream.status, await upstream.text());
      }

      const upstreamPayload = await upstream.json();
      const alerts = normalizeNwsAlerts(upstreamPayload, bounds);

      return {
        source: "NOAA / National Weather Service",
        fetchedAt: new Date().toISOString(),
        count: alerts.length,
        bounds,
        alerts,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: error.status ? "NWS alerts request failed" : "Unable to fetch NWS alerts",
      detail: error.message,
    });
  }
}

async function handleSurfaceObservations(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const limit = Math.max(25, Math.min(500, Number.parseInt(requestUrl.searchParams.get("limit") ?? "250", 10)));
    const upstreamUrl = new URL(NOAA_SURFACE_OBS_LAYER_URL);
    upstreamUrl.searchParams.set("where", "1=1");
    upstreamUrl.searchParams.set(
      "outFields",
      [
        "objectid",
        "timeobs",
        "stationname",
        "locationname",
        "elevation",
        "temperature",
        "dewpoint",
        "winddir",
        "windspeed",
        "windgust",
        "sealevelpress",
        "visibility",
        "preschange",
        "sst",
        "waveheight",
        "cloudcover",
        "rawdata",
      ].join(","),
    );
    upstreamUrl.searchParams.set("returnGeometry", "true");
    upstreamUrl.searchParams.set("f", "geojson");
    upstreamUrl.searchParams.set("outSR", "4326");
    upstreamUrl.searchParams.set("resultRecordCount", `${limit}`);
    upstreamUrl.searchParams.set("orderByFields", "timeobs DESC");
    if (bounds) {
      upstreamUrl.searchParams.set("geometryType", "esriGeometryEnvelope");
      upstreamUrl.searchParams.set("spatialRel", "esriSpatialRelIntersects");
      upstreamUrl.searchParams.set("inSR", "4326");
      upstreamUrl.searchParams.set("geometry", `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}`);
    }

    const upstream = await fetch(upstreamUrl, {
      headers: {
        Accept: "application/geo+json, application/json;q=0.9",
        "User-Agent": "Mapr/1.0 (local NOAA surface observations viewer)",
      },
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      return sendJson(res, upstream.status, {
        error: "NOAA surface observations request failed",
        detail,
      });
    }

    const payload = await upstream.json();
    const observations = normalizeNoaaSurfaceObservations(payload, bounds);

    return sendJson(res, 200, {
      source: "NOAA surface observations",
      fetchedAt: new Date().toISOString(),
      count: observations.length,
      bounds,
      observations,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch NOAA surface observations",
      detail: error.message,
    });
  }
}

async function handleMarineObservations(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const maxStations = Math.max(25, Math.min(400, Number.parseInt(requestUrl.searchParams.get("maxStations") ?? "250", 10)));

    const providers = await Promise.allSettled([
      fetch(NDBC_ACTIVE_STATIONS_URL, {
        headers: {
          Accept: "application/xml, text/xml;q=0.9, */*;q=0.1",
          "User-Agent": "Mapr/1.0 (local NOAA NDBC viewer)",
        },
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error(`NOAA NDBC request failed: ${response.status} ${await response.text()}`);
        }
        return {
          source: "NOAA NDBC",
          coverage: "Global marine buoys and coastal stations",
          stations: normalizeNdbcStations(await response.text(), bounds, maxStations),
        };
      }),
      fetch(`${NOAA_COOPS_STATIONS_URL}?type=waterlevels`, {
        headers: {
          Accept: "application/json",
          "User-Agent": "Mapr/1.0 (local NOAA CO-OPS viewer)",
        },
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error(`NOAA CO-OPS water level request failed: ${response.status} ${await response.text()}`);
        }
        return {
          source: "NOAA CO-OPS",
          coverage: "Water level stations",
          stations: normalizeNoaaCoopsStations(await response.json(), bounds, "waterlevels", maxStations),
        };
      }),
      fetch(`${NOAA_COOPS_STATIONS_URL}?type=currents`, {
        headers: {
          Accept: "application/json",
          "User-Agent": "Mapr/1.0 (local NOAA CO-OPS viewer)",
        },
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error(`NOAA CO-OPS currents request failed: ${response.status} ${await response.text()}`);
        }
        return {
          source: "NOAA CO-OPS",
          coverage: "Current meter stations",
          stations: normalizeNoaaCoopsStations(await response.json(), bounds, "currents", maxStations),
        };
      }),
    ]);

    const availableProviders = providers
      .filter((result) => result.status === "fulfilled" && result.value)
      .map((result) => result.value);
    const failedProviders = providers
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason?.message ?? "Unknown marine observation provider error");

    if (!availableProviders.length) {
      return sendJson(res, 502, {
        error: "Unable to fetch marine observations",
        detail: failedProviders.join("; ") || "No marine observation providers available",
      });
    }

    const stations = availableProviders.flatMap((provider) => provider.stations);
    const sources = availableProviders.map((provider) => ({
      source: provider.source,
      coverage: provider.coverage,
      count: provider.stations.length,
    }));

    return sendJson(res, 200, {
      source: "Aggregated marine observations",
      fetchedAt: new Date().toISOString(),
      count: stations.length,
      bounds,
      sources,
      warnings: failedProviders,
      stations,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch marine observations",
      detail: error.message,
    });
  }
}

async function handleWaterServices(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const maxSites = Math.max(25, Math.min(500, Number.parseInt(requestUrl.searchParams.get("maxSites") ?? "250", 10)));
    const maxAgeHours = Math.max(1, Math.min(168, Number.parseInt(requestUrl.searchParams.get("maxAgeHours") ?? "72", 10)));
    const upstreamUrl = new URL(USGS_WATER_SERVICES_IV_URL);

    upstreamUrl.searchParams.set("format", "json");
    upstreamUrl.searchParams.set("siteType", "ST");
    upstreamUrl.searchParams.set("siteStatus", "active");
    upstreamUrl.searchParams.set("parameterCd", "00060,00065");
    if (bounds && !isUsgsWaterBoundsSupported(bounds)) {
      return sendJson(res, 422, {
        error: "USGS water requires a tighter viewport",
        detail: "Zoom in to roughly city scale before enabling this layer.",
      });
    }
    if (bounds) {
      upstreamUrl.searchParams.set("bBox", `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}`);
    }

    const upstream = await fetch(upstreamUrl, {
      headers: {
        Accept: "application/json",
        "User-Agent": "Mapr/1.0 (local USGS Water Services viewer)",
      },
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      return sendJson(res, upstream.status, {
        error: "USGS water services request failed",
        detail,
      });
    }

    const payload = await upstream.json();
    const gauges = normalizeUsgsWaterServices(payload, bounds, { maxAgeHours, maxSites });

    return sendJson(res, 200, {
      source: "USGS Water Services",
      fetchedAt: new Date().toISOString(),
      count: gauges.length,
      bounds,
      maxSites,
      maxAgeHours,
      gauges,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch USGS water services",
      detail: error.message,
    });
  }
}

function isUsgsWaterBoundsSupported(bounds) {
  if (!bounds) {
    return false;
  }

  const latSpan = Math.abs(Number(bounds.lamax) - Number(bounds.lamin));
  const lonSpan = Math.abs(Number(bounds.lomax) - Number(bounds.lomin));
  return latSpan <= 2 && lonSpan <= 1;
}

async function handleAirQuality(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const apiKey = process.env.AIRNOW_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, {
      error: "AirNow API key is not configured",
      detail: "Set AIRNOW_API_KEY in .env to enable viewport-scoped air quality observations.",
    });
  }

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    if (!bounds) {
      return sendJson(res, 400, {
        error: "Air quality bounds are required",
        detail: "Provide lamin, lomin, lamax, and lomax to query AirNow monitor observations.",
      });
    }

    const observationHours = Math.max(1, Math.min(6, Number.parseInt(requestUrl.searchParams.get("hours") ?? "1", 10)));
    const parameters = (requestUrl.searchParams.get("parameters") ?? "PM25,OZONE,PM10,CO,NO2,SO2")
      .split(",")
      .map((value) => value.trim().toUpperCase())
      .filter(Boolean)
      .join(",");
    const end = new Date();
    end.setUTCMinutes(0, 0, 0);
    const start = new Date(end.getTime() - (observationHours - 1) * 60 * 60 * 1000);

    const upstreamUrl = new URL(AIRNOW_OBSERVATIONS_URL);
    upstreamUrl.searchParams.set("startDate", start.toISOString().slice(0, 13));
    upstreamUrl.searchParams.set("endDate", end.toISOString().slice(0, 13));
    upstreamUrl.searchParams.set("parameters", parameters);
    upstreamUrl.searchParams.set("BBOX", `${bounds.lomin},${bounds.lamin},${bounds.lomax},${bounds.lamax}`);
    upstreamUrl.searchParams.set("dataType", "A");
    upstreamUrl.searchParams.set("format", "application/json");
    upstreamUrl.searchParams.set("verbose", "0");
    upstreamUrl.searchParams.set("monitorType", "0");
    upstreamUrl.searchParams.set("includerawconcentrations", "1");
    upstreamUrl.searchParams.set("API_KEY", apiKey);

    const upstream = await fetch(upstreamUrl);
    if (!upstream.ok) {
      const detail = await upstream.text();
      return sendJson(res, upstream.status, {
        error: "AirNow request failed",
        detail,
      });
    }

    const payload = await upstream.json();
    const observations = normalizeAirNowObservations(payload, bounds);

    return sendJson(res, 200, {
      source: "AirNow",
      coverage: "United States monitor observations",
      fetchedAt: new Date().toISOString(),
      count: observations.length,
      bounds,
      parameters: parameters.split(","),
      hours: observationHours,
      observations,
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: "Unable to fetch air quality data",
      detail: error.message,
    });
  }
}

async function handleHurricanes(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const payload = await getOrSetCachedResponse(`hurricanes:${requestUrl.search}`, 180_000, async () => {
      const activeKml = await fetch(NHC_ACTIVE_KML_URL, {
        headers: {
          Accept: "application/vnd.google-earth.kml+xml, application/xml;q=0.9, text/xml;q=0.8",
          "User-Agent": "Mapr/1.0 (local NOAA/NHC viewer)",
        },
      });

      if (!activeKml.ok) {
        throw createHttpError(activeKml.status, await activeKml.text());
      }

      const activeKmlText = await activeKml.text();
      const candidateLinks = extractKmlLinks(activeKmlText, NHC_ACTIVE_KML_URL)
        .filter((url) => /(track|forecast|advisory|5day|cone|pts|lin)/iu.test(url))
        .slice(0, 24);

      const datasets = await Promise.all(
        candidateLinks.map(async (url) => {
          try {
            const kmlText = await fetch(url, {
              headers: {
                Accept: "application/vnd.google-earth.kml+xml, application/xml;q=0.9, text/xml;q=0.8",
                "User-Agent": "Mapr/1.0 (local NOAA/NHC viewer)",
              },
            }).then(async (response) => {
              if (!response.ok) {
                throw new Error(`${response.status}`);
              }
              return response.text();
            });
            return parseHurricaneKml(kmlText, url);
          } catch {
            return [];
          }
        }),
      );

      const storms = datasets
        .flat()
        .filter((item) => doBoundsIntersect(bounds, getGeometryBounds(item.geometry)));

      return {
        source: "NOAA / National Hurricane Center",
        fetchedAt: new Date().toISOString(),
        count: storms.length,
        bounds,
        storms,
        activeProducts: candidateLinks.length,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: error.status ? "NHC active track index request failed" : "Unable to fetch hurricane tracks",
      detail: error.message,
    });
  }
}

async function handleCapAlerts(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    const bounds = buildBounds(requestUrl.searchParams);
    const payload = await getOrSetCachedResponse(`cap-alerts:${requestUrl.search}`, 120_000, async () => {
      const feedResults = await Promise.allSettled(
        GLOBAL_CAP_FEEDS.map(async (feed) => {
          const response = await fetch(feed.url, {
            headers: {
              "User-Agent": "Mapr/1.0 (local CAP alert viewer)",
            },
          });

          if (!response.ok) {
            throw createHttpError(response.status, `${feed.label} feed failed: ${response.status}`);
          }

          return {
            feed,
            xml: await response.text(),
          };
        }),
      );

      const feedPayloads = feedResults.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
      const feedErrors = feedResults.flatMap((result, index) =>
        result.status === "rejected"
          ? [
              {
                id: GLOBAL_CAP_FEEDS[index]?.id ?? `feed-${index}`,
                label: GLOBAL_CAP_FEEDS[index]?.label ?? `Feed ${index + 1}`,
                detail: result.reason?.message ?? "Unknown CAP feed error",
                status: result.reason?.status ?? null,
              },
            ]
          : [],
      );

      const alertLists = await Promise.all(
        feedPayloads.map(async ({ feed, xml }) => {
          if (feed.format === "cap-direct") {
            return parseCapAlertDocuments(xml, feed).filter(
              (alert) => alert?.geometry && doBoundsIntersect(bounds, alert.bounds ?? getGeometryBounds(alert.geometry)),
            );
          }

          const entries = parseSyndicationFeed(xml, feed.url).slice(0, feed.maxEntries);
          const alerts = await Promise.all(entries.map((entry) => fetchCapAlertFromEntry(entry, feed)));
          return alerts.filter(
            (alert) => alert?.geometry && doBoundsIntersect(bounds, alert.bounds ?? getGeometryBounds(alert.geometry)),
          );
        }),
      );

      const alerts = [...new Map(alertLists.flat().map((alert) => [alert.id, alert])).values()];

      return {
        source: "Global CAP feeds",
        fetchedAt: new Date().toISOString(),
        count: alerts.length,
        bounds,
        feeds: feedPayloads.map(({ feed }) => ({ id: feed.id, label: feed.label, provider: feed.provider, url: feed.url })),
        feedErrors,
        alerts,
      };
    });

    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, error.status ?? 500, {
      error: error.status ? "CAP feed request failed" : "Unable to fetch CAP alerts",
      detail: error.message,
    });
  }
}

async function serveStatic(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const rawPath = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const resolved = path.normalize(path.join(publicDir, rawPath));
  const relativePath = path.relative(publicDir, resolved);

  if (
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath) ||
    !existsSync(resolved)
  ) {
    sendText(res, 404, "Not found");
    return;
  }

  const ext = path.extname(resolved);
  res.writeHead(200, {
    "Content-Type": mimeTypes.get(ext) ?? "application/octet-stream",
  });
  createReadStream(resolved).pipe(res);
}

await loadDotEnv();

const server = createServer(async (req, res) => {
  if (!req.url) {
    sendText(res, 400, "Missing URL");
    return;
  }

  if (req.method !== "GET") {
    sendText(res, 405, "Method not allowed");
    return;
  }

  if (req.url.startsWith("/api/config")) {
    sendJson(res, 200, {
      port,
      host,
      flightSource: "OpenSky Network",
      satelliteSource: "CelesTrak",
      maritimeSource: "Digitraffic / Fintraffic",
      trafficSource: [
        "Digitraffic / Fintraffic Road",
        ...AUSTRALIA_TRAFFIC_FEEDS.map((feedConfig) => feedConfig.source),
        ...MAINROADS_WA_FEEDS.map((feedConfig) => feedConfig.source),
        ...NZTA_TRAFFIC_FEEDS.map((feedConfig) => feedConfig.source),
        process.env.API_511_ORG_KEY ? "511 SF Bay" : null,
      ].filter(Boolean),
      earthquakeSource: "USGS Earthquake Hazards Program",
      waterSource: "USGS Water Services",
      marineObservationSource: ["NOAA NDBC", "NOAA CO-OPS"],
      eventSource: "NASA EONET + NSW RFS + ACT ESA + NASA FIRMS",
      firmsSource: "NASA FIRMS",
      gdeltSource: "GDELT GKG GeoJSON curated security signal profiles",
      airQualitySource: "AirNow",
      nwsSource: "NOAA / National Weather Service",
      radarSource: "NOAA radar base reflectivity",
      emodnetSource: "EMODnet Human Activities route density",
      surfaceObservationSource: "NOAA surface observations",
      hurricaneSource: "NOAA / National Hurricane Center",
      aviationWeatherSource: "NOAA / Aviation Weather Center Data API",
      notamSource: "FAA Graphic TFRs",
      capSource: GLOBAL_CAP_FEEDS.map((feed) => feed.label),
      hasOpenSkyClient: Boolean(process.env.OPENSKY_CLIENT_ID && process.env.OPENSKY_CLIENT_SECRET),
      has511ApiKey: Boolean(process.env.API_511_ORG_KEY),
      hasAirNowApiKey: Boolean(process.env.AIRNOW_API_KEY),
      hasFirmsMapKey: Boolean(process.env.FIRMS_MAP_KEY),
    });
    return;
  }

  if (req.url.startsWith("/api/flights")) {
    await handleFlights(req, res);
    return;
  }

  if (req.url.startsWith("/api/geocode")) {
    await handleGeocode(req, res);
    return;
  }

  if (req.url.startsWith("/api/satellites")) {
    await handleSatelliteCatalog(req, res);
    return;
  }

  if (req.url.startsWith("/api/maritime")) {
    await handleMaritime(req, res);
    return;
  }

  if (req.url.startsWith("/api/traffic")) {
    await handleTraffic(req, res);
    return;
  }

  if (req.url.startsWith("/api/earthquakes")) {
    await handleEarthquakes(req, res);
    return;
  }

  if (req.url.startsWith("/api/water-services")) {
    await handleWaterServices(req, res);
    return;
  }

  if (req.url.startsWith("/api/marine-observations")) {
    await handleMarineObservations(req, res);
    return;
  }

  if (req.url.startsWith("/api/events")) {
    await handleEvents(req, res);
    return;
  }

  if (req.url.startsWith("/api/firms")) {
    await handleFirms(req, res);
    return;
  }

  if (req.url.startsWith("/api/gdelt")) {
    await handleGdelt(req, res);
    return;
  }

  if (req.url.startsWith("/api/nws-alerts")) {
    await handleNwsAlerts(req, res);
    return;
  }

  if (req.url.startsWith("/api/surface-observations")) {
    await handleSurfaceObservations(req, res);
    return;
  }

  if (req.url.startsWith("/api/air-quality")) {
    await handleAirQuality(req, res);
    return;
  }

  if (req.url.startsWith("/api/aviation-weather")) {
    await handleAviationWeather(req, res);
    return;
  }

  if (req.url.startsWith("/api/notams")) {
    await handleNotams(req, res);
    return;
  }

  if (req.url.startsWith("/api/hurricanes")) {
    await handleHurricanes(req, res);
    return;
  }

  if (req.url.startsWith("/api/cap-alerts")) {
    await handleCapAlerts(req, res);
    return;
  }

  await serveStatic(req, res);
});

server.on("error", (error) => {
  console.error(`Unable to start Mapr on http://${host}:${port}: ${error.message}`);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Mapr running on http://${host}:${port}`);
});
