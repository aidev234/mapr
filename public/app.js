const aircraftSvg = encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <radialGradient id="radarHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff7df" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#fff7df" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="radarPing" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#fff6d7"/>
        <stop offset="55%" stop-color="#ffd08a"/>
        <stop offset="100%" stop-color="#f28d45"/>
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="url(#radarHalo)"/>
    <circle cx="32" cy="32" r="18" fill="none" stroke="rgba(255,208,138,0.28)" stroke-width="2"/>
    <circle cx="32" cy="32" r="10" fill="none" stroke="rgba(255,208,138,0.2)" stroke-width="1.6"/>
    <path fill="rgba(255,208,138,0.16)" d="M32 8A24 24 0 0 1 56 32H32Z"/>
    <path fill="url(#radarPing)" d="M32 6 41 28H35v21h-6V28h-6z"/>
    <path fill="#fff9ef" opacity="0.92" d="M32 13 37 28h-3v16h-4V28h-3z"/>
    <circle cx="32" cy="32" r="3.2" fill="#fffdf8" stroke="#f28d45" stroke-width="1.2"/>
  </svg>
`);
const satelliteSvg = encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <radialGradient id="satHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#dffff5" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#dffff5" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="satGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#bdf6ea"/>
        <stop offset="100%" stop-color="#54d0b3"/>
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="url(#satHalo)"/>
    <rect x="8" y="16" width="14" height="10" rx="2" fill="url(#satGrad)"/>
    <rect x="42" y="16" width="14" height="10" rx="2" fill="url(#satGrad)"/>
    <rect x="8" y="38" width="14" height="10" rx="2" fill="url(#satGrad)"/>
    <rect x="42" y="38" width="14" height="10" rx="2" fill="url(#satGrad)"/>
    <path fill="#eef4ff" d="M22 22h8l4 6h-4v8h4l-4 6h-8l-4-6h4v-8h-4z"/>
    <circle cx="32" cy="32" r="8" fill="#122331" stroke="#eef4ff" stroke-width="3"/>
  </svg>
`);
const shipSvg = encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <radialGradient id="shipHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#dcfff6" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#dcfff6" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="shipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8af0d8"/>
        <stop offset="100%" stop-color="#3db59a"/>
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="url(#shipHalo)"/>
    <path fill="url(#shipGrad)" d="M14 39h36l8 7-8 10H14L6 46z"/>
    <path fill="#eef4ff" d="M23 18h18l5 16H18z"/>
    <path fill="#0d1d29" d="M29 11h5v10h-5z"/>
    <path fill="#7ccfe9" d="M23 23h18v7H23z"/>
  </svg>
`);

const aircraftIcon = `data:image/svg+xml;charset=utf-8,${aircraftSvg}`;
const satelliteIcon = `data:image/svg+xml;charset=utf-8,${satelliteSvg}`;
const shipIcon = `data:image/svg+xml;charset=utf-8,${shipSvg}`;
const incidentIconCache = new Map();
const GEMA_ICON_BASE = "https://www.arcgis.com/sharing/rest/content/items";
const GEMA_INCIDENT_ICON = {
  airQuality: `${GEMA_ICON_BASE}/282b97d5fe1148929e354e65eb7153c3/data`,
  cap: `${GEMA_ICON_BASE}/e8971e7f79e643e692920d8e71c1e06a/data`,
  earthquake: `${GEMA_ICON_BASE}/9c3ce5a3819d4c50869dfebeb607c022/data`,
  event: `${GEMA_ICON_BASE}/e8971e7f79e643e692920d8e71c1e06a/data`,
  gdelt: `${GEMA_ICON_BASE}/e8971e7f79e643e692920d8e71c1e06a/data`,
  hurricane: `${GEMA_ICON_BASE}/29dfc4b2e2fc4fa588741ce371e68b9e/data`,
  nwsAlert: `${GEMA_ICON_BASE}/e8971e7f79e643e692920d8e71c1e06a/data`,
  storm: `${GEMA_ICON_BASE}/29dfc4b2e2fc4fa588741ce371e68b9e/data`,
  traffic: `${GEMA_ICON_BASE}/53f56e8cd5de4731acb90ce49802228d/data`,
  volcano: `${GEMA_ICON_BASE}/5b24a42a6d5443289df5260cebb6004d/data`,
  wildfire: `${GEMA_ICON_BASE}/d93d965055e14fdf8fe55ccd8ffe9d7d/data`,
};
const NOAA_RADAR_MAPSERVER_URL =
  "https://mapservices.weather.noaa.gov/eventdriven/rest/services/radar/radar_base_reflectivity/MapServer";
const NOAA_RADAR_WMS_URL = `${NOAA_RADAR_MAPSERVER_URL}/WMSServer`;
const NOAA_SURFACE_OBSERVATION_SOURCE_URL =
  "https://mapservices.weather.noaa.gov/vector/rest/services/obs/surface_obs/MapServer";
const EMODNET_ROUTE_DENSITY_WMS_URL = "https://ows.emodnet-humanactivities.eu/wms?";
const EMODNET_ROUTE_DENSITY_LAYER = "routedensity_allavg";
const NASA_GIBS_WMS_URL = "https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi";
const MAP_STYLE_STORAGE_KEY = "mapr.mapStyle";
const MAP_STYLES = {
  dark: {
    label: "Dark",
    credit: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    leaflet() {
      return L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd",
        maxZoom: 20,
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      });
    },
    cesium() {
      return new Cesium.UrlTemplateImageryProvider({
        url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        subdomains: ["a", "b", "c", "d"],
        credit:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      });
    },
  },
  light: {
    label: "Light",
    credit: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    leaflet() {
      return L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd",
        maxZoom: 20,
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      });
    },
    cesium() {
      return new Cesium.UrlTemplateImageryProvider({
        url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        subdomains: ["a", "b", "c", "d"],
        credit:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      });
    },
  },
  satellite: {
    label: "Satellite",
    credit: "Tiles &copy; Esri",
    leaflet() {
      return L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 20,
          attribution: "Tiles &copy; Esri",
        },
      );
    },
    cesium() {
      return new Cesium.UrlTemplateImageryProvider({
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        credit: "Tiles &copy; Esri",
      });
    },
  },
  "black-marble": {
    label: "NASA Black Marble",
    credit: "Imagery courtesy NASA GIBS / Earthdata",
    leaflet() {
      return L.tileLayer.wms(NASA_GIBS_WMS_URL, {
        layers: "VIIRS_Black_Marble",
        format: "image/jpeg",
        transparent: false,
        version: "1.1.1",
        attribution: "Imagery courtesy NASA GIBS / Earthdata",
      });
    },
    cesium() {
      return new Cesium.WebMapServiceImageryProvider({
        url: NASA_GIBS_WMS_URL,
        layers: "VIIRS_Black_Marble",
        parameters: {
          format: "image/jpeg",
          transparent: false,
          version: "1.1.1",
        },
        credit: "Imagery courtesy NASA GIBS / Earthdata",
      });
    },
  },
};

const dom = {
  controlPanel: document.querySelector("#control-panel"),
  panelBackdrop: document.querySelector("#panel-backdrop"),
  panelOpen: document.querySelector("#panel-open"),
  panelClose: document.querySelector("#panel-close"),
  flightsToggle: document.querySelector("#flights-toggle"),
  metarToggle: document.querySelector("#metar-toggle"),
  tafToggle: document.querySelector("#taf-toggle"),
  sigmetToggle: document.querySelector("#sigmet-toggle"),
  gairmetToggle: document.querySelector("#gairmet-toggle"),
  pirepToggle: document.querySelector("#pirep-toggle"),
  notamToggle: document.querySelector("#notam-toggle"),
  satellitesToggle: document.querySelector("#satellites-toggle"),
  maritimeToggle: document.querySelector("#maritime-toggle"),
  trafficToggle: document.querySelector("#traffic-toggle"),
  earthquakesToggle: document.querySelector("#earthquakes-toggle"),
  eventsToggle: document.querySelector("#events-toggle"),
  airQualityToggle: document.querySelector("#air-quality-toggle"),
  nwsAlertsToggle: document.querySelector("#nws-alerts-toggle"),
  waterServicesToggle: document.querySelector("#water-services-toggle"),
  marineObservationsToggle: document.querySelector("#marine-observations-toggle"),
  emodnetToggle: document.querySelector("#emodnet-toggle"),
  noaaRadarToggle: document.querySelector("#noaa-radar-toggle"),
  surfaceObservationsToggle: document.querySelector("#surface-observations-toggle"),
  hurricanesToggle: document.querySelector("#hurricanes-toggle"),
  globalCapToggle: document.querySelector("#global-cap-toggle"),
  gdeltToggle: document.querySelector("#gdelt-toggle"),
  militaryFilter: document.querySelector("#military-filter"),
  satelliteGroup: document.querySelector("#satellite-group"),
  satelliteLimit: document.querySelector("#satellite-limit"),
  satelliteLimitOutput: document.querySelector("#satellite-limit-output"),
  earthquakePeriod: document.querySelector("#earthquake-period"),
  earthquakeMinimum: document.querySelector("#earthquake-minimum"),
  eventDays: document.querySelector("#event-days"),
  eventFilterWildfires: document.querySelector("#event-filter-wildfires"),
  eventFilterStorms: document.querySelector("#event-filter-storms"),
  eventFilterVolcanoes: document.querySelector("#event-filter-volcanoes"),
  gdeltQuery: document.querySelector("#gdelt-query"),
  locationSearch: document.querySelector("#location-search"),
  locationSearchButton: document.querySelector("#location-search-button"),
  locationSearchClear: document.querySelector("#location-search-clear"),
  locationSearchStatus: document.querySelector("#location-search-status"),
  regionToggle: document.querySelector("#region-toggle"),
  searchScopeChip: document.querySelector("#search-scope-chip"),
  qualityProfile: document.querySelector("#quality-profile"),
  satCount: document.querySelector("#sat-count"),
  eventCount: document.querySelector("#event-count"),
  resetView: document.querySelector("#reset-view"),
  refreshNow: document.querySelector("#refresh-now"),
  statusList: document.querySelector("#status-list"),
  flightMetric: document.querySelector("#flight-metric"),
  satMetric: document.querySelector("#sat-metric"),
  shipMetric: document.querySelector("#ship-metric"),
  eventMetric: document.querySelector("#event-metric"),
  clock: document.querySelector("#clock"),
  bboxChip: document.querySelector("#bbox-chip"),
  mapStyle: document.querySelector("#map-style"),
  renderMode: document.querySelector("#render-mode"),
  renderNote: document.querySelector("#render-note"),
  scopeMode: document.querySelector("#scope-mode"),
  refreshChip: document.querySelector("#refresh-chip"),
  mapWarning: document.querySelector("#map-warning"),
  mapContainer: document.querySelector("#map"),
  fallbackMap: document.querySelector("#fallback-map"),
  incidentDialog: document.querySelector("#incident-dialog"),
  incidentDialogHandle: document.querySelector("#incident-dialog-handle"),
  incidentDialogClose: document.querySelector("#incident-dialog-close"),
  incidentDialogContent: document.querySelector("#incident-dialog-content"),
  incidentFeed: document.querySelector("#incident-feed"),
  incidentFeedToggle: document.querySelector("#incident-feed-toggle"),
  incidentClusterHelpToggle: document.querySelector("#incident-cluster-help-toggle"),
  incidentClusterHelp: document.querySelector("#incident-cluster-help"),
  incidentTabSignals: document.querySelector("#incident-tab-signals"),
  incidentTabClusters: document.querySelector("#incident-tab-clusters"),
  incidentFeedCount: document.querySelector("#incident-feed-count"),
  incidentFeedEmpty: document.querySelector("#incident-feed-empty"),
  incidentFeedList: document.querySelector("#incident-feed-list"),
};

const layerState = {
  config: null,
  mapMode: "unknown",
  qualityProfile: "performance",
  mapStyle: "dark",
  flights: new Map(),
  satellites: [],
  ships: new Map(),
  incidents: new Map(),
  signalIncidents: [],
  clusteredIncidents: [],
  surfaceObservations: new Map(),
  selection: null,
  focusBounds: null,
  focusLabel: "",
  maritimeTimer: null,
  flightTimer: null,
  satelliteTimer: null,
  eventTimer: null,
  refreshDebounce: null,
  flightRefreshInFlight: false,
  satelliteRefreshInFlight: false,
  eventRefreshInFlight: false,
  locationSearchInFlight: false,
  searchStatusMessage: "",
  regionPreset: "viewport",
  lastFlightRefreshAt: null,
  activeWarnings: new Map(),
  incidentFeedCollapsed: false,
  incidentFeedMode: "signals",
  incidentClusterHelpOpen: false,
  activeIncidentId: null,
  incidentDialogOpen: false,
  incidentDialogPosition: null,
  incidentDialogDrag: null,
  requestControllers: new Map(),
};

const statuses = new Map();
let mapAdapter;
const radiansToDegrees = (radians) => (radians * 180) / Math.PI;
const FLIGHT_HISTORY_LIMIT = 120;
const FLIGHT_VISIBLE_TRAIL_LIMIT = 20;
const FLIGHT_PROJECTION_STEPS = 18;
const FLIGHT_PROJECTION_STEP_SECONDS = 60;
const SATELLITE_SELECTION_MIN_STEPS = 72;
const SATELLITE_SELECTION_MINUTES = 110;
const EONET_CATEGORY_MAP = {
  wildfires: "wildfires",
  storms: "severeStorms",
  volcanoes: "volcanoes",
};
const REGION_PRESETS = {
  viewport: null,
  na: {
    label: "North America",
    bounds: { lamin: 7, lamax: 72, lomin: -168, lomax: -52 },
  },
  latam: {
    label: "Latin America",
    bounds: { lamin: -57, lamax: 33, lomin: -123, lomax: -31 },
  },
  emea: {
    label: "EMEA",
    bounds: { lamin: -36, lamax: 71, lomin: -25, lomax: 68 },
  },
  apac: {
    label: "APAC",
    bounds: { lamin: -12, lamax: 62, lomin: 68, lomax: 152 },
  },
  oceania: {
    label: "Oceania",
    bounds: { lamin: -50, lamax: 5, lomin: 110, lomax: 180 },
  },
};
const INCIDENT_STYLE = {
  metar: { color: "#67e8f9", fill: "#67e8f9", label: "METAR" },
  taf: { color: "#93c5fd", fill: "#93c5fd", label: "TAF" },
  sigmet: { color: "#fb7185", fill: "#fb7185", label: "SIGMET" },
  gairmet: { color: "#f59e0b", fill: "#f59e0b", label: "G-AIRMET" },
  pirep: { color: "#86efac", fill: "#86efac", label: "PIREP" },
  notam: { color: "#f97316", fill: "#f97316", label: "NOTAM" },
  traffic: { color: "#f7d06b", fill: "#f7d06b", label: "Traffic" },
  earthquake: { color: "#ff9f67", fill: "#ff9f67", label: "Earthquake" },
  wildfire: { color: "#ff7f50", fill: "#ff7f50", label: "Wildfire" },
  storm: { color: "#70b9ff", fill: "#70b9ff", label: "Storm" },
  volcano: { color: "#ff5a7a", fill: "#ff5a7a", label: "Volcano" },
  airQuality: { color: "#b7f171", fill: "#b7f171", label: "Air Quality" },
  nwsAlert: { color: "#ff5470", fill: "#ff5470", label: "NWS Alert" },
  waterGauge: { color: "#54c6eb", fill: "#54c6eb", label: "USGS Gauge" },
  marineStation: { color: "#4fd1c5", fill: "#4fd1c5", label: "Marine Station" },
  hurricane: { color: "#5eead4", fill: "#5eead4", label: "Hurricane Track" },
  cap: { color: "#ffd166", fill: "#ffd166", label: "CAP Alert" },
  event: { color: "#c7fff0", fill: "#c7fff0", label: "Event" },
  gdelt: { color: "#f4d35e", fill: "#f4d35e", label: "GDELT" },
  violentCrime: { color: "#ff7b72", fill: "#ff7b72", label: "Violent Crime" },
  terror: { color: "#ff4d6d", fill: "#ff4d6d", label: "Terror" },
  conflict: { color: "#f97316", fill: "#f97316", label: "Conflict" },
  criticalIncident: { color: "#ffd166", fill: "#ffd166", label: "Critical Incident" },
};
const surfaceObservationIcon = (() => {
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs>
        <radialGradient id="weatherHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#dffcff" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#dffcff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="weatherCore" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#aff9ff"/>
          <stop offset="100%" stop-color="#56c9d4"/>
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#weatherHalo)"/>
      <circle cx="32" cy="32" r="17" fill="url(#weatherCore)" stroke="rgba(8,17,27,0.92)" stroke-width="3"/>
      <path d="M26 20h6v18a6 6 0 1 1-6 0z" fill="#0f2231"/>
      <circle cx="29" cy="44" r="4.5" fill="#fff7e8"/>
      <path d="M38 23c5 3 7 9 4 14" fill="none" stroke="#0f2231" stroke-width="3" stroke-linecap="round"/>
      <path d="M41 20c7 4 10 13 6 20" fill="none" stroke="#0f2231" stroke-width="3" stroke-linecap="round" opacity="0.82"/>
    </svg>
  `);
  return `data:image/svg+xml;charset=utf-8,${svg}`;
})();

function setStatus(id, title, detail, tone = "ok") {
  statuses.set(id, { title, detail, tone });
  renderStatuses();
}

function removeStatus(id) {
  statuses.delete(id);
  renderStatuses();
}

function renderStatuses() {
  if (!dom.statusList) {
    return;
  }
  dom.statusList.innerHTML = "";
  if (!statuses.size) {
    dom.statusList.innerHTML =
      '<div class="status-empty"><strong>Quiet for now</strong><small>Move the camera, change a layer, or refresh to pull new activity into view.</small></div>';
    return;
  }

  for (const status of statuses.values()) {
    const item = document.createElement("div");
    item.className = `status-item status-${status.tone}`;
    item.innerHTML = `<strong>${status.title}</strong><small>${status.detail}</small>`;
    dom.statusList.append(item);
  }
}

function createAbortError() {
  return new DOMException("Request superseded by a newer refresh.", "AbortError");
}

function isAbortError(error) {
  return error?.name === "AbortError";
}

function beginRequest(key) {
  const activeRequest = layerState.requestControllers.get(key);
  activeRequest?.controller.abort();

  const controller = new AbortController();
  const requestContext = {
    key,
    controller,
    signal: controller.signal,
    isCurrent() {
      return layerState.requestControllers.get(key) === requestContext && !controller.signal.aborted;
    },
    throwIfStale() {
      if (!requestContext.isCurrent()) {
        throw createAbortError();
      }
    },
    finish() {
      if (layerState.requestControllers.get(key) === requestContext) {
        layerState.requestControllers.delete(key);
      }
    },
  };

  layerState.requestControllers.set(key, requestContext);
  return requestContext;
}

function setWarning(message) {
  if (!message) {
    dom.mapWarning.classList.add("hidden");
    dom.mapWarning.textContent = "";
    return;
  }

  dom.mapWarning.classList.remove("hidden");
  dom.mapWarning.textContent = message;
}

function updateClock() {
  dom.clock.textContent = new Date().toISOString().slice(11, 19) + " UTC";
}

function setRefreshState(label) {
  dom.refreshChip.textContent = label;
}

function isMobileViewport() {
  return window.matchMedia("(max-width: 940px)").matches;
}

function setPanelOpen(open) {
  const shouldOpen = Boolean(open && isMobileViewport());
  document.body.classList.toggle("panel-open", shouldOpen);
  dom.panelBackdrop.hidden = !shouldOpen;
  dom.panelBackdrop.classList.toggle("is-visible", shouldOpen);
  dom.panelOpen.setAttribute("aria-expanded", String(shouldOpen));
}

function updateSatelliteLimitUi() {
  const value = dom.satelliteLimit.value;
  dom.satelliteLimitOutput.textContent = value;
  if (!layerState.satelliteRefreshInFlight) {
    dom.satCount.textContent = value;
  }
}

function setSectionCollapsed(section, collapsed) {
  const body = section.querySelector(":scope > .control-group__body");
  const toggle = section.querySelector(".section-toggle");
  if (!body || !toggle) {
    return;
  }

  section.classList.toggle("is-collapsed", collapsed);
  body.hidden = collapsed;
  toggle.setAttribute("aria-expanded", String(!collapsed));
  const label = toggle.querySelector(".section-toggle__label");
  if (label) {
    label.textContent = collapsed ? "Show" : "Hide";
  }
}

function shouldCollapseSection(section, { mobile = false } = {}) {
  const title = section.querySelector("h2")?.textContent?.trim() ?? "";
  const keepOpenOnMobile = new Set(["Layers", "Search & View"]);
  if (mobile) {
    return !keepOpenOnMobile.has(title);
  }
  return section.dataset.defaultCollapsed === "true";
}

function initCollapsibleSections() {
  document.querySelectorAll(".control-group").forEach((section) => {
    const head = section.querySelector(":scope > .section-head");
    if (!head || head.querySelector(".section-toggle")) {
      return;
    }

    const body = document.createElement("div");
    body.className = "control-group__body";

    const nodes = [];
    let current = head.nextSibling;
    while (current) {
      const next = current.nextSibling;
      nodes.push(current);
      current = next;
    }
    nodes.forEach((node) => body.append(node));
    section.append(body);
    section.classList.add("is-collapsible");

    const toggle = document.createElement("button");
    toggle.className = "section-toggle";
    toggle.type = "button";
    toggle.innerHTML = '<span class="section-toggle__label">Hide</span><span class="section-toggle__icon" aria-hidden="true"></span>';
    head.append(toggle);

    setSectionCollapsed(section, shouldCollapseSection(section, { mobile: isMobileViewport() }));
    toggle.addEventListener("click", () => {
      setSectionCollapsed(section, !section.classList.contains("is-collapsed"));
    });
  });
}

function syncResponsiveUi() {
  if (!isMobileViewport()) {
    setPanelOpen(false);
    document.querySelectorAll(".control-group.is-collapsible").forEach((section) => {
      setSectionCollapsed(section, shouldCollapseSection(section));
    });
    return;
  }

  document.querySelectorAll(".control-group.is-collapsible").forEach((section) => {
    setSectionCollapsed(section, shouldCollapseSection(section, { mobile: true }));
  });
}

function buildQuery(bounds) {
  const params = new URLSearchParams();
  Object.entries(bounds).forEach(([key, value]) => params.set(key, String(value)));
  return params.toString();
}

function clampBounds(bounds) {
  return {
    lamin: Math.max(-90, Math.min(90, Number(bounds.lamin))),
    lamax: Math.max(-90, Math.min(90, Number(bounds.lamax))),
    lomin: Math.max(-180, Math.min(180, Number(bounds.lomin))),
    lomax: Math.max(-180, Math.min(180, Number(bounds.lomax))),
  };
}

function isPointWithinBounds(point, bounds) {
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

function expandFocusBounds(rawBounds, latitude, longitude) {
  if (rawBounds) {
    const south = Number(rawBounds.lamin);
    const north = Number(rawBounds.lamax);
    const west = Number(rawBounds.lomin);
    const east = Number(rawBounds.lomax);
    if ([south, north, west, east].every((value) => Number.isFinite(value))) {
      const latSpan = Math.max(0.4, Math.min(8, Math.abs(north - south) * 1.35));
      const lonSpan = Math.max(0.4, Math.min(8, Math.abs(east - west) * 1.35));
      return clampBounds({
        lamin: latitude - latSpan / 2,
        lamax: latitude + latSpan / 2,
        lomin: longitude - lonSpan / 2,
        lomax: longitude + lonSpan / 2,
      });
    }
  }

  return clampBounds({
    lamin: latitude - 1.4,
    lamax: latitude + 1.4,
    lomin: longitude - 1.8,
    lomax: longitude + 1.8,
  });
}

function updateSearchScopeUi() {
  if (layerState.focusBounds) {
    const preset = REGION_PRESETS[layerState.regionPreset];
    dom.searchScopeChip.textContent = preset ? preset.label : "Search Area";
    dom.locationSearchStatus.textContent = `Scoped to ${layerState.focusLabel}. Clear scope to return to viewport-driven loading.`;
    dom.scopeMode.textContent = "Search area";
    return;
  }

  dom.searchScopeChip.textContent = "Viewport";
  dom.locationSearchStatus.textContent =
    layerState.searchStatusMessage ||
    "Search a place to scope the map, or search loaded aircraft, vessels, and incidents by keyword.";
  dom.scopeMode.textContent = mapAdapter?.mode === "cesium" ? "Globe viewport" : "Map viewport";
}

function getActiveBounds() {
  return layerState.focusBounds ?? mapAdapter.getViewBounds();
}

function renderRegionPreset() {
  dom.regionToggle?.querySelectorAll("[data-region]").forEach((button) => {
    const isActive = button.dataset.region === layerState.regionPreset;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setFocusArea(label, bounds, { preset = "custom" } = {}) {
  layerState.regionPreset = preset;
  layerState.focusLabel = label;
  layerState.focusBounds = clampBounds(bounds);
  layerState.searchStatusMessage = "";
  setStatus("search", "Location scope active", label, "ok");
  renderRegionPreset();
  updateSearchScopeUi();
}

function clearFocusArea() {
  layerState.regionPreset = "viewport";
  layerState.focusBounds = null;
  layerState.focusLabel = "";
  layerState.searchStatusMessage = "";
  removeStatus("search");
  renderRegionPreset();
  updateSearchScopeUi();
}

async function applyRegionPreset(regionId) {
  if (!Object.prototype.hasOwnProperty.call(REGION_PRESETS, regionId)) {
    return;
  }

  if (regionId === "viewport") {
    clearFocusArea();
    await refreshAll();
    return;
  }

  const preset = REGION_PRESETS[regionId];
  setFocusArea(preset.label, preset.bounds, { preset: regionId });
  mapAdapter.fitToBounds(preset.bounds);
  updateBoundsLabel(preset.bounds);
  await refreshAll();
}

function createDescriptionTable(rows) {
  return `
    <table class="cesium-infoBox-defaultTable"><tbody>
      ${rows
        .map(([label, value]) => `<tr><th>${label}</th><td>${value ?? "n/a"}</td></tr>`)
        .join("")}
    </tbody></table>
  `;
}

function createPopupHtml(rows) {
  return `
    <div class="popup-table">
      ${rows.map(([label, value]) => `<div><strong>${label}</strong><span>${value ?? "n/a"}</span></div>`).join("")}
    </div>
  `;
}

function getIncidentPopupRows(incident) {
  return (Array.isArray(incident.rows) ? incident.rows : []).filter(([label]) => {
    const normalized = compactText(label).toLowerCase();
    return normalized !== "title" && normalized !== "type" && normalized !== "severity";
  });
}

function createIncidentPopupHtml(incident) {
  const feed = incident.feed ?? buildIncidentMeta({ kind: incident.kind, title: incident.label });
  const title = feed.title || incident.label || "Untitled incident";
  const typeLabel = INCIDENT_STYLE[getIncidentKind(incident)]?.label ?? "Incident";
  const severityLevel = normalizeSeverityLevel(incident.normalizedSeverity);
  const severityLabel = `${getSeverityLabel(incident.normalizedSeverity)} ${severityLevel}/5`;
  const tags = uniqueText([
    ...(Array.isArray(feed.tags) ? feed.tags : []),
    incident.bounds ? formatBoundsSummary(incident.bounds) : null,
  ]).slice(0, 8);
  const rows = getIncidentPopupRows(incident);
  const sources = Array.isArray(feed.sources) ? feed.sources.slice(0, 4) : [];
  const timestamp = feed.timestamp ? formatEventTimestamp(feed.timestamp) : "";

  return `
    <article class="incident-popup incident-popup--severity-${severityLevel}">
      <header class="incident-popup__header">
        <div class="incident-popup__title-wrap">
          <img class="incident-popup__icon" src="${escapeHtml(incident.markerImage)}" alt="" width="28" height="28" />
          <div class="incident-popup__title-block">
            ${feed.kicker ? `<p class="incident-popup__kicker">${escapeHtml(feed.kicker)}</p>` : ""}
            <h3 class="incident-popup__title">${escapeHtml(title)}</h3>
          </div>
        </div>
        <div class="incident-popup__pills">
          <span class="incident-popup__pill incident-popup__pill--type">${escapeHtml(typeLabel)}</span>
          <span class="incident-popup__pill incident-popup__pill--severity">${escapeHtml(severityLabel)}</span>
        </div>
      </header>
      ${feed.content ? `<p class="incident-popup__body">${escapeHtml(feed.content)}</p>` : ""}
      ${feed.summary && feed.summary !== feed.content ? `<p class="incident-popup__summary">${escapeHtml(feed.summary)}</p>` : ""}
      ${tags.length ? `<div class="incident-popup__tags">${tags.map((tag) => `<span class="incident-popup__tag">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
      ${rows.length ? `<div class="incident-popup__meta">${rows.map(([label, value]) => `<div class="incident-popup__meta-item"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(value ?? "n/a")}</span></div>`).join("")}</div>` : ""}
      ${sources.length || timestamp ? `
        <footer class="incident-popup__footer">
          ${timestamp ? `<span class="incident-popup__time">${escapeHtml(timestamp)}</span>` : "<span></span>"}
          ${sources.length ? `<div class="incident-popup__sources">${sources.map((source) => {
            if (!source.url) {
              return `<span class="incident-popup__source">${escapeHtml(source.label)}</span>`;
            }
            let host = source.label;
            try {
              host = new URL(source.url).hostname.replace(/^www\./, "");
            } catch {
              host = source.label;
            }
            return `<a class="incident-popup__source" href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(host)}</a>`;
          }).join("")}</div>` : ""}
        </footer>
      ` : ""}
    </article>
  `;
}

function createIncidentDialogHtml(incident) {
  return createIncidentPopupHtml(incident);
}

function clampIncidentDialogPosition(left, top) {
  const dialog = dom.incidentDialog;
  const viewport = dialog?.parentElement;
  if (!dialog || !viewport) {
    return { left: Math.max(16, left), top: Math.max(16, top) };
  }

  const margin = isMobileViewport() ? 12 : 16;
  const dialogWidth = dialog.offsetWidth || 560;
  const dialogHeight = dialog.offsetHeight || 440;
  const maxLeft = Math.max(margin, viewport.clientWidth - dialogWidth - margin);
  const maxTop = Math.max(margin, viewport.clientHeight - dialogHeight - margin);
  return {
    left: Math.min(Math.max(margin, left), maxLeft),
    top: Math.min(Math.max(margin, top), maxTop),
  };
}

function applyIncidentDialogPosition() {
  if (!dom.incidentDialog || !layerState.incidentDialogOpen) {
    return;
  }

  const viewport = dom.incidentDialog.parentElement;
  if (!viewport) {
    return;
  }

  const defaultLeft = isMobileViewport() ? 12 : Math.max(16, viewport.clientWidth - Math.min(560, viewport.clientWidth - 32) - 24);
  const defaultTop = isMobileViewport() ? 84 : 24;
  const next = clampIncidentDialogPosition(
    layerState.incidentDialogPosition?.left ?? defaultLeft,
    layerState.incidentDialogPosition?.top ?? defaultTop,
  );
  layerState.incidentDialogPosition = next;
  dom.incidentDialog.style.left = `${next.left}px`;
  dom.incidentDialog.style.top = `${next.top}px`;
}

function hideIncidentDialog() {
  layerState.incidentDialogOpen = false;
  layerState.incidentDialogDrag = null;
  dom.incidentDialog?.classList.add("hidden");
  if (dom.incidentDialogContent) {
    dom.incidentDialogContent.innerHTML = "";
  }
}

function showIncidentDialog(incident) {
  if (!incident || !dom.incidentDialog || !dom.incidentDialogContent) {
    return;
  }

  dom.incidentDialogContent.innerHTML = createIncidentDialogHtml(incident);
  dom.incidentDialog.classList.remove("hidden");
  layerState.incidentDialogOpen = true;
  applyIncidentDialogPosition();
}

function getEnabledEventCategories() {
  const categories = [];
  if (dom.eventFilterWildfires.checked) {
    categories.push(EONET_CATEGORY_MAP.wildfires);
  }
  if (dom.eventFilterStorms.checked) {
    categories.push(EONET_CATEGORY_MAP.storms);
  }
  if (dom.eventFilterVolcanoes.checked) {
    categories.push(EONET_CATEGORY_MAP.volcanoes);
  }
  return categories;
}

function bindIncidentPopupLayer(layer, incident, { focusBounds = false } = {}) {
  layer.on("click", () => {
    layerState.activeIncidentId = incident.id;
    renderIncidentFeed();
    if (focusBounds && incident.bounds) {
      mapAdapter.fitToBounds?.(incident.bounds);
    }
    showIncidentDialog(incident);
  });
}

function getIncidentKind(item) {
  if (item.kind) {
    return item.kind;
  }

  const categories = Array.isArray(item.categories) ? item.categories : [];
  if (categories.includes(EONET_CATEGORY_MAP.wildfires)) {
    return "wildfire";
  }
  if (categories.includes(EONET_CATEGORY_MAP.storms)) {
    return "storm";
  }
  if (categories.includes(EONET_CATEGORY_MAP.volcanoes)) {
    return "volcano";
  }
  if (item.alertType === "nws") {
    return "nwsAlert";
  }
  if (item.gaugeType === "usgs") {
    return "waterGauge";
  }
  if (item.alertType === "cap") {
    return "cap";
  }
  if (item.sensorType === "airQuality") {
    return "airQuality";
  }
  if (item.trackType === "hurricane") {
    return "hurricane";
  }
  return "event";
}

function getIncidentStyle(item) {
  return INCIDENT_STYLE[getIncidentKind(item)] ?? INCIDENT_STYLE.event;
}

function getIncidentRadius(item) {
  if (getIncidentKind(item) === "earthquake") {
    const magnitude = Number(item.magnitude ?? 0);
    return Math.max(5, Math.min(16, 4 + magnitude * 1.9));
  }
  return 7;
}

function geometryToLeafletLatLngs(geometry) {
  if (!geometry?.type || geometry.coordinates == null) {
    return [];
  }

  if (geometry.type === "Point") {
    const [longitude, latitude] = geometry.coordinates;
    return [[latitude, longitude]];
  }

  if (geometry.type === "LineString") {
    return geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude]);
  }

  if (geometry.type === "Polygon") {
    return geometry.coordinates.map((ring) => ring.map(([longitude, latitude]) => [latitude, longitude]));
  }

  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.map((polygon) => polygon.map((ring) => ring.map(([longitude, latitude]) => [latitude, longitude])));
  }

  return [];
}

function flattenGeometryPoints(geometry) {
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
  if (geometry.type === "MultiPolygon" || geometry.type === "MultiLineString") {
    return geometry.coordinates.flat(2);
  }
  return [];
}

function geometryLabelPosition(geometry, fallback) {
  const points = flattenGeometryPoints(geometry)
    .map(([longitude, latitude]) => ({
      longitude: Number(longitude),
      latitude: Number(latitude),
    }))
    .filter((point) => Number.isFinite(point.longitude) && Number.isFinite(point.latitude));

  if (!points.length) {
    return fallback;
  }

  const sums = points.reduce(
    (acc, point) => ({
      longitude: acc.longitude + point.longitude,
      latitude: acc.latitude + point.latitude,
    }),
    { longitude: 0, latitude: 0 },
  );

  return {
    longitude: sums.longitude / points.length,
    latitude: sums.latitude / points.length,
  };
}

function geometryBounds(geometry, fallback) {
  const points = flattenGeometryPoints(geometry)
    .map(([longitude, latitude]) => ({
      longitude: Number(longitude),
      latitude: Number(latitude),
    }))
    .filter((point) => Number.isFinite(point.longitude) && Number.isFinite(point.latitude));

  if (!points.length) {
    if (!fallback) {
      return null;
    }
    return {
      lamin: fallback.latitude,
      lamax: fallback.latitude,
      lomin: fallback.longitude,
      lomax: fallback.longitude,
    };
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

function createPointGeometry(longitude, latitude) {
  return {
    type: "Point",
    coordinates: [Number(longitude), Number(latitude)],
  };
}

function formatCoordinate(value, positiveLabel, negativeLabel) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return "n/a";
  }
  return `${Math.abs(numeric).toFixed(2)}°${numeric >= 0 ? positiveLabel : negativeLabel}`;
}

function formatBoundsSummary(bounds) {
  if (!bounds) {
    return "n/a";
  }
  return `${bounds.lamin.toFixed(2)} to ${bounds.lamax.toFixed(2)} lat, ${bounds.lomin.toFixed(2)} to ${bounds.lomax.toFixed(2)} lon`;
}

function buildIncidentGlyph(kind) {
  switch (kind) {
    case "metar":
      return '<path d="M17 37h30v8H17z" fill="#082032"/><path d="M22 24h20v13H22z" fill="#f4feff"/><path d="M24 17h16v7H24z" fill="#0a6174"/>';
    case "taf":
      return '<path d="M19 16h18l8 8v24H19z" fill="#eff6ff"/><path d="M37 16v9h8" fill="none" stroke="#2563eb" stroke-width="3"/><path d="M25 31h14M25 37h10" stroke="#1e3a8a" stroke-width="3" stroke-linecap="round"/>';
    case "sigmet":
      return '<path d="M32 15 48 44H16z" fill="#fff1f2"/><path d="M31 25h2v10h-2zm0 13h2v3h-2z" fill="#be123c"/><path d="M23 44c2-4 5-6 9-6s7 2 9 6" fill="none" stroke="#be123c" stroke-width="3" stroke-linecap="round"/>';
    case "gairmet":
      return '<path d="M16 36c5-9 11-14 16-14s11 5 16 14c-6 5-11 8-16 8s-10-3-16-8z" fill="#fff7ed"/><path d="M32 20v17" stroke="#b45309" stroke-width="4" stroke-linecap="round"/><path d="M25 30h14" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>';
    case "pirep":
      return '<path d="M14 38h36l-6 10H20z" fill="#f0fdf4"/><path d="M20 32h24l6 6H14z" fill="#14532d"/><path d="M31 18h2v14h-2z" fill="#bbf7d0"/><circle cx="32" cy="18" r="4" fill="#dcfce7"/>';
    case "notam":
      return '<path d="M18 16h18l10 10v20H18z" fill="#fff7ed"/><path d="M36 16v10h10" fill="none" stroke="#c2410c" stroke-width="3"/><path d="M26 31h12M26 37h9" stroke="#9a3412" stroke-width="3" stroke-linecap="round"/><path d="M42 42 50 50" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/>';
    case "traffic":
      return '<path d="M24 14h16l3 7h-6v29h-10V21h-6z" fill="#0b1420"/><path d="M31 18h2v6h-2zm0 10h2v6h-2zm0 10h2v6h-2z" fill="#eef4ff"/>';
    case "earthquake":
      return '<path d="M18 34h10l-2 13 20-20H36l2-10-20 17z" fill="#fff5ec"/>';
    case "wildfire":
      return '<path d="M32 14c4 7 11 10 11 20 0 8-5 15-11 15s-11-7-11-15c0-6 4-10 7-13 1 3 2 5 5 7 1-5-1-9-1-14z" fill="#fff4e8"/>';
    case "storm":
      return '<path d="M20 29c0-6 5-11 12-11 5 0 9 2 11 7 4 1 7 4 7 8 0 5-4 9-9 9H24c-6 0-10-5-10-10 0-5 3-9 6-11z" fill="#eaf6ff"/><path d="M35 30l-5 8h4l-3 10 9-12h-4l3-6z" fill="#3e86ff"/>';
    case "volcano":
      return '<path d="M18 46 31 18l3 8 4-5 8 25z" fill="#fff1ed"/><path d="M28 22c2 3 3 5 4 8 2-2 3-4 4-7 3 3 4 6 4 9H24c0-4 1-7 4-10z" fill="#ff865d"/>';
    case "airQuality":
      return '<circle cx="32" cy="32" r="11" fill="#0f1a12"/><path d="M32 18c5 0 9 4 9 9 0 7-9 19-9 19s-9-12-9-19c0-5 4-9 9-9z" fill="#efffd3"/><circle cx="32" cy="27" r="4" fill="#8bc34a"/>';
    case "nwsAlert":
      return '<path d="M32 16 48 46H16z" fill="#fff3f5"/><rect x="30.5" y="25" width="3" height="11" rx="1.5" fill="#ff5470"/><circle cx="32" cy="40.5" r="2" fill="#ff5470"/>';
    case "cap":
      return '<path d="M32 14 47 21v11c0 10-6 17-15 20-9-3-15-10-15-20V21z" fill="#fff8df"/><path d="M30.5 24h3v13h-3zm0 16h3v3h-3z" fill="#b26b00"/>';
    case "hurricane":
      return '<path d="M38 18c-7 0-12 5-12 11 0 5 4 9 9 9 4 0 6-2 6-5 0-2-2-4-4-4-2 0-3 1-4 2 1-4 5-7 9-7 5 0 8 4 8 9 0 7-6 13-15 13-10 0-18-8-18-18 0-10 8-18 18-18 2 0 3 0 5 1-1 3-1 5-2 7z" fill="#ecfffb"/>';
    case "gdelt":
      return '<path d="M22 15h16l6 6v28H22z" fill="#fff8e6"/><path d="M38 15v8h8" fill="none" stroke="#f4d35e" stroke-width="3"/><path d="M27 29h12M27 35h12M27 41h8" stroke="#7e6816" stroke-width="3" stroke-linecap="round"/>';
    case "violentCrime":
      return '<path d="M32 15 46 23v11c0 9-6 16-14 19-8-3-14-10-14-19V23z" fill="#fff1f2"/><path d="M31 24h2v18h-2zM24 33h16v2H24z" fill="#9f1239"/>';
    case "terror":
      return '<path d="M32 15 48 44H16z" fill="#fff1f2"/><path d="M31 25h2v10h-2zm0 13h2v3h-2z" fill="#be123c"/><path d="M25 44c2-5 5-7 7-7 3 0 5 2 7 7" fill="none" stroke="#be123c" stroke-width="3" stroke-linecap="round"/>';
    case "conflict":
      return '<path d="M20 44 44 20" stroke="#9a3412" stroke-width="5" stroke-linecap="round"/><path d="M38 20h8v8" stroke="#9a3412" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M18 32h10v10H18z" fill="#fff7ed"/>';
    case "criticalIncident":
      return '<path d="M32 16 48 46H16z" fill="#fff8df"/><rect x="30.5" y="26" width="3" height="10" rx="1.5" fill="#b45309"/><circle cx="32" cy="40.5" r="2.5" fill="#b45309"/>';
    default:
      return '<path d="M32 16 40 27l13 2-9 9 2 13-14-7-14 7 2-13-9-9 13-2z" fill="#f3fffb"/>';
  }
}

function getIncidentMarkerImage(incident) {
  const style = getIncidentStyle(incident);
  const kind = getIncidentKind(incident);
  const gemaIcon = GEMA_INCIDENT_ICON[kind];
  if (gemaIcon) {
    return gemaIcon;
  }
  const key = `${kind}:${style.fill}:${style.color}`;
  if (!incidentIconCache.has(key)) {
    const svg = encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
        <defs>
          <radialGradient id="halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${style.fill}" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="${style.fill}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="28" fill="url(#halo)"/>
        <circle cx="32" cy="32" r="17.5" fill="${style.fill}" stroke="rgba(8,17,27,0.9)" stroke-width="3"/>
        ${buildIncidentGlyph(kind)}
      </svg>
    `);
    incidentIconCache.set(key, `data:image/svg+xml;charset=utf-8,${svg}`);
  }
  return incidentIconCache.get(key);
}

function getIncidentMarkerSize(item) {
  const kind = getIncidentKind(item);
  if (kind === "earthquake") {
    const magnitude = Number(item.magnitude ?? 0);
    return Math.max(20, Math.min(34, 18 + magnitude * 2.4));
  }
  if (kind === "airQuality") {
    const aqi = Number(item.aqi ?? 0);
    return Math.max(22, Math.min(34, 20 + aqi / 40));
  }
  if (kind === "hurricane") {
    return item.geometry?.type === "LineString" ? 28 : 26;
  }
  if (kind === "nwsAlert") {
    const severity = `${item.severity ?? ""}`.toLowerCase();
    if (severity === "extreme") {
      return 30;
    }
    if (severity === "severe") {
      return 27;
    }
  }
  return 24;
}

function enrichIncident(baseIncident) {
  const geometry = baseIncident.geometry ?? createPointGeometry(baseIncident.longitude, baseIncident.latitude);
  const center = geometryLabelPosition(geometry, baseIncident);
  const bounds = geometryBounds(geometry, center);
  const subkind = baseIncident.subkind ?? inferIncidentSubkind(baseIncident);
  const hazardTags = uniqueText(baseIncident.hazardTags ?? inferHazardTags({ ...baseIncident, subkind }));
  const incidentFamily = baseIncident.incidentFamily ?? inferIncidentFamily({ ...baseIncident, subkind, hazardTags });
  const sourceType = baseIncident.sourceType ?? inferIncidentSourceType(baseIncident);
  const normalizedSeverity = normalizeSeverityLevel(
    baseIncident.normalizedSeverity != null ? baseIncident.normalizedSeverity : inferIncidentSeverity(baseIncident),
  );
  const confidence = normalizeConfidenceValue(
    baseIncident.confidence != null ? baseIncident.confidence : inferIncidentConfidence(baseIncident),
  );
  const occurredAt = baseIncident.occurredAt ?? baseIncident.feed?.timestamp ?? null;
  const updatedAt = baseIncident.updatedAt ?? occurredAt;
  const observedAt = baseIncident.observedAt ?? occurredAt;
  const validFrom = baseIncident.validFrom ?? observedAt ?? occurredAt;
  const validTo = baseIncident.validTo ?? updatedAt ?? validFrom;
  const correlationKey = baseIncident.correlationKey ?? getIncidentCorrelationKey({ ...baseIncident, subkind });
  const severityReasons = uniqueText([
    ...(baseIncident.severityReasons ?? []),
    `Severity ${getSeverityLabel(normalizedSeverity)}`,
    `${sourceType} source`,
  ]);
  const rows = [
    ["Severity", `${getSeverityLabel(normalizedSeverity)} (${normalizedSeverity}/5)`],
    ["Confidence", `${Math.round(confidence * 100)}%`],
    ["Source Type", sourceType],
    ...(baseIncident.rows ?? []),
    ["Center", `${formatCoordinate(center.latitude, "N", "S")} ${formatCoordinate(center.longitude, "E", "W")}`],
    ["Bounds", formatBoundsSummary(bounds)],
    ["South", formatCoordinate(bounds?.lamin, "N", "S")],
    ["North", formatCoordinate(bounds?.lamax, "N", "S")],
    ["West", formatCoordinate(bounds?.lomin, "E", "W")],
    ["East", formatCoordinate(bounds?.lomax, "E", "W")],
  ];

  return {
    ...baseIncident,
    geometry,
    subkind,
    incidentFamily,
    hazardTags,
    sourceType,
    normalizedSeverity,
    confidence,
    occurredAt,
    updatedAt,
    observedAt,
    validFrom,
    validTo,
    correlationKey,
    severityReasons,
    latitude: center.latitude,
    longitude: center.longitude,
    bounds,
    rows,
    markerImage: getIncidentMarkerImage(baseIncident),
    markerSize: getIncidentMarkerSize(baseIncident),
  };
}

function getEffectiveProfile() {
  return layerState.qualityProfile;
}

function getStoredMapStyle() {
  try {
    const value = window.localStorage.getItem(MAP_STYLE_STORAGE_KEY);
    return MAP_STYLES[value] ? value : null;
  } catch {
    return null;
  }
}

function persistMapStyle(style) {
  try {
    window.localStorage.setItem(MAP_STYLE_STORAGE_KEY, style);
  } catch {}
}

function getMapStyleDefinition(style) {
  return MAP_STYLES[style] ?? MAP_STYLES.dark;
}

function applyMapStyle(style) {
  const nextStyle = MAP_STYLES[style] ? style : "dark";
  layerState.mapStyle = nextStyle;
  if (dom.mapStyle && dom.mapStyle.value !== nextStyle) {
    dom.mapStyle.value = nextStyle;
  }
  persistMapStyle(nextStyle);
  mapAdapter.setBaseStyle?.(nextStyle);
  setStatus("map-style", "Map style", `${getMapStyleDefinition(nextStyle).label} basemap active.`, "ok");
}

function applyQualityProfile() {
  const profile = getEffectiveProfile();
  mapAdapter.applyQuality(profile);
  setStatus("quality", "Graphics profile", `${profile} profile active on ${layerState.mapMode} renderer.`, "ok");
}

async function loadConfig() {
  const response = await fetch("/api/config");
  layerState.config = await response.json();
  const describeSource = (value) => (Array.isArray(value) ? value.join(", ") : value);

  setStatus(
    "config",
    "Local server ready",
    `Flights: ${describeSource(layerState.config.flightSource)}, aviation weather: ${describeSource(layerState.config.aviationWeatherSource)}, satellites: ${describeSource(layerState.config.satelliteSource)}, maritime: ${describeSource(layerState.config.maritimeSource)}, earthquakes: ${describeSource(layerState.config.earthquakeSource)}, water: ${describeSource(layerState.config.waterSource)}, marine stations: ${describeSource(layerState.config.marineObservationSource)}, EMODnet: ${describeSource(layerState.config.emodnetSource)}, events: ${describeSource(layerState.config.eventSource)}, air quality: ${describeSource(layerState.config.airQualitySource)}, NWS: ${describeSource(layerState.config.nwsSource)}, radar: ${describeSource(layerState.config.radarSource)}, surface obs: ${describeSource(layerState.config.surfaceObservationSource)}, hurricanes: ${describeSource(layerState.config.hurricaneSource)}, CAP: ${describeSource(layerState.config.capSource)}, GDELT: ${describeSource(layerState.config.gdeltSource)}.`,
    "ok",
  );

  if (!layerState.config.hasOpenSkyClient) {
    setStatus(
      "opensky-auth",
      "OpenSky anonymous mode",
      "Flight polling works without credentials, but OpenSky OAuth improves reliability and limits.",
      "warn",
    );
  }

  if (!layerState.config.hasFirmsMapKey) {
    setStatus(
      "firms-auth",
      "NASA FIRMS key missing",
      "Wildfire hotspots fall back to EONET unless FIRMS_MAP_KEY is set.",
      "warn",
    );
  }

  if (!layerState.config.hasAirNowApiKey) {
    setStatus(
      "airnow-auth",
      "AirNow disabled",
      "Set AIRNOW_API_KEY in .env to enable AQI monitor observations in the incident feed.",
      "warn",
    );
  }
}

function buildLeafletIcon(imageUrl, size) {
  return L.divIcon({
    className: "layer-icon",
    html: `<img src="${imageUrl}" alt="" width="${size}" height="${size}" />`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function getDatasourceCardIcon(toggleId) {
  const directIconMap = {
    "flights-toggle": aircraftIcon,
    "satellites-toggle": satelliteIcon,
    "maritime-toggle": shipIcon,
    "surface-observations-toggle": surfaceObservationIcon,
  };
  if (directIconMap[toggleId]) {
    return directIconMap[toggleId];
  }

  const incidentKindMap = {
    "metar-toggle": "metar",
    "taf-toggle": "taf",
    "sigmet-toggle": "sigmet",
    "gairmet-toggle": "gairmet",
    "pirep-toggle": "pirep",
    "traffic-toggle": "traffic",
    "earthquakes-toggle": "earthquake",
    "events-toggle": "event",
    "air-quality-toggle": "airQuality",
    "nws-alerts-toggle": "nwsAlert",
    "water-services-toggle": "waterGauge",
    "marine-observations-toggle": "marineStation",
    "noaa-radar-toggle": "storm",
    "hurricanes-toggle": "hurricane",
    "global-cap-toggle": "cap",
    "gdelt-toggle": "gdelt",
  };
  if (incidentKindMap[toggleId]) {
    return getIncidentMarkerImage({ kind: incidentKindMap[toggleId] });
  }

  return null;
}

function initDatasourceCardIcons() {
  document.querySelectorAll(".toggle-card").forEach((card) => {
    const toggle = card.querySelector("input[id]");
    const content = card.querySelector("span");
    if (!toggle || !content || card.querySelector(".toggle-card__icon")) {
      return;
    }

    const imageUrl = getDatasourceCardIcon(toggle.id);
    if (!imageUrl) {
      return;
    }

    const icon = document.createElement("img");
    icon.className = "toggle-card__icon";
    icon.src = imageUrl;
    icon.alt = "";
    icon.width = 24;
    icon.height = 24;
    card.insertBefore(icon, content);
  });
}

function clampHistory(history, point, limit) {
  history.push(point);
  if (history.length > limit) {
    history.splice(0, history.length - limit);
  }
  return history;
}

function wrapLongitude(longitude) {
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

function toCesiumDegreesHeights(samples) {
  return samples.flatMap((position) => [position.longitude, position.latitude, position.height ?? 0]);
}

function normalizeTrackLongitudes(samples) {
  if (!samples.length) {
    return [];
  }

  const normalized = [{ ...samples[0] }];
  let previousLongitude = Number(samples[0].longitude);
  let longitudeOffset = 0;

  for (let index = 1; index < samples.length; index += 1) {
    const sample = samples[index];
    const rawLongitude = Number(sample.longitude);
    const delta = rawLongitude - previousLongitude;
    if (delta > 180) {
      longitudeOffset -= 360;
    } else if (delta < -180) {
      longitudeOffset += 360;
    }
    normalized.push({
      ...sample,
      longitude: rawLongitude + longitudeOffset,
    });
    previousLongitude = rawLongitude;
  }

  return normalized;
}

function toLeafletLatLngs(samples) {
  return normalizeTrackLongitudes(samples).map((position) => [position.latitude, position.longitude]);
}

function setLeafletMarkerRotation(marker, angleDegrees = 0) {
  const image = marker.getElement()?.querySelector("img");
  if (!image) {
    return;
  }
  image.style.transform = `rotate(${angleDegrees}deg)`;
}

function projectFlightTrajectory(flight, steps = FLIGHT_PROJECTION_STEPS, stepSeconds = FLIGHT_PROJECTION_STEP_SECONDS) {
  const speed = Number(flight?.velocity ?? 0);
  if (!Number.isFinite(speed) || speed <= 0 || flight?.latitude == null || flight?.longitude == null) {
    return [];
  }

  let latitude = Number(flight.latitude);
  let longitude = Number(flight.longitude);
  let height = Math.max(0, Number(flight.altitudeMeters ?? 0));
  const verticalRate = Number(flight.verticalRate ?? 0);
  const headingRadians = (Number(flight.heading ?? 0) * Math.PI) / 180;
  const positions = [];

  for (let step = 0; step < steps; step += 1) {
    const distance = speed * stepSeconds;
    const latRadians = (latitude * Math.PI) / 180;
    const deltaNorth = Math.cos(headingRadians) * distance;
    const deltaEast = Math.sin(headingRadians) * distance;
    latitude += deltaNorth / 111320;
    longitude = wrapLongitude(longitude + deltaEast / Math.max(111320 * Math.cos(latRadians), 1e-6));
    height = Math.max(0, height + verticalRate * stepSeconds);
    positions.push({ latitude, longitude, height });
  }

  return positions;
}

function findSatelliteBundle(objectId) {
  return layerState.satellites.find((bundle) => String(bundle.item.OBJECT_ID) === String(objectId)) ?? null;
}

function getSatelliteSelectionWindow(bundle) {
  const meanMotion = Number(bundle?.item?.MEAN_MOTION);
  const orbitalPeriodMinutes =
    Number.isFinite(meanMotion) && meanMotion > 0 ? Math.max(40, Math.min(24 * 60, 1440 / meanMotion)) : 95;
  const spanMinutes = Math.max(SATELLITE_SELECTION_MINUTES, orbitalPeriodMinutes);
  const steps = Math.max(SATELLITE_SELECTION_MIN_STEPS, Math.round(spanMinutes));
  const stepSeconds = Math.max(20, Math.round((spanMinutes * 60) / steps));
  return { steps, stepSeconds };
}

function buildSatelliteSelectionRoutes(bundle, now = new Date()) {
  const { steps, stepSeconds } = getSatelliteSelectionWindow(bundle);
  const pastStart = new Date(now.getTime() - (steps - 1) * stepSeconds * 1000);
  return {
    history: makeOrbitSamples(bundle.satrec, pastStart, steps, stepSeconds),
    projected: makeOrbitSamples(bundle.satrec, now, steps, stepSeconds),
  };
}

function clearSelection() {
  layerState.selection = null;
  mapAdapter?.clearSelectionTrajectory?.();
  mapAdapter?.refreshSelectionState?.();
}

function syncSelectionTrajectory() {
  if (!mapAdapter?.clearSelectionTrajectory) {
    return;
  }

  const selection = layerState.selection;
  if (!selection) {
    mapAdapter.clearSelectionTrajectory();
    return;
  }

  if (selection.type === "flight") {
    const item = layerState.flights.get(selection.id);
    if (!item) {
      clearSelection();
      return;
    }
    mapAdapter.showFlightSelection?.(item, item.trackHistory ?? [], projectFlightTrajectory(item.flight));
    return;
  }

  if (selection.type === "satellite") {
    const bundle = findSatelliteBundle(selection.id);
    if (!bundle) {
      clearSelection();
      return;
    }

    const { history, projected } = buildSatelliteSelectionRoutes(bundle);
    mapAdapter.showSatelliteSelection?.(bundle, history, projected);
    return;
  }

  mapAdapter.clearSelectionTrajectory();
}

function setSelection(type, id) {
  if (!type || id == null) {
    clearSelection();
    return;
  }

  layerState.selection = { type, id: String(id) };
  mapAdapter?.refreshSelectionState?.();
  syncSelectionTrajectory();
}

function isMilitaryFlight(flight) {
  const callsign = `${flight.callsign ?? ""}`.trim().toUpperCase();
  const origin = `${flight.originCountry ?? ""}`.toUpperCase();
  const militaryPrefixes = [
    "RCH",
    "RRR",
    "ASCOT",
    "PAT",
    "HKY",
    "CNV",
    "CFC",
    "DUKE",
    "LAGR",
    "MOOSE",
    "FORTE",
    "SPAR",
    "REACH",
    "NAVY",
    "ARMY",
    "RAF",
  ];

  return militaryPrefixes.some((prefix) => callsign.startsWith(prefix)) ||
    /(AIR FORCE|NAVY|ARMED FORCES|ROYAL AIR FORCE|USAF|USN|MARINES)/.test(origin);
}

function isMilitarySatelliteName(name) {
  const value = `${name ?? ""}`.toUpperCase();
  return /(NROL|USA\s?\d+|AEHF|MUOS|SBIRS|DSP |YAOGAN|COSMOS|NAVSTAR|SKYNET|WGS |MILSTAR|KOSMOS)/.test(value);
}

function createArcDegreesHeights(start, end, segments = 24, peakScale = 0.18) {
  if (!start || !end) {
    return [];
  }

  const startHeight = start[2] ?? 0;
  const endHeight = end[2] ?? 0;
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const distance = Math.hypot(dx, dy);
  const peak = Math.max(startHeight, endHeight) + Math.max(2000, distance * 111000 * peakScale);
  const points = [];

  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const lon = start[0] + dx * t;
    const lat = start[1] + dy * t;
    const baseHeight = startHeight + (endHeight - startHeight) * t;
    const arcHeight = baseHeight + Math.sin(Math.PI * t) * (peak - Math.max(startHeight, endHeight));
    points.push(lon, lat, arcHeight);
  }

  return points;
}

function createArcLatLngs(start, end, segments = 24, curveScale = 0.22) {
  if (!start || !end) {
    return [];
  }

  const dx = end[1] - start[1];
  const dy = end[0] - start[0];
  const distance = Math.hypot(dx, dy) || 1;
  const offsetLat = (-dx / distance) * distance * curveScale;
  const offsetLng = (dy / distance) * distance * curveScale;
  const mid = [
    (start[0] + end[0]) / 2 + offsetLat,
    (start[1] + end[1]) / 2 + offsetLng,
  ];

  const points = [];
  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const lat =
      (1 - t) * (1 - t) * start[0] +
      2 * (1 - t) * t * mid[0] +
      t * t * end[0];
    const lng =
      (1 - t) * (1 - t) * start[1] +
      2 * (1 - t) * t * mid[1] +
      t * t * end[1];
    points.push([lat, lng]);
  }
  return points;
}

function createCesiumAdapter() {
  const initialStyle = getMapStyleDefinition(layerState.mapStyle);
  const viewer = new Cesium.Viewer("map", {
    animation: false,
    timeline: false,
    selectionIndicator: false,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    infoBox: true,
    sceneModePicker: true,
    navigationHelpButton: false,
    fullscreenButton: false,
    shouldAnimate: true,
    imageryProvider: initialStyle.cesium(),
  });
  let baseImageryLayer = viewer.imageryLayers.get(0);

  viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString("#08111b");
  viewer.scene.skyAtmosphere.hueShift = -0.08;
  viewer.scene.skyAtmosphere.saturationShift = -0.2;
  viewer.scene.skyAtmosphere.brightnessShift = -0.1;
  viewer.scene.moon.show = false;
  viewer.scene.globe.enableLighting = true;
  viewer.clock.shouldAnimate = true;

  const flightLayer = new Cesium.CustomDataSource("flights");
  const satelliteLayer = new Cesium.CustomDataSource("satellites");
  const maritimeLayer = new Cesium.CustomDataSource("maritime");
  const incidentLayer = new Cesium.CustomDataSource("incidents");
  const surfaceObservationLayer = new Cesium.CustomDataSource("surface-observations");
  const selectionLayer = new Cesium.CustomDataSource("selection");
  const radarImageryLayer = viewer.imageryLayers.addImageryProvider(
    new Cesium.WebMapServiceImageryProvider({
      url: NOAA_RADAR_WMS_URL,
      layers: "3",
      parameters: {
        transparent: true,
        format: "image/png",
      },
      credit: "NOAA radar base reflectivity",
    }),
  );
  radarImageryLayer.show = false;
  radarImageryLayer.alpha = 0.72;
  const emodnetImageryLayer = viewer.imageryLayers.addImageryProvider(
    new Cesium.WebMapServiceImageryProvider({
      url: EMODNET_ROUTE_DENSITY_WMS_URL,
      layers: EMODNET_ROUTE_DENSITY_LAYER,
      parameters: {
        transparent: true,
        format: "image/png",
      },
      credit: "EMODnet Human Activities / EMSA route density",
    }),
  );
  emodnetImageryLayer.show = false;
  emodnetImageryLayer.alpha = 0.48;
  viewer.dataSources.add(flightLayer);
  viewer.dataSources.add(satelliteLayer);
  viewer.dataSources.add(maritimeLayer);
  viewer.dataSources.add(incidentLayer);
  viewer.dataSources.add(surfaceObservationLayer);
  viewer.dataSources.add(selectionLayer);

  const selectionEntities = {
    past: selectionLayer.entities.add({
      id: "selection-past",
      show: false,
      polyline: {
        positions: [],
        width: 3,
        material: new Cesium.PolylineGlowMaterialProperty({
          glowPower: 0.22,
          color: Cesium.Color.fromCssColorString("#ffb86c").withAlpha(0.95),
        }),
      },
    }),
    future: selectionLayer.entities.add({
      id: "selection-future",
      show: false,
      polyline: {
        positions: [],
        width: 3,
        material: new Cesium.PolylineGlowMaterialProperty({
          glowPower: 0.28,
          color: Cesium.Color.fromCssColorString("#8ef0da").withAlpha(0.95),
        }),
      },
    }),
    label: selectionLayer.entities.add({
      id: "selection-label",
      show: false,
      position: Cesium.Cartesian3.fromDegrees(0, 0, 0),
      label: {
        text: "",
        font: "700 14px IBM Plex Sans, sans-serif",
        fillColor: Cesium.Color.fromCssColorString("#fff8ea"),
        outlineColor: Cesium.Color.fromCssColorString("#08111b"),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString("rgba(8,17,27,0.86)"),
        pixelOffset: new Cesium.Cartesian2(0, -26),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    }),
  };

  function updateSelectionLabel(position, text) {
    selectionEntities.label.show = Boolean(position && text);
    if (!position || !text) {
      return;
    }
    selectionEntities.label.position = Cesium.Cartesian3.fromDegrees(position.longitude, position.latitude, position.height ?? 0);
    selectionEntities.label.label.text = text;
  }

  function clearSelectionEntities() {
    selectionEntities.past.show = false;
    selectionEntities.future.show = false;
    selectionEntities.past.polyline.positions = [];
    selectionEntities.future.polyline.positions = [];
    updateSelectionLabel(null, "");
  }

  function getSelectionFromEntity(entity) {
    const id = entity?.id;
    if (typeof id !== "string") {
      return null;
    }

    if (id.startsWith("selection-")) {
      return layerState.selection;
    }

    if (id.startsWith("flight-") && !id.startsWith("flight-trail-") && !id.startsWith("flight-arc-")) {
      return { type: "flight", id: id.slice("flight-".length) };
    }
    if (id.startsWith("flight-trail-")) {
      return { type: "flight", id: id.slice("flight-trail-".length) };
    }
    if (id.startsWith("flight-arc-")) {
      return { type: "flight", id: id.slice("flight-arc-".length) };
    }
    if (id.startsWith("satellite-")) {
      return { type: "satellite", id: id.slice("satellite-".length) };
    }
    if (id.startsWith("sat-orbit-")) {
      return { type: "satellite", id: id.slice("sat-orbit-".length) };
    }
    if (id.startsWith("sat-arc-")) {
      return { type: "satellite", id: id.slice("sat-arc-".length) };
    }
    if (id.startsWith("sat-trail-")) {
      return { type: "satellite", id: id.slice("sat-trail-".length).split("-")[0] };
    }

    return null;
  }

  viewer.selectedEntityChanged.addEventListener((entity) => {
    const selection = getSelectionFromEntity(entity);
    if (!selection) {
      clearSelection();
      return;
    }
    setSelection(selection.type, selection.id);
  });

  function getViewBounds() {
    const rect = viewer.camera.computeViewRectangle(viewer.scene.globe.ellipsoid);
    if (!rect) {
      return { lamin: -60, lomin: -140, lamax: 70, lomax: 140 };
    }

    const west = Cesium.Math.toDegrees(rect.west);
    const south = Cesium.Math.toDegrees(rect.south);
    const east = Cesium.Math.toDegrees(rect.east);
    const north = Cesium.Math.toDegrees(rect.north);
    const spansDateLine = east < west;

    return {
      lomin: spansDateLine ? -180 : west,
      lomax: spansDateLine ? 180 : east,
      lamin: south,
      lamax: north,
    };
  }

  return {
    mode: "cesium",
    getViewBounds,
    onViewChanged(handler) {
      viewer.camera.changed.addEventListener(handler);
    },
    resetView() {
      viewer.camera.flyHome(1.2);
    },
    fitToBounds(bounds) {
      viewer.camera.flyTo({
        destination: Cesium.Rectangle.fromDegrees(bounds.lomin, bounds.lamin, bounds.lomax, bounds.lamax),
        duration: 1.2,
      });
    },
    applyQuality(profile) {
      const low = profile === "performance";
      viewer.scene.globe.enableLighting = !low;
      viewer.scene.fog.enabled = !low;
      viewer.resolutionScale = low ? 0.75 : 1;
    },
    setBaseStyle(style) {
      const imageryProvider = getMapStyleDefinition(style).cesium();
      if (baseImageryLayer) {
        viewer.imageryLayers.remove(baseImageryLayer, true);
      }
      baseImageryLayer = viewer.imageryLayers.addImageryProvider(imageryProvider, 0);
    },
    setRadarVisible(visible) {
      radarImageryLayer.show = Boolean(visible);
    },
    setEmodnetVisible(visible) {
      emodnetImageryLayer.show = Boolean(visible);
    },
    refreshRadar() {
      if (radarImageryLayer.show) {
        radarImageryLayer.alpha = 0.721;
        window.setTimeout(() => {
          radarImageryLayer.alpha = 0.72;
        }, 0);
      }
    },
    refreshEmodnet() {
      if (emodnetImageryLayer.show) {
        emodnetImageryLayer.alpha = 0.481;
        window.setTimeout(() => {
          emodnetImageryLayer.alpha = 0.48;
        }, 0);
      }
    },
    clearSelectionTrajectory() {
      clearSelectionEntities();
    },
    refreshSelectionState() {
      for (const [icao24, item] of layerState.flights.entries()) {
        item.entity.label.show =
          getEffectiveProfile() !== "performance" ||
          (layerState.selection?.type === "flight" && layerState.selection.id === icao24);
      }
      for (const bundle of layerState.satellites) {
        if (bundle.entity?.label) {
          bundle.entity.label.show =
            getEffectiveProfile() !== "performance" ||
            (layerState.selection?.type === "satellite" && layerState.selection.id === String(bundle.item.OBJECT_ID));
        }
      }
    },
    focusIncident(incidentId) {
      const item = layerState.incidents.get(incidentId);
      if (!item?.data) {
        return;
      }

      if (item.data.bounds) {
        this.fitToBounds(item.data.bounds);
      }

      const primaryEntity = item.entities[0];
      if (primaryEntity) {
        viewer.selectedEntity = primaryEntity;
      }
    },
    showFlightSelection(item, history, projected) {
      selectionEntities.past.show = history.length > 1;
      selectionEntities.past.polyline.positions =
        history.length > 1 ? Cesium.Cartesian3.fromDegreesArrayHeights(toCesiumDegreesHeights(history)) : [];
      selectionEntities.future.show = projected.length > 0;
      selectionEntities.future.polyline.positions =
        projected.length > 0
          ? Cesium.Cartesian3.fromDegreesArrayHeights(
              toCesiumDegreesHeights([{ ...item.flight }, ...projected]),
            )
          : [];
      updateSelectionLabel(item.flight, item.flight.label);
    },
    showSatelliteSelection(bundle, history, projected) {
      selectionEntities.past.show = history.length > 1;
      selectionEntities.past.polyline.positions =
        history.length > 1 ? Cesium.Cartesian3.fromDegreesArrayHeights(toCesiumDegreesHeights(history)) : [];
      selectionEntities.future.show = projected.length > 1;
      selectionEntities.future.polyline.positions =
        projected.length > 1 ? Cesium.Cartesian3.fromDegreesArrayHeights(toCesiumDegreesHeights(projected)) : [];
      updateSelectionLabel(bundle.current, bundle.item.OBJECT_NAME);
    },
    clearFlights() {
      flightLayer.entities.removeAll();
      layerState.flights.clear();
      if (layerState.selection?.type === "flight") {
        clearSelection();
      }
    },
    upsertFlight(flight) {
      let item = layerState.flights.get(flight.icao24);
      const showLabel = getEffectiveProfile() !== "performance";
      if (!item) {
        item = {
          history: [],
          trackHistory: [],
          flight,
          entity: flightLayer.entities.add({
            id: `flight-${flight.icao24}`,
            position: Cesium.Cartesian3.fromDegrees(flight.longitude, flight.latitude, flight.altitudeMeters),
            billboard: {
              image: aircraftIcon,
              scale: 0.42,
              verticalOrigin: Cesium.VerticalOrigin.CENTER,
            },
            label: {
              text: flight.label,
              font: "12px IBM Plex Sans, sans-serif",
              fillColor: Cesium.Color.fromCssColorString("#eef4ff"),
              showBackground: true,
              backgroundColor: Cesium.Color.fromCssColorString("rgba(8,17,27,0.72)"),
              pixelOffset: new Cesium.Cartesian2(0, 18),
              scale: 0.78,
              show: showLabel,
            },
          }),
          trail: flightLayer.entities.add({
            id: `flight-trail-${flight.icao24}`,
            polyline: {
              positions: [],
              width: 1.8,
              material: Cesium.Color.fromCssColorString("#f9a85b").withAlpha(0.55),
            },
          }),
          arc: flightLayer.entities.add({
            id: `flight-arc-${flight.icao24}`,
            polyline: {
              positions: [],
              width: 2.4,
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.2,
                color: Cesium.Color.fromCssColorString("#ffd08a").withAlpha(0.75),
              }),
            },
          }),
        };
        layerState.flights.set(flight.icao24, item);
      }

      item.flight = flight;
      clampHistory(item.history, [flight.longitude, flight.latitude, flight.altitudeMeters], FLIGHT_VISIBLE_TRAIL_LIMIT);
      clampHistory(item.trackHistory, {
        latitude: flight.latitude,
        longitude: flight.longitude,
        height: flight.altitudeMeters,
      }, FLIGHT_HISTORY_LIMIT);
      item.entity.position = Cesium.Cartesian3.fromDegrees(flight.longitude, flight.latitude, flight.altitudeMeters);
      item.entity.billboard.rotation = Cesium.Math.toRadians(flight.heading ?? 0);
      item.entity.label.text = flight.label;
      item.entity.label.show = showLabel || (layerState.selection?.type === "flight" && layerState.selection.id === flight.icao24);
      item.entity.description = createDescriptionTable(flight.rows);
      item.trail.polyline.positions = Cesium.Cartesian3.fromDegreesArrayHeights(item.history.flat());
      if (item.history.length > 1) {
        item.arc.polyline.positions = Cesium.Cartesian3.fromDegreesArrayHeights(
          createArcDegreesHeights(item.history[0], item.history[item.history.length - 1], 20, 0.12),
        );
      }
      if (layerState.selection?.type === "flight" && layerState.selection.id === flight.icao24) {
        this.showFlightSelection(item, item.trackHistory, projectFlightTrajectory(flight));
      }
    },
    removeMissingFlights(liveIds) {
      for (const [icao24, item] of layerState.flights.entries()) {
        if (!liveIds.has(icao24)) {
          flightLayer.entities.remove(item.entity);
          flightLayer.entities.remove(item.trail);
          flightLayer.entities.remove(item.arc);
          layerState.flights.delete(icao24);
          if (layerState.selection?.type === "flight" && layerState.selection.id === icao24) {
            clearSelection();
          }
        }
      }
    },
    clearSatellites() {
      satelliteLayer.entities.removeAll();
      layerState.satellites = [];
    },
    addSatelliteBundle(bundle, item, current, orbitPositions, trailSamples) {
      const profile = getEffectiveProfile();
      if (profile !== "performance") {
        satelliteLayer.entities.add({
          id: `sat-orbit-${item.OBJECT_ID}`,
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArrayHeights(
              orbitPositions.flatMap((position) => [position.longitude, position.latitude, position.height]),
            ),
            width: profile === "detail" ? 1.8 : 1.2,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.16,
              color: Cesium.Color.fromCssColorString("#79e0c7").withAlpha(0.65),
            }),
          },
        });
      }

      bundle.entity = satelliteLayer.entities.add({
        id: `satellite-${item.OBJECT_ID}`,
        position: Cesium.Cartesian3.fromDegrees(current.longitude, current.latitude, current.height),
        billboard: {
          image: satelliteIcon,
          scale: 0.44,
        },
        label: {
          text: item.OBJECT_NAME,
          font: "12px IBM Plex Sans, sans-serif",
          fillColor: Cesium.Color.fromCssColorString("#eef4ff"),
          showBackground: true,
          backgroundColor: Cesium.Color.fromCssColorString("rgba(8,17,27,0.72)"),
          pixelOffset: new Cesium.Cartesian2(0, 18),
          scale: 0.76,
          show: profile !== "performance",
        },
        description: createDescriptionTable(bundle.rows),
      });

      bundle.trailEntities = [];
      bundle.arcEntity = satelliteLayer.entities.add({
        id: `sat-arc-${item.OBJECT_ID}`,
        polyline: {
          positions: [],
          width: 2,
          material: new Cesium.PolylineGlowMaterialProperty({
            glowPower: 0.18,
            color: Cesium.Color.fromCssColorString("#c7fff0").withAlpha(0.75),
          }),
        },
      });
      if (profile !== "performance") {
        bundle.trailEntities = trailSamples.map((position, index) =>
          satelliteLayer.entities.add({
            id: `sat-trail-${item.OBJECT_ID}-${index}`,
            position: Cesium.Cartesian3.fromDegrees(position.longitude, position.latitude, position.height),
            point: {
              pixelSize: Math.max(2, 7 - index * 0.4),
              color: Cesium.Color.fromCssColorString("#79e0c7").withAlpha(Math.max(0.12, 0.7 - index * 0.05)),
            },
          }),
        );
      }
    },
    updateSatellite(bundle, current, trailSamples) {
      bundle.current = current;
      bundle.entity.position = Cesium.Cartesian3.fromDegrees(current.longitude, current.latitude, current.height);
      if (bundle.entity.label) {
        bundle.entity.label.show =
          getEffectiveProfile() !== "performance" ||
          (layerState.selection?.type === "satellite" && layerState.selection.id === String(bundle.item.OBJECT_ID));
      }
      const future = trailSamples[Math.min(trailSamples.length - 1, 6)];
      if (future) {
        bundle.arcEntity.polyline.positions = Cesium.Cartesian3.fromDegreesArrayHeights(
          createArcDegreesHeights(
            [current.longitude, current.latitude, current.height],
            [future.longitude, future.latitude, future.height],
            24,
            0.22,
          ),
        );
      }
      bundle.trailEntities.forEach((trailEntity, index) => {
        const position = trailSamples[index];
        if (!position) {
          return;
        }
        trailEntity.position = Cesium.Cartesian3.fromDegrees(position.longitude, position.latitude, position.height);
      });
      if (layerState.selection?.type === "satellite" && layerState.selection.id === String(bundle.item.OBJECT_ID)) {
        const { history, projected } = buildSatelliteSelectionRoutes(bundle);
        this.showSatelliteSelection(
          bundle,
          history,
          projected,
        );
      }
    },
    clearShips() {
      maritimeLayer.entities.removeAll();
      layerState.ships.clear();
    },
    removeMissingShips(liveIds) {
      for (const [mmsi, item] of layerState.ships.entries()) {
        if (!liveIds.has(mmsi)) {
          maritimeLayer.entities.remove(item.entity);
          maritimeLayer.entities.remove(item.trail);
          layerState.ships.delete(mmsi);
        }
      }
    },
    upsertShip(ship) {
      let item = layerState.ships.get(ship.mmsi);
      const showLabel = getEffectiveProfile() !== "performance";
      if (!item) {
        item = {
          history: [],
          entity: maritimeLayer.entities.add({
          id: `ship-${ship.mmsi}`,
          position: Cesium.Cartesian3.fromDegrees(ship.longitude, ship.latitude, 0),
          billboard: {
            image: shipIcon,
            scale: 0.4,
          },
          label: {
            text: ship.vesselName,
            font: "12px IBM Plex Sans, sans-serif",
            fillColor: Cesium.Color.fromCssColorString("#eef4ff"),
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString("rgba(8,17,27,0.72)"),
            pixelOffset: new Cesium.Cartesian2(0, 16),
            scale: 0.75,
            show: showLabel,
          },
        }),
          trail: maritimeLayer.entities.add({
            id: `ship-trail-${ship.mmsi}`,
            polyline: {
              positions: [],
              width: 1.6,
              material: Cesium.Color.fromCssColorString("#79e0c7").withAlpha(0.5),
            },
          }),
        };
        layerState.ships.set(ship.mmsi, item);
      }

      item.ship = ship;
      clampHistory(item.history, [ship.longitude, ship.latitude, 0], 24);
      item.entity.position = Cesium.Cartesian3.fromDegrees(ship.longitude, ship.latitude, 0);
      item.entity.billboard.rotation = Cesium.Math.toRadians((ship.cog || 0) - 90);
      item.entity.label.text = ship.vesselName;
      item.entity.label.show = showLabel;
      item.entity.description = createDescriptionTable(ship.rows);
      item.trail.polyline.positions = Cesium.Cartesian3.fromDegreesArrayHeights(item.history.flat());
    },
    clearIncidents() {
      incidentLayer.entities.removeAll();
      layerState.incidents.clear();
    },
    clearSurfaceObservations() {
      surfaceObservationLayer.entities.removeAll();
      layerState.surfaceObservations.clear();
    },
    removeMissingSurfaceObservations(liveIds) {
      for (const [observationId, item] of layerState.surfaceObservations.entries()) {
        if (!liveIds.has(observationId)) {
          surfaceObservationLayer.entities.remove(item.entity);
          layerState.surfaceObservations.delete(observationId);
        }
      }
    },
    upsertSurfaceObservation(observation) {
      let item = layerState.surfaceObservations.get(observation.id);
      if (!item) {
        item = {
          entity: surfaceObservationLayer.entities.add({
            id: `surface-observation-${observation.id}`,
            position: Cesium.Cartesian3.fromDegrees(observation.longitude, observation.latitude, 0),
            billboard: {
              image: surfaceObservationIcon,
              scale: 0.36,
              verticalOrigin: Cesium.VerticalOrigin.CENTER,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
            label: {
              text: observation.label,
              font: "12px IBM Plex Sans, sans-serif",
              fillColor: Cesium.Color.fromCssColorString("#eefcff"),
              showBackground: true,
              backgroundColor: Cesium.Color.fromCssColorString("rgba(8,17,27,0.76)"),
              pixelOffset: new Cesium.Cartesian2(0, 16),
              scale: 0.72,
              show: getEffectiveProfile() === "detail",
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
          }),
        };
        layerState.surfaceObservations.set(observation.id, item);
      }
      item.entity.position = Cesium.Cartesian3.fromDegrees(observation.longitude, observation.latitude, 0);
      item.entity.description = createDescriptionTable(observation.rows);
      item.entity.label.text = observation.label;
      item.entity.label.show = getEffectiveProfile() === "detail";
    },
    removeMissingIncidents(liveIds) {
      for (const [incidentId, item] of layerState.incidents.entries()) {
        if (!liveIds.has(incidentId)) {
          item.entities.forEach((entity) => incidentLayer.entities.remove(entity));
          layerState.incidents.delete(incidentId);
        }
      }
    },
    upsertIncident(incident) {
      const style = getIncidentStyle(incident);
      const radius = getIncidentRadius(incident);
      let item = layerState.incidents.get(incident.id);
      if (!item) {
        item = { entities: [] };
        layerState.incidents.set(incident.id, item);
      }
      item.entities.forEach((entity) => incidentLayer.entities.remove(entity));
      item.entities = [];
      item.data = incident;

      const description = createDescriptionTable(incident.rows);
      const labelPosition = geometryLabelPosition(incident.geometry, incident);
      const labelEntity = incidentLayer.entities.add({
        id: `incident-${incident.id}-label`,
        position: Cesium.Cartesian3.fromDegrees(labelPosition.longitude, labelPosition.latitude, 0),
        billboard: {
          image: incident.markerImage,
          scale: incident.markerSize / 64,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          verticalOrigin: Cesium.VerticalOrigin.CENTER,
        },
        label: {
          text: incident.label,
          font: "12px IBM Plex Sans, sans-serif",
          fillColor: Cesium.Color.fromCssColorString("#eef4ff"),
          showBackground: true,
          backgroundColor: Cesium.Color.fromCssColorString("rgba(8,17,27,0.72)"),
          pixelOffset: new Cesium.Cartesian2(0, Math.round(incident.markerSize * 0.75)),
          scale: getEffectiveProfile() === "detail" ? 0.78 : 0.7,
          show: getEffectiveProfile() !== "performance",
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        description,
      });
      item.entities.push(labelEntity);

      if (incident.geometry?.type === "LineString") {
        const positions = incident.geometry.coordinates.flatMap(([longitude, latitude]) => [longitude, latitude, 0]);
        item.entities.push(
          incidentLayer.entities.add({
            id: `incident-${incident.id}-line`,
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArrayHeights(positions),
              width: Math.max(3, radius - 1),
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.22,
                color: Cesium.Color.fromCssColorString(style.color).withAlpha(0.9),
              }),
            },
            description,
          }),
        );
      } else if (incident.geometry?.type === "Polygon" || incident.geometry?.type === "MultiPolygon") {
        const polygons = incident.geometry.type === "Polygon" ? [incident.geometry.coordinates] : incident.geometry.coordinates;
        polygons.forEach((polygon, index) => {
          if (!polygon?.[0]?.length) {
            return;
          }
          item.entities.push(
            incidentLayer.entities.add({
              id: `incident-${incident.id}-polygon-${index}`,
              polygon: {
                hierarchy: Cesium.Cartesian3.fromDegreesArray(polygon[0].flat()),
                material: Cesium.Color.fromCssColorString(style.fill).withAlpha(0.2),
                outline: true,
                outlineColor: Cesium.Color.fromCssColorString(style.color).withAlpha(0.95),
                height: 0,
              },
              description,
            }),
          );
        });
      }
    },
    destroy() {
      viewer.destroy();
    },
  };
}

function createLeafletAdapter() {
  dom.mapContainer.classList.add("hidden");
  dom.fallbackMap.classList.remove("hidden");

  const map = L.map(dom.fallbackMap, {
    zoomControl: true,
    preferCanvas: true,
    worldCopyJump: true,
  }).setView([24, 8], 2);
  let baseLayer = getMapStyleDefinition(layerState.mapStyle).leaflet().addTo(map);

  const radarLayer = L.tileLayer.wms(NOAA_RADAR_WMS_URL, {
    layers: "3",
    format: "image/png",
    transparent: true,
    version: "1.3.0",
    opacity: 0.72,
    attribution: "NOAA radar base reflectivity",
  });
  const emodnetLayer = L.tileLayer.wms(EMODNET_ROUTE_DENSITY_WMS_URL, {
    layers: EMODNET_ROUTE_DENSITY_LAYER,
    format: "image/png",
    transparent: true,
    version: "1.3.0",
    opacity: 0.48,
    attribution: "EMODnet Human Activities / EMSA route density",
  });
  const flightLayer = L.layerGroup().addTo(map);
  const satelliteLayer = L.layerGroup().addTo(map);
  const maritimeLayer = L.layerGroup().addTo(map);
  const incidentLayer = L.layerGroup().addTo(map);
  const surfaceObservationLayer = L.layerGroup().addTo(map);
  const selectionLayer = L.layerGroup().addTo(map);

  const flightIcon = buildLeafletIcon(aircraftIcon, 18);
  const satelliteMarkerIcon = buildLeafletIcon(satelliteIcon, 18);
  const shipMarkerIcon = buildLeafletIcon(shipIcon, 18);
  const selectionPast = L.polyline([], {
    color: "#ffb86c",
    weight: 3,
    opacity: 0.9,
  }).addTo(selectionLayer);
  const selectionFuture = L.polyline([], {
    color: "#8ef0da",
    weight: 3,
    opacity: 0.95,
  }).addTo(selectionLayer);
  const selectionLabel = L.marker([0, 0], {
    interactive: false,
    icon: L.divIcon({
      className: "layer-icon",
      html: '<div class="selection-chip"></div>',
      iconSize: [160, 28],
      iconAnchor: [80, 24],
    }),
  }).addTo(selectionLayer);

  function updateSelectionLabel(position, text) {
    if (!position || !text) {
      selectionLabel.getElement()?.classList.add("hidden");
      return;
    }
    selectionLabel.setLatLng([position.latitude, position.longitude]);
    const chip = selectionLabel.getElement()?.querySelector(".selection-chip");
    if (chip) {
      chip.textContent = text;
    }
    selectionLabel.getElement()?.classList.remove("hidden");
  }

  function clearSelectionOverlays() {
    selectionPast.setLatLngs([]);
    selectionFuture.setLatLngs([]);
    updateSelectionLabel(null, "");
  }

  clearSelectionOverlays();

  map.on("click", () => {
    clearSelection();
  });

  function getViewBounds() {
    const bounds = map.getBounds();
    return {
      lamin: bounds.getSouth(),
      lomin: bounds.getWest(),
      lamax: bounds.getNorth(),
      lomax: bounds.getEast(),
    };
  }

  return {
    mode: "leaflet",
    getViewBounds,
    onViewChanged(handler) {
      map.on("moveend", handler);
      map.on("zoomend", handler);
    },
    resetView() {
      map.setView([24, 8], 2);
    },
    fitToBounds(bounds) {
      map.fitBounds([
        [bounds.lamin, bounds.lomin],
        [bounds.lamax, bounds.lomax],
      ], {
        padding: [30, 30],
        maxZoom: 9,
      });
    },
    applyQuality() {},
    setBaseStyle(style) {
      if (baseLayer) {
        map.removeLayer(baseLayer);
      }
      baseLayer = getMapStyleDefinition(style).leaflet();
      baseLayer.addTo(map);
    },
    setRadarVisible(visible) {
      if (visible) {
        radarLayer.addTo(map);
      } else {
        map.removeLayer(radarLayer);
      }
    },
    setEmodnetVisible(visible) {
      if (visible) {
        emodnetLayer.addTo(map);
      } else {
        map.removeLayer(emodnetLayer);
      }
    },
    refreshRadar() {
      if (map.hasLayer(radarLayer)) {
        radarLayer.redraw();
      }
    },
    refreshEmodnet() {
      if (map.hasLayer(emodnetLayer)) {
        emodnetLayer.redraw();
      }
    },
    clearSelectionTrajectory() {
      clearSelectionOverlays();
    },
    refreshSelectionState() {},
    focusIncident(incidentId) {
      const item = layerState.incidents.get(incidentId);
      if (!item?.data) {
        return;
      }

      if (item.data.bounds) {
        this.fitToBounds(item.data.bounds);
      }

      const preferredLayer =
        item.data.geometry?.type === "Polygon" || item.data.geometry?.type === "MultiPolygon" || item.data.geometry?.type === "LineString"
          ? item.layers[1] ?? item.layers[0]
          : item.layers[0];
      showIncidentDialog(item.data);
      if (preferredLayer?.bringToFront) {
        preferredLayer.bringToFront();
      }
    },
    showFlightSelection(item, history, projected) {
      selectionPast.setLatLngs(toLeafletLatLngs(history));
      selectionFuture.setLatLngs(toLeafletLatLngs([
        {
          latitude: item.flight.latitude,
          longitude: item.flight.longitude,
          height: item.flight.altitudeMeters,
        },
        ...projected,
      ]));
      updateSelectionLabel(item.flight, item.flight.label);
    },
    showSatelliteSelection(bundle, history, projected) {
      selectionPast.setLatLngs(toLeafletLatLngs(history));
      selectionFuture.setLatLngs(toLeafletLatLngs(projected));
      updateSelectionLabel(bundle.current, bundle.item.OBJECT_NAME);
    },
    clearFlights() {
      flightLayer.clearLayers();
      layerState.flights.clear();
      if (layerState.selection?.type === "flight") {
        clearSelection();
      }
    },
    upsertFlight(flight) {
      let item = layerState.flights.get(flight.icao24);
      if (!item) {
        item = {
          history: [],
          trackHistory: [],
          flight,
          marker: L.marker([flight.latitude, flight.longitude], { icon: flightIcon }).addTo(flightLayer),
          trail: L.polyline([], {
            color: "#f9a85b",
            weight: 2,
            opacity: 0.5,
          }).addTo(flightLayer),
          arc: L.polyline([], {
            color: "#ffd08a",
            weight: 2,
            opacity: 0.8,
          }).addTo(flightLayer),
        };
        item.marker.on("click", (event) => {
          L.DomEvent.stopPropagation(event);
          setSelection("flight", flight.icao24);
        });
        layerState.flights.set(flight.icao24, item);
      }
      item.flight = flight;
      clampHistory(item.history, [flight.latitude, flight.longitude], FLIGHT_VISIBLE_TRAIL_LIMIT);
      clampHistory(item.trackHistory, {
        latitude: flight.latitude,
        longitude: flight.longitude,
        height: flight.altitudeMeters,
      }, FLIGHT_HISTORY_LIMIT);
      item.marker.setLatLng([flight.latitude, flight.longitude]);
      setLeafletMarkerRotation(item.marker, Number(flight.heading ?? 0));
      item.marker.bindPopup(createPopupHtml(flight.rows));
      item.trail.setLatLngs(item.history);
      if (item.history.length > 1) {
        item.arc.setLatLngs(createArcLatLngs(item.history[0], item.history[item.history.length - 1], 20, 0.14));
      }
      if (layerState.selection?.type === "flight" && layerState.selection.id === flight.icao24) {
        this.showFlightSelection(item, item.trackHistory, projectFlightTrajectory(flight));
      }
    },
    removeMissingFlights(liveIds) {
      for (const [icao24, item] of layerState.flights.entries()) {
        if (!liveIds.has(icao24)) {
          flightLayer.removeLayer(item.marker);
          flightLayer.removeLayer(item.trail);
          flightLayer.removeLayer(item.arc);
          layerState.flights.delete(icao24);
          if (layerState.selection?.type === "flight" && layerState.selection.id === icao24) {
            clearSelection();
          }
        }
      }
    },
    clearSatellites() {
      satelliteLayer.clearLayers();
      layerState.satellites = [];
    },
    addSatelliteBundle(bundle, item, current, orbitPositions) {
      bundle.orbit = L.polyline(
        toLeafletLatLngs(orbitPositions),
        {
          color: "#79e0c7",
          weight: getEffectiveProfile() === "detail" ? 2 : 1,
          opacity: getEffectiveProfile() === "performance" ? 0 : 0.5,
        },
      ).addTo(satelliteLayer);

      bundle.entity = L.marker([current.latitude, current.longitude], { icon: satelliteMarkerIcon }).addTo(satelliteLayer);
      bundle.entity.on("click", (event) => {
        L.DomEvent.stopPropagation(event);
        setSelection("satellite", item.OBJECT_ID);
      });
      bundle.entity.bindPopup(createPopupHtml(bundle.rows));
      bundle.arc = L.polyline([], {
        color: "#c7fff0",
        weight: 2,
        opacity: 0.8,
      }).addTo(satelliteLayer);
    },
    updateSatellite(bundle, current, trailSamples) {
      bundle.current = current;
      bundle.entity.setLatLng([current.latitude, current.longitude]);
      const future = trailSamples[Math.min(trailSamples.length - 1, 6)];
      if (future) {
        bundle.arc.setLatLngs(
          createArcLatLngs(
            [current.latitude, current.longitude],
            [future.latitude, future.longitude],
            24,
            0.2,
          ),
        );
      }
      if (layerState.selection?.type === "satellite" && layerState.selection.id === String(bundle.item.OBJECT_ID)) {
        const { history, projected } = buildSatelliteSelectionRoutes(bundle);
        this.showSatelliteSelection(
          bundle,
          history,
          projected,
        );
      }
    },
    clearShips() {
      maritimeLayer.clearLayers();
      layerState.ships.clear();
    },
    removeMissingShips(liveIds) {
      for (const [mmsi, item] of layerState.ships.entries()) {
        if (!liveIds.has(mmsi)) {
          maritimeLayer.removeLayer(item.marker);
          maritimeLayer.removeLayer(item.trail);
          layerState.ships.delete(mmsi);
        }
      }
    },
    upsertShip(ship) {
      let item = layerState.ships.get(ship.mmsi);
      if (!item) {
        item = {
          history: [],
          marker: L.marker([ship.latitude, ship.longitude], { icon: shipMarkerIcon }).addTo(maritimeLayer),
          trail: L.polyline([], {
            color: "#79e0c7",
            weight: 2,
            opacity: 0.45,
          }).addTo(maritimeLayer),
        };
        layerState.ships.set(ship.mmsi, item);
      }
      item.ship = ship;
      clampHistory(item.history, [ship.latitude, ship.longitude], 24);
      item.marker.setLatLng([ship.latitude, ship.longitude]);
      item.marker.bindPopup(createPopupHtml(ship.rows));
      item.trail.setLatLngs(item.history);
    },
    clearIncidents() {
      incidentLayer.clearLayers();
      layerState.incidents.clear();
    },
    clearSurfaceObservations() {
      surfaceObservationLayer.clearLayers();
      layerState.surfaceObservations.clear();
    },
    removeMissingSurfaceObservations(liveIds) {
      for (const [observationId, item] of layerState.surfaceObservations.entries()) {
        if (!liveIds.has(observationId)) {
          surfaceObservationLayer.removeLayer(item.marker);
          layerState.surfaceObservations.delete(observationId);
        }
      }
    },
    upsertSurfaceObservation(observation) {
      let item = layerState.surfaceObservations.get(observation.id);
      if (!item) {
        item = {
          marker: L.marker([observation.latitude, observation.longitude], {
            icon: buildLeafletIcon(surfaceObservationIcon, 20),
          }).addTo(surfaceObservationLayer),
        };
        layerState.surfaceObservations.set(observation.id, item);
      }
      item.marker.setLatLng([observation.latitude, observation.longitude]);
      item.marker.bindPopup(createPopupHtml(observation.rows));
    },
    removeMissingIncidents(liveIds) {
      for (const [incidentId, item] of layerState.incidents.entries()) {
        if (!liveIds.has(incidentId)) {
          item.layers.forEach((layer) => incidentLayer.removeLayer(layer));
          layerState.incidents.delete(incidentId);
        }
      }
    },
    upsertIncident(incident) {
      const style = getIncidentStyle(incident);
      const radius = getIncidentRadius(incident);
      let item = layerState.incidents.get(incident.id);
      if (!item) {
        item = { layers: [] };
        layerState.incidents.set(incident.id, item);
      }
      item.layers.forEach((layer) => incidentLayer.removeLayer(layer));
      item.layers = [];
      item.data = incident;

      const labelPosition = geometryLabelPosition(incident.geometry, incident);
      const marker = L.marker([labelPosition.latitude, labelPosition.longitude], {
        icon: buildLeafletIcon(incident.markerImage, incident.markerSize),
      }).addTo(incidentLayer);
      bindIncidentPopupLayer(marker, incident, { focusBounds: Boolean(incident.bounds) });
      item.layers.push(marker);

      if (incident.geometry?.type === "LineString") {
        const line = L.polyline(geometryToLeafletLatLngs(incident.geometry), {
          color: style.color,
          weight: Math.max(3, radius - 2),
          opacity: 0.9,
        }).addTo(incidentLayer);
        bindIncidentPopupLayer(line, incident, { focusBounds: Boolean(incident.bounds) });
        item.layers.push(line);
      } else if (incident.geometry?.type === "Polygon") {
        const polygon = L.polygon(geometryToLeafletLatLngs(incident.geometry), {
          color: style.color,
          weight: 2,
          fillColor: style.fill,
          fillOpacity: 0.18,
        }).addTo(incidentLayer);
        bindIncidentPopupLayer(polygon, incident, { focusBounds: Boolean(incident.bounds) });
        item.layers.push(polygon);
      } else if (incident.geometry?.type === "MultiPolygon") {
        geometryToLeafletLatLngs(incident.geometry).forEach((polygonLatLngs) => {
          const polygon = L.polygon(polygonLatLngs, {
            color: style.color,
            weight: 2,
            fillColor: style.fill,
            fillOpacity: 0.18,
          }).addTo(incidentLayer);
          bindIncidentPopupLayer(polygon, incident, { focusBounds: Boolean(incident.bounds) });
          item.layers.push(polygon);
        });
      }
    },
    destroy() {
      map.remove();
    },
  };
}

function detectMapAdapter() {
  const requestedMode = new URLSearchParams(window.location.search).get("mode");
  if (requestedMode === "globe") {
    try {
      return createCesiumAdapter();
    } catch {
      setWarning("3D globe failed to initialize. Running in 2D compatibility mode instead.");
      return createLeafletAdapter();
    }
  }

  setWarning("2D compatibility mode is the default on this machine to avoid DRI3 and framebuffer rendering issues.");
  return createLeafletAdapter();
}

function updateBoundsLabel(bounds) {
  dom.bboxChip.textContent = `${bounds.lamin.toFixed(1)} to ${bounds.lamax.toFixed(1)} lat`;
}

function tokenizeSearchQuery(value) {
  return uniqueText(
    compactText(value)
      .toLowerCase()
      .split(/[^a-z0-9]+/u)
      .filter((token) => token.length >= 2),
  );
}

function createEntityFocusBounds(latitude, longitude, latSpan = 0.7, lonSpan = 0.9) {
  return clampBounds({
    lamin: Number(latitude) - latSpan / 2,
    lamax: Number(latitude) + latSpan / 2,
    lomin: Number(longitude) - lonSpan / 2,
    lomax: Number(longitude) + lonSpan / 2,
  });
}

function buildSearchFields(values) {
  const normalized = uniqueText(values);
  return {
    values: normalized,
    combined: normalized.join(" ").toLowerCase(),
    tokens: tokenizeSearchQuery(normalized.join(" ")),
  };
}

function scoreSearchFields(query, fields) {
  if (!query || !fields?.combined) {
    return 0;
  }

  const normalizedQuery = compactText(query).toLowerCase();
  const queryTokens = tokenizeSearchQuery(query);
  if (!normalizedQuery && !queryTokens.length) {
    return 0;
  }

  let score = 0;
  for (const value of fields.values) {
    const candidate = value.toLowerCase();
    if (candidate === normalizedQuery) {
      score = Math.max(score, 160);
      continue;
    }
    if (candidate.startsWith(normalizedQuery)) {
      score = Math.max(score, 120);
      continue;
    }
    if (candidate.includes(normalizedQuery)) {
      score = Math.max(score, 90);
    }
  }

  const sharedTokens = intersectCount(queryTokens, fields.tokens);
  if (sharedTokens > 0) {
    score += sharedTokens * 18;
    if (sharedTokens === queryTokens.length && queryTokens.length > 1) {
      score += 26;
    }
  }

  return score;
}

function focusFlightMatch(icao24) {
  const item = layerState.flights.get(icao24);
  if (!item?.flight) {
    return false;
  }

  const bounds = createEntityFocusBounds(item.flight.latitude, item.flight.longitude, 0.8, 1.1);
  mapAdapter.fitToBounds(bounds);
  updateBoundsLabel(bounds);
  setSelection("flight", icao24);
  item.marker?.openPopup?.();
  return true;
}

function focusShipMatch(mmsi) {
  const item = layerState.ships.get(mmsi);
  if (!item?.ship) {
    return false;
  }

  const bounds = createEntityFocusBounds(item.ship.latitude, item.ship.longitude, 0.8, 1.1);
  mapAdapter.fitToBounds(bounds);
  updateBoundsLabel(bounds);
  item.marker?.openPopup?.();
  return true;
}

function findKeywordMatch(query) {
  const matches = [];

  for (const [icao24, item] of layerState.flights.entries()) {
    const flight = item?.flight;
    if (!flight) {
      continue;
    }

    const fields = buildSearchFields([
      flight.callsign,
      flight.icao24,
      flight.originCountry,
      flight.label,
      ...(Array.isArray(flight.rows) ? flight.rows.flat() : []),
    ]);
    const score = scoreSearchFields(query, fields);
    if (!score) {
      continue;
    }

    matches.push({
      score: score + 24,
      type: "flight",
      id: icao24,
      label: flight.label || flight.icao24,
      description: flight.originCountry ? `${flight.label || flight.icao24} from ${flight.originCountry}` : (flight.label || flight.icao24),
    });
  }

  for (const [mmsi, item] of layerState.ships.entries()) {
    const ship = item?.ship;
    if (!ship) {
      continue;
    }

    const fields = buildSearchFields([
      ship.vesselName,
      ship.mmsi,
      ...(Array.isArray(ship.rows) ? ship.rows.flat() : []),
    ]);
    const score = scoreSearchFields(query, fields);
    if (!score) {
      continue;
    }

    matches.push({
      score: score + 16,
      type: "ship",
      id: mmsi,
      label: ship.vesselName || `MMSI ${mmsi}`,
      description: ship.vesselName || `MMSI ${mmsi}`,
    });
  }

  for (const [incidentId, item] of layerState.incidents.entries()) {
    const incident = item?.data;
    if (!incident) {
      continue;
    }

    const fields = buildSearchFields([
      incident.label,
      incident.feed?.title,
      incident.feed?.kicker,
      incident.feed?.summary,
      incident.feed?.content,
      incident.kind,
      incident.subkind,
      incident.incidentFamily,
      ...(incident.hazardTags ?? []),
      ...(incident.feed?.tags ?? []),
      ...(Array.isArray(incident.rows) ? incident.rows.flat() : []),
    ]);
    const score = scoreSearchFields(query, fields);
    if (!score) {
      continue;
    }

    matches.push({
      score: score + 12 + normalizeSeverityLevel(incident.normalizedSeverity) * 3,
      type: "incident",
      id: incidentId,
      label: incident.feed?.title || incident.label || incidentId,
      description: incident.feed?.kicker || INCIDENT_STYLE[getIncidentKind(incident)]?.label || "Incident",
    });
  }

  return matches.sort((left, right) => right.score - left.score)[0] ?? null;
}

async function searchLocation() {
  const query = dom.locationSearch.value.trim();
  if (!query || layerState.locationSearchInFlight) {
    return;
  }

  const requestContext = beginRequest("search");
  layerState.locationSearchInFlight = true;
  dom.locationSearchButton.disabled = true;
  dom.locationSearchStatus.textContent = `Searching for ${query}...`;

  try {
    const keywordMatch = findKeywordMatch(query);
    if (keywordMatch) {
      let focused = false;
      if (keywordMatch.type === "flight") {
        focused = focusFlightMatch(keywordMatch.id);
      } else if (keywordMatch.type === "ship") {
        focused = focusShipMatch(keywordMatch.id);
      } else if (keywordMatch.type === "incident") {
        focusIncident(keywordMatch.id, { collapseOnMobile: false });
        focused = true;
      }

      if (!focused) {
        throw new Error(`Found a ${keywordMatch.type} match for "${query}", but could not focus it on the map`);
      }

      const resultLabel = keywordMatch.type === "ship" ? "vessel" : keywordMatch.type;
      layerState.searchStatusMessage = `Matched ${resultLabel}: ${keywordMatch.label}`;
      dom.locationSearchStatus.textContent = layerState.searchStatusMessage;
      setStatus("search", "Keyword match", keywordMatch.description, "ok");
      return;
    }

    const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, { signal: requestContext.signal });
    const payload = await response.json();
    requestContext.throwIfStale();
    if (!response.ok || payload.error) {
      throw new Error(payload.detail || payload.error || "Location search failed");
    }

    const result = payload.results?.[0];
    if (!result) {
      throw new Error(`No location matched "${query}"`);
    }

    layerState.searchStatusMessage = "";
    const bounds = expandFocusBounds(result.bounds, Number(result.latitude), Number(result.longitude));
    setFocusArea(result.name, bounds);
    mapAdapter.fitToBounds(bounds);
    updateBoundsLabel(bounds);
    dom.locationSearch.value = result.name;
    await refreshAll();
  } catch (error) {
    if (isAbortError(error)) {
      return;
    }
    layerState.searchStatusMessage = error.message;
    dom.locationSearchStatus.textContent = error.message;
    setStatus("search", "Location search error", error.message, "error");
  } finally {
    const stillCurrent = requestContext.isCurrent();
    requestContext.finish();
    if (stillCurrent) {
      layerState.locationSearchInFlight = false;
      dom.locationSearchButton.disabled = false;
      updateSearchScopeUi();
    }
  }
}

function parseFlightState(state) {
  const [
    icao24,
    callsign,
    originCountry,
    timePosition,
    lastContact,
    longitude,
    latitude,
    baroAltitude,
    onGround,
    velocity,
    trueTrack,
    verticalRate,
    ,
    geoAltitude,
    squawk,
    ,
    positionSource,
    category,
  ] = state;

  if (longitude == null || latitude == null) {
    return null;
  }

  const label = (callsign || icao24).trim();
  const altitudeMeters = geoAltitude ?? baroAltitude ?? 0;
  const flight = {
    icao24,
    callsign: label,
    originCountry,
    latitude,
    longitude,
    altitudeMeters,
    velocity,
    heading: trueTrack,
    verticalRate,
    label,
    rows: [
      ["Callsign", label || "n/a"],
      ["ICAO24", icao24],
      ["Origin", originCountry],
      ["Altitude", `${Math.round(altitudeMeters * 3.28084).toLocaleString()} ft`],
      ["Velocity", velocity ? `${Math.round(velocity * 1.94384)} kt` : "n/a"],
      ["Heading", trueTrack != null ? `${Math.round(trueTrack)}°` : "n/a"],
      ["Vertical rate", verticalRate != null ? `${Math.round(verticalRate * 196.85)} ft/min` : "n/a"],
      ["On ground", onGround ? "yes" : "no"],
      ["Squawk", squawk ?? "n/a"],
      ["Position source", positionSource ?? "n/a"],
      ["Category", category ?? "n/a"],
      ["Last contact", lastContact ? new Date(lastContact * 1000).toISOString() : "n/a"],
      ["Time position", timePosition ? new Date(timePosition * 1000).toISOString() : "n/a"],
    ],
  };
  flight.isMilitary = isMilitaryFlight(flight);
  return flight;
}

async function refreshFlights() {
  if (!dom.flightsToggle.checked) {
    return;
  }

  const requestContext = beginRequest("flights");
  layerState.flightRefreshInFlight = true;
  setRefreshState("Flights");

  try {
    const bounds = getActiveBounds();
    updateBoundsLabel(bounds);
    const response = await fetch(`/api/flights?${buildQuery(bounds)}`, { signal: requestContext.signal });
    const payload = await response.json();
    requestContext.throwIfStale();
    if (!response.ok || payload.error) {
      throw new Error(payload.detail || payload.error || "Flight feed error");
    }

    const liveIds = new Set();
    for (const state of payload.data.states ?? []) {
      const flight = parseFlightState(state);
      if (!flight) {
        continue;
      }
      if (dom.militaryFilter.checked && !flight.isMilitary) {
        continue;
      }
      liveIds.add(flight.icao24);
      mapAdapter.upsertFlight(flight);
    }

    requestContext.throwIfStale();
    mapAdapter.removeMissingFlights(liveIds);
    layerState.lastFlightRefreshAt = new Date();
    dom.flightMetric.textContent = layerState.flights.size.toLocaleString();
    setStatus(
      "flights",
      "Flight layer active",
      `${layerState.flights.size} aircraft from ${payload.authenticated ? "authenticated" : "anonymous"} OpenSky access.`,
      "ok",
    );
  } catch (error) {
    if (!isAbortError(error)) {
      throw error;
    }
  } finally {
    if (requestContext.isCurrent()) {
      layerState.flightRefreshInFlight = false;
    }
    requestContext.finish();
    setRefreshState("Idle");
  }
}

function satRecToPosition(satrec, time) {
  const gmst = satellite.gstime(time);
  const positionAndVelocity = satellite.propagate(satrec, time);
  const positionEci = positionAndVelocity.position;
  if (!positionEci) {
    return null;
  }

  const geo = satellite.eciToGeodetic(positionEci, gmst);
  return {
    longitude: radiansToDegrees(geo.longitude),
    latitude: radiansToDegrees(geo.latitude),
    height: Math.max(0, geo.height * 1000),
  };
}

function makeOrbitSamples(satrec, start, count, stepSeconds) {
  const samples = [];
  for (let i = 0; i < count; i += 1) {
    const instant = new Date(start.getTime() + i * stepSeconds * 1000);
    const position = satRecToPosition(satrec, instant);
    if (position) {
      samples.push(position);
    }
  }
  return samples;
}

function buildSatelliteBundle(item) {
  if (!item.TLE_LINE1 || !item.TLE_LINE2) {
    return null;
  }

  const satrec = satellite.twoline2satrec(item.TLE_LINE1, item.TLE_LINE2);
  if (!satrec || satrec.error) {
    return null;
  }

  const now = new Date();
  const current = satRecToPosition(satrec, now);
  if (!current) {
    return null;
  }

  return {
    item,
    satrec,
    isMilitary: isMilitarySatelliteName(item.OBJECT_NAME),
    rows: [
      ["Object", item.OBJECT_NAME],
      ["NORAD", item.NORAD_CAT_ID],
      ["Object ID", item.OBJECT_ID],
      ["Epoch", item.EPOCH],
      ["Mean motion", item.MEAN_MOTION],
      ["Inclination", item.INCLINATION],
      ["Eccentricity", item.ECCENTRICITY],
    ],
    current,
  };
}

async function reloadSatellites() {
  if (layerState.satelliteRefreshInFlight) {
    return;
  }

  layerState.satelliteRefreshInFlight = true;
  setRefreshState("Satellites");
  mapAdapter.clearSatellites();

  try {
    if (!dom.satellitesToggle.checked) {
      dom.satMetric.textContent = "0";
      dom.satCount.textContent = "0";
      if (layerState.selection?.type === "satellite") {
        clearSelection();
      }
      return;
    }

    const group = dom.satelliteGroup.value;
    const limit = Number(dom.satelliteLimit.value);
    const bounds = getActiveBounds();
    updateBoundsLabel(bounds);
    const response = await fetch(`/api/satellites?group=${encodeURIComponent(group)}&limit=${limit}`);
    const payload = await response.json();
    if (!response.ok || payload.error) {
      throw new Error(payload.detail || payload.error || "Satellite feed error");
    }

    const orbitCount = getEffectiveProfile() === "performance" ? 24 : 96;
    const orbitStep = getEffectiveProfile() === "detail" ? 60 : 90;
    const trailCount = getEffectiveProfile() === "performance" ? 0 : 12;
    layerState.satellites = payload.items
      .map((item) => {
        const bundle = buildSatelliteBundle(item);
        if (!bundle) {
          return null;
        }
        if (dom.militaryFilter.checked && !bundle.isMilitary) {
          return null;
        }
        if (!isPointWithinBounds(bundle.current, bounds)) {
          return null;
        }

        const orbitPositions = makeOrbitSamples(bundle.satrec, new Date(), orbitCount, orbitStep);
        const trailSamples = makeOrbitSamples(bundle.satrec, new Date(), trailCount, 45);
        mapAdapter.addSatelliteBundle(bundle, item, bundle.current, orbitPositions, trailSamples);
        return bundle;
      })
      .filter(Boolean);

    dom.satMetric.textContent = layerState.satellites.length.toLocaleString();
    dom.satCount.textContent = layerState.satellites.length.toLocaleString();
    setStatus(
      "satellites",
      "Satellite layer active",
      `${layerState.satellites.length} propagated objects from CelesTrak ${payload.group}.`,
      "ok",
    );
    syncSelectionTrajectory();
  } finally {
    layerState.satelliteRefreshInFlight = false;
    setRefreshState("Idle");
  }
}

function updateSatellites() {
  if (!dom.satellitesToggle.checked) {
    return;
  }

  const trailCount = getEffectiveProfile() === "performance" ? 0 : 12;
  const now = new Date();
  for (const bundle of layerState.satellites) {
    const current = satRecToPosition(bundle.satrec, now);
    if (!current) {
      continue;
    }
    const trailSamples = makeOrbitSamples(bundle.satrec, now, trailCount, 45);
    mapAdapter.updateSatellite(bundle, current, trailSamples);
  }
}

function parseShipMessage(payload) {
  if (!payload?.mmsi || payload.longitude == null || payload.latitude == null) {
    return null;
  }
  const metadata = payload.metadata ?? {};
  const mmsi = String(payload.mmsi);

  return {
    mmsi,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    cog: Number(payload.cog ?? payload.heading ?? 0),
    sog: Number(payload.sog ?? 0),
    vesselName: metadata.name || `MMSI ${mmsi}`,
    rows: [
      ["Vessel", metadata.name || `MMSI ${mmsi}`],
      ["MMSI", mmsi],
      ["Source", payload.source ?? "n/a"],
      ["Call sign", metadata.callSign ?? "n/a"],
      ["Destination", metadata.destination ?? "n/a"],
      ["COG", payload.cog != null ? `${Math.round(Number(payload.cog))}°` : "n/a"],
      ["SOG", payload.sog != null ? `${Number(payload.sog).toFixed(1)} kt` : "n/a"],
      ["Type", metadata.type ?? "n/a"],
      ["Nav status", payload.navStatus ?? "n/a"],
      ["Updated", payload.timestamp ? new Date(payload.timestamp).toISOString() : new Date().toISOString()],
    ],
  };
}

function formatEventTimestamp(value) {
  if (!value) {
    return "n/a";
  }
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : "n/a";
}

function formatTone(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric.toFixed(2) : "n/a";
}

const SEVERITY_LABELS = ["Info", "Minor", "Moderate", "Major", "Severe", "Critical"];

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function compactText(value) {
  return String(value ?? "").replace(/<[^>]+>/gu, " ").replace(/\s+/gu, " ").trim();
}

function clampText(value, limit = 220) {
  const text = compactText(value);
  if (!text) {
    return "";
  }
  return text.length <= limit ? text : `${text.slice(0, Math.max(0, limit - 1)).trimEnd()}…`;
}

function uniqueText(values) {
  return [...new Set((Array.isArray(values) ? values : []).map((value) => compactText(value)).filter(Boolean))];
}

function uniqueBy(values, getKey) {
  const items = [];
  const seen = new Set();
  for (const value of Array.isArray(values) ? values : []) {
    const key = getKey(value);
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    items.push(value);
  }
  return items;
}

function normalizeIdentifier(value) {
  return compactText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

function tokenizeIncidentText(value) {
  return uniqueText(
    compactText(value)
      .toLowerCase()
      .split(/[^a-z0-9]+/u)
      .filter((token) => token.length >= 3),
  );
}

function intersectCount(left, right) {
  const rightSet = new Set(Array.isArray(right) ? right : []);
  return (Array.isArray(left) ? left : []).filter((value) => rightSet.has(value)).length;
}

function boundsArea(bounds) {
  if (!bounds) {
    return 0;
  }
  return Math.max(0, bounds.lamax - bounds.lamin) * Math.max(0, bounds.lomax - bounds.lomin);
}

function getBoundsIntersection(left, right) {
  if (!left || !right) {
    return null;
  }

  const lamin = Math.max(left.lamin, right.lamin);
  const lamax = Math.min(left.lamax, right.lamax);
  const lomin = Math.max(left.lomin, right.lomin);
  const lomax = Math.min(left.lomax, right.lomax);
  if (lamax < lamin || lomax < lomin) {
    return null;
  }
  return { lamin, lamax, lomin, lomax };
}

function getUnionBounds(items) {
  const boundsList = (Array.isArray(items) ? items : []).map((item) => item?.bounds).filter(Boolean);
  if (!boundsList.length) {
    return null;
  }
  return boundsList.reduce(
    (acc, bounds) => ({
      lamin: Math.min(acc.lamin, bounds.lamin),
      lamax: Math.max(acc.lamax, bounds.lamax),
      lomin: Math.min(acc.lomin, bounds.lomin),
      lomax: Math.max(acc.lomax, bounds.lomax),
    }),
    { ...boundsList[0] },
  );
}

function getTimeWindow(item) {
  const candidates = [
    [item.validFrom, item.validTo],
    [item.observedAt, item.observedAt],
    [item.occurredAt, item.updatedAt],
    [item.feed?.timestamp, item.feed?.timestamp],
  ];

  for (const [rawStart, rawEnd] of candidates) {
    const start = Date.parse(rawStart);
    const end = Date.parse(rawEnd);
    if (Number.isFinite(start) || Number.isFinite(end)) {
      const safeStart = Number.isFinite(start) ? start : end;
      const safeEnd = Number.isFinite(end) ? end : start;
      return {
        start: Math.min(safeStart, safeEnd),
        end: Math.max(safeStart, safeEnd),
      };
    }
  }

  return null;
}

function getTimeGapMs(left, right) {
  const a = getTimeWindow(left);
  const b = getTimeWindow(right);
  if (!a || !b) {
    return Number.POSITIVE_INFINITY;
  }
  if (a.end >= b.start && b.end >= a.start) {
    return 0;
  }
  return Math.max(b.start - a.end, a.start - b.end, 0);
}

function normalizeSeverityLevel(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.max(0, Math.min(5, Math.round(numeric))) : 0;
}

function getSeverityLabel(value) {
  return SEVERITY_LABELS[normalizeSeverityLevel(value)] ?? SEVERITY_LABELS[0];
}

function normalizeConfidenceValue(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.max(0, Math.min(1, numeric)) : 0;
}

function mapTextSeverity(value) {
  switch (String(value ?? "").trim().toLowerCase()) {
    case "extreme":
      return 5;
    case "severe":
    case "red":
      return 4;
    case "moderate":
    case "orange":
      return 3;
    case "minor":
    case "yellow":
      return 2;
    case "watch":
      return 2;
    case "warning":
      return 3;
    case "advisory":
      return 1;
    case "green":
    case "information":
    case "info":
      return 0;
    default:
      return null;
  }
}

function scoreEarthquakeSeverity(item) {
  const alertSeverity = mapTextSeverity(item.alert);
  if (alertSeverity != null) {
    return Math.max(1, alertSeverity);
  }

  const magnitude = Number(item.magnitude ?? 0);
  if (magnitude >= 7.5) {
    return 5;
  }
  if (magnitude >= 6.5) {
    return 4;
  }
  if (magnitude >= 5.5) {
    return 3;
  }
  if (magnitude >= 4.5) {
    return 2;
  }
  if (magnitude >= 3) {
    return 1;
  }
  return 0;
}

function scoreAirQualitySeverity(item) {
  const aqi = Number(item.aqi ?? 0);
  if (aqi >= 301) {
    return 5;
  }
  if (aqi >= 201) {
    return 4;
  }
  if (aqi >= 151) {
    return 3;
  }
  if (aqi >= 101) {
    return 2;
  }
  if (aqi >= 51) {
    return 1;
  }
  return 0;
}

function scoreAlertSeverity(item) {
  const severity = mapTextSeverity(item.severity);
  const urgency = String(item.urgency ?? "").trim().toLowerCase();
  const certainty = String(item.certainty ?? "").trim().toLowerCase();
  let level = severity ?? 2;
  if (urgency === "immediate" || urgency === "expected") {
    level += 1;
  }
  if (certainty === "observed" || certainty === "likely") {
    level += 1;
  }
  return normalizeSeverityLevel(level);
}

function scoreTrafficSeverity(item) {
  const text = compactText([item.label, item.feed?.summary, item.feed?.content, ...(item.feed?.tags ?? [])].join(" ")).toLowerCase();
  if (/fatal|life-threatening|evacuation|bridge.*closed|road.*closed|closure|closed|blocked/i.test(text)) {
    return 4;
  }
  if (/hazmat|crash|collision|fire|flood|major|severe/i.test(text)) {
    return 3;
  }
  if (/roadwork|roadworks|lane|outage|restriction|delay/i.test(text)) {
    return 2;
  }
  return 1;
}

function scoreAviationSeverity(kind, item) {
  const text = compactText([item.label, item.feed?.summary, item.feed?.content, ...(item.feed?.tags ?? [])].join(" ")).toLowerCase();
  if (kind === "sigmet") {
    return /severe|turbulence|icing|convective|thunderstorm|volcanic/i.test(text) ? 4 : 3;
  }
  if (kind === "gairmet") {
    return /mountain obscuration|icing|turbulence|strong/i.test(text) ? 3 : 2;
  }
  if (kind === "pirep") {
    return /severe|icing|turbulence|llws/i.test(text) ? 3 : 1;
  }
  if (kind === "metar") {
    if (/lifr/i.test(text)) {
      return 2;
    }
    if (/ifr/i.test(text)) {
      return 1;
    }
    return 0;
  }
  return 0;
}

function inferIncidentSeverity(item) {
  const kind = getIncidentKind(item);
  if (kind === "earthquake") {
    return scoreEarthquakeSeverity(item);
  }
  if (kind === "airQuality") {
    return scoreAirQualitySeverity(item);
  }
  if (kind === "nwsAlert" || kind === "cap") {
    return scoreAlertSeverity(item);
  }
  if (kind === "traffic") {
    return scoreTrafficSeverity(item);
  }
  if (kind === "hurricane") {
    return item.geometry?.type === "LineString" ? 4 : 3;
  }
  if (kind === "wildfire") {
    const frp = Number(item.frp ?? 0);
    const confidence = String(item.confidence ?? "").toLowerCase();
    if (frp >= 100 || confidence === "high" || confidence === "h") {
      return 4;
    }
    if (frp >= 20 || confidence === "nominal" || confidence === "n") {
      return 3;
    }
    return 2;
  }
  if (kind === "storm") {
    return 3;
  }
  if (kind === "volcano") {
    return 4;
  }
  if (kind === "waterGauge") {
    return 1;
  }
  if (kind === "gdelt") {
    return 1;
  }
  if (kind === "metar" || kind === "taf" || kind === "sigmet" || kind === "gairmet" || kind === "pirep") {
    return scoreAviationSeverity(kind, item);
  }
  return 1;
}

function inferIncidentConfidence(item) {
  const kind = getIncidentKind(item);
  if (kind === "nwsAlert" || kind === "cap") {
    const certainty = String(item.certainty ?? "").trim().toLowerCase();
    if (certainty === "observed") {
      return 0.95;
    }
    if (certainty === "likely") {
      return 0.85;
    }
    if (certainty === "possible") {
      return 0.65;
    }
    return 0.75;
  }
  if (kind === "earthquake") {
    return item.alert ? 0.95 : 0.85;
  }
  if (kind === "wildfire") {
    const confidence = String(item.confidence ?? "").toLowerCase();
    if (confidence === "high" || confidence === "h") {
      return 0.9;
    }
    if (confidence === "nominal" || confidence === "n") {
      return 0.75;
    }
    return 0.6;
  }
  if (kind === "gdelt") {
    return 0.35;
  }
  if (kind === "traffic") {
    return 0.8;
  }
  if (kind === "metar" || kind === "taf" || kind === "sigmet" || kind === "gairmet" || kind === "pirep") {
    return 0.85;
  }
  if (kind === "airQuality" || kind === "waterGauge") {
    return 0.8;
  }
  return 0.7;
}

function inferIncidentSourceType(item) {
  const kind = getIncidentKind(item);
  if (kind === "nwsAlert" || kind === "cap" || kind === "earthquake") {
    return "authoritative";
  }
  if (kind === "airQuality" || kind === "waterGauge" || kind === "wildfire") {
    return "sensor";
  }
  if (kind === "traffic" || kind === "metar" || kind === "taf" || kind === "sigmet" || kind === "gairmet" || kind === "pirep" || kind === "hurricane") {
    return "operational";
  }
  if (kind === "gdelt") {
    return "news";
  }
  return "derived";
}

const INCIDENT_FAMILY_COMPATIBILITY = new Map([
  ["aviation_weather_hazard", ["severe_weather_system"]],
  ["severe_weather_system", ["aviation_weather_hazard", "flood_hydrology"]],
  ["flood_hydrology", ["severe_weather_system", "surface_transport_disruption"]],
  ["wildfire_smoke", ["air_quality_hazard"]],
  ["air_quality_hazard", ["wildfire_smoke"]],
  ["surface_transport_disruption", ["flood_hydrology", "severe_weather_system"]],
]);

function inferIncidentFamily(item) {
  const kind = getIncidentKind(item);
  const hazardTags = inferHazardTags(item);
  if (kind === "earthquake") {
    return "seismic_event";
  }
  if (kind === "traffic") {
    return hazardTags.includes("flood") || hazardTags.includes("storm") ? "flood_hydrology" : "surface_transport_disruption";
  }
  if (kind === "waterGauge") {
    return "flood_hydrology";
  }
  if (kind === "wildfire" || hazardTags.includes("wildfire") || hazardTags.includes("smoke")) {
    return "wildfire_smoke";
  }
  if (kind === "airQuality") {
    return hazardTags.includes("smoke") ? "wildfire_smoke" : "air_quality_hazard";
  }
  if (kind === "hurricane" || kind === "storm") {
    return "severe_weather_system";
  }
  if (kind === "metar" || kind === "taf" || kind === "sigmet" || kind === "gairmet" || kind === "pirep") {
    return "aviation_weather_hazard";
  }
  if (kind === "nwsAlert" || kind === "cap") {
    if (hazardTags.includes("flood")) {
      return "flood_hydrology";
    }
    if (hazardTags.some((tag) => ["turbulence", "icing", "wind", "visibility", "convective", "thunderstorm"].includes(tag))) {
      return "aviation_weather_hazard";
    }
    return "severe_weather_system";
  }
  if (kind === "volcano") {
    return "volcanic_event";
  }
  if (kind === "violentCrime" || kind === "terror" || kind === "criticalIncident" || kind === "conflict" || kind === "gdelt") {
    return "public_safety_incident";
  }
  return kind;
}

function inferHazardTags(item) {
  const kind = getIncidentKind(item);
  const seed = [
    kind,
    item.subkind,
    item.alertType,
    item.trackType,
    item.feed?.title,
    item.feed?.kicker,
    item.feed?.summary,
    item.feed?.content,
    ...(Array.isArray(item.feed?.tags) ? item.feed.tags : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const tags = [];
  const keywordMap = [
    ["turbulence", /turbulence|llws|wind shear/u],
    ["icing", /icing|freezing/u],
    ["visibility", /visibility|ifr|lifr|fog|smoke|ash|obscuration/u],
    ["wind", /wind|gust|gale/u],
    ["convective", /convective|thunderstorm|lightning|hail/u],
    ["thunderstorm", /thunderstorm|storm cell|squall/u],
    ["flood", /flood|inundation|river|stage|water level/u],
    ["wildfire", /wildfire|fire|hotspot/u],
    ["smoke", /smoke|pm2\.5|pm10|ozone|air quality/u],
    ["earthquake", /earthquake|seismic|tsunami/u],
    ["volcano", /volcano|ash plume|eruption/u],
    ["road_closure", /closure|closed|blocked|roadwork|roadworks|restriction/u],
    ["crash", /crash|collision|derailment/u],
    ["hazmat", /hazmat|chemical|spill/u],
    ["violence", /shooting|stabbing|hostage|terror|explosion|attack/u],
  ];

  keywordMap.forEach(([tag, pattern]) => {
    if (pattern.test(seed)) {
      tags.push(tag);
    }
  });

  if (kind === "hurricane" || kind === "storm" || kind === "nwsAlert" || kind === "cap") {
    tags.push("storm");
  }
  if (kind === "metar" || kind === "taf" || kind === "sigmet" || kind === "gairmet" || kind === "pirep") {
    tags.push("aviation");
  }
  return uniqueText(tags);
}

function inferIncidentSubkind(item) {
  const kind = getIncidentKind(item);
  switch (kind) {
    case "nwsAlert":
    case "cap":
      return "alert";
    case "waterGauge":
      return "flood";
    default:
      return kind;
  }
}

function getIncidentTimestampValue(item) {
  const candidates = [item.updatedAt, item.occurredAt, item.feed?.timestamp];
  for (const candidate of candidates) {
    const timestamp = Date.parse(candidate);
    if (Number.isFinite(timestamp)) {
      return timestamp;
    }
  }
  return 0;
}

function getIncidentCorrelationKey(item) {
  const kind = getIncidentKind(item);
  const title = item.feed?.title ?? item.label;
  const kicker = item.feed?.kicker ?? "";
  const tags = Array.isArray(item.feed?.tags) ? item.feed.tags : [];
  if (kind === "earthquake") {
    return item.id;
  }
  if (kind === "traffic") {
    return normalizeIdentifier(`${kicker} ${title}`);
  }
  if (kind === "nwsAlert" || kind === "cap") {
    return normalizeIdentifier(`${tags[0] ?? kicker ?? title} ${title}`);
  }
  if (kind === "hurricane") {
    return normalizeIdentifier(kicker || title);
  }
  if (kind === "airQuality" || kind === "waterGauge" || kind === "metar" || kind === "taf" || kind === "pirep") {
    return normalizeIdentifier(kicker || title);
  }
  return normalizeIdentifier(title || kicker || item.id);
}

function getSourcePriority(sourceType) {
  switch (sourceType) {
    case "authoritative":
      return 4;
    case "sensor":
      return 3;
    case "operational":
      return 2;
    case "derived":
      return 1;
    case "news":
      return 0;
    default:
      return 0;
  }
}

function haversineKm(left, right) {
  const lat1 = Number(left?.latitude);
  const lon1 = Number(left?.longitude);
  const lat2 = Number(right?.latitude);
  const lon2 = Number(right?.longitude);
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) {
    return Number.POSITIVE_INFINITY;
  }

  const toRadians = (value) => (value * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getIncidentMergeRadiusKm(item) {
  switch (item.subkind ?? getIncidentSubkind(item)) {
    case "earthquake":
      return 0;
    case "traffic":
      return 8;
    case "alert":
      return 30;
    case "wildfire":
      return 25;
    case "storm":
    case "hurricane":
      return 60;
    case "gdelt":
      return 20;
    default:
      return 12;
  }
}

function getIncidentMergeWindowMs(item) {
  switch (item.subkind ?? getIncidentSubkind(item)) {
    case "earthquake":
      return 0;
    case "traffic":
      return 6 * 60 * 60 * 1000;
    case "alert":
      return 12 * 60 * 60 * 1000;
    case "wildfire":
    case "storm":
    case "hurricane":
      return 24 * 60 * 60 * 1000;
    case "gdelt":
      return 4 * 60 * 60 * 1000;
    default:
      return 12 * 60 * 60 * 1000;
  }
}

function compareIncidentPriority(left, right) {
  const severityDelta = normalizeSeverityLevel(right.normalizedSeverity) - normalizeSeverityLevel(left.normalizedSeverity);
  if (severityDelta !== 0) {
    return severityDelta;
  }
  const sourceDelta = getSourcePriority(right.sourceType) - getSourcePriority(left.sourceType);
  if (sourceDelta !== 0) {
    return sourceDelta;
  }
  return getIncidentTimestampValue(right) - getIncidentTimestampValue(left);
}

function canMergeIncidentCluster(cluster, candidate) {
  const primary = cluster.primary;
  if ((primary.subkind ?? getIncidentSubkind(primary)) !== (candidate.subkind ?? getIncidentSubkind(candidate))) {
    return false;
  }

  const primaryKey = primary.correlationKey ?? getIncidentCorrelationKey(primary);
  const candidateKey = candidate.correlationKey ?? getIncidentCorrelationKey(candidate);
  if (primaryKey && candidateKey && primaryKey !== candidateKey) {
    return false;
  }

  const radiusKm = Math.max(getIncidentMergeRadiusKm(primary), getIncidentMergeRadiusKm(candidate));
  if (radiusKm === 0) {
    return false;
  }
  if (haversineKm(cluster.center, candidate) > radiusKm) {
    return false;
  }

  const primaryTimestamp = getIncidentTimestampValue(primary);
  const candidateTimestamp = getIncidentTimestampValue(candidate);
  const mergeWindowMs = Math.max(getIncidentMergeWindowMs(primary), getIncidentMergeWindowMs(candidate));
  if (primaryTimestamp && candidateTimestamp && Math.abs(primaryTimestamp - candidateTimestamp) > mergeWindowMs) {
    return false;
  }

  return true;
}

function buildConsolidatedIncident(cluster) {
  const members = [...cluster.items].sort(compareIncidentPriority);
  const primary = members[0];
  if (members.length === 1) {
    return primary;
  }

  const uniqueSources = new Map();
  members.forEach((member) => {
    createSourceLinks(member.feed?.sources ?? []).forEach((source) => {
      const key = `${source.label}|${source.url ?? ""}`;
      if (!uniqueSources.has(key)) {
        uniqueSources.set(key, source);
      }
    });
    const fallbackLabel = member.feed?.kicker || INCIDENT_STYLE[getIncidentKind(member)]?.label || "Incident source";
    const fallbackKey = `${fallbackLabel}|`;
    if (!uniqueSources.has(fallbackKey)) {
      uniqueSources.set(fallbackKey, { label: fallbackLabel, url: null });
    }
  });

  const mergedSeverity = normalizeSeverityLevel(
    Math.max(...members.map((member) => normalizeSeverityLevel(member.normalizedSeverity))) + (members.length >= 3 ? 1 : 0),
  );
  const mergedConfidence = normalizeConfidenceValue(
    Math.max(...members.map((member) => normalizeConfidenceValue(member.confidence))) + Math.min(0.2, (members.length - 1) * 0.05),
  );
  const mergedTimestamp = members
    .map((member) => member.updatedAt ?? member.occurredAt ?? member.feed?.timestamp)
    .find(Boolean);
  const corroboratedKinds = uniqueText(members.map((member) => INCIDENT_STYLE[getIncidentKind(member)]?.label ?? "Incident"));
  const mergedTags = uniqueText([
    `Severity ${getSeverityLabel(mergedSeverity)}`,
    `Confidence ${Math.round(mergedConfidence * 100)}%`,
    `${members.length} signals`,
    ...members.flatMap((member) => member.feed?.tags ?? []),
  ]).slice(0, 8);
  const severityReasons = uniqueText(members.flatMap((member) => member.severityReasons ?? []));
  const combinedRows = [
    ["Signals", String(members.length)],
    ["Corroborated by", corroboratedKinds.join(", ") || "n/a"],
    ["Signal IDs", members.map((member) => member.id).join(", ")],
    ...(severityReasons.length ? [["Severity drivers", severityReasons.join("; ")]] : []),
    ...primary.rows,
  ];

  return enrichIncident({
    ...primary,
    id: `incident-${primary.subkind ?? getIncidentSubkind(primary)}-${primary.correlationKey ?? getIncidentCorrelationKey(primary)}-${members.length}`,
    feed: buildIncidentMeta({
      kind: primary.kind,
      title: primary.feed?.title ?? primary.label,
      kicker: primary.feed?.kicker ?? primary.label,
      summary: `Corroborated incident from ${members.length} signals across ${corroboratedKinds.join(", ")}.`,
      content: primary.feed?.content || primary.feed?.summary || primary.label,
      tags: mergedTags,
      sources: [...uniqueSources.values()],
      timestamp: mergedTimestamp,
    }),
    rows: combinedRows,
    normalizedSeverity: mergedSeverity,
    confidence: mergedConfidence,
    severityReasons,
    memberIds: members.map((member) => member.id),
  });
}

function consolidateIncidents(incidents) {
  const clusters = [];
  [...incidents]
    .sort(compareIncidentPriority)
    .forEach((incident) => {
      const cluster = clusters.find((entry) => canMergeIncidentCluster(entry, incident));
      if (cluster) {
        cluster.items.push(incident);
        cluster.primary = [cluster.primary, incident].sort(compareIncidentPriority)[0];
        cluster.center = geometryLabelPosition(cluster.primary.geometry, cluster.primary);
        return;
      }

      clusters.push({
        items: [incident],
        primary: incident,
        center: geometryLabelPosition(incident.geometry, incident),
      });
    });

  return clusters.map(buildConsolidatedIncident).sort(compareIncidentPriority);
}

function createSourceLinks(sources) {
  if (!Array.isArray(sources)) {
    return [];
  }

  return sources
    .map((source, index) => {
      if (!source) {
        return null;
      }

      if (typeof source === "string") {
        return { label: `Source ${index + 1}`, url: source };
      }

      return {
        label: source.label ?? source.id ?? source.url ?? `Source ${index + 1}`,
        url: source.url ?? null,
      };
    })
    .filter((source) => source?.label || source?.url);
}

function buildIncidentMeta({ kind, title, kicker = "", summary = "", content = "", tags = [], sources = [], timestamp = null }) {
  return {
    title: compactText(title) || "Untitled incident",
    kicker: compactText(kicker),
    summary: clampText(summary, 180),
    content: clampText(content, 420),
    tags: uniqueText([INCIDENT_STYLE[kind]?.label ?? INCIDENT_STYLE.event.label, ...tags]).slice(0, 8),
    sources: createSourceLinks(sources),
    timestamp,
  };
}

function createBoundsPolygon(bounds) {
  if (!bounds) {
    return null;
  }
  return {
    type: "Polygon",
    coordinates: [[
      [bounds.lomin, bounds.lamin],
      [bounds.lomax, bounds.lamin],
      [bounds.lomax, bounds.lamax],
      [bounds.lomin, bounds.lamax],
      [bounds.lomin, bounds.lamin],
    ]],
  };
}

function areIncidentFamiliesCompatible(leftFamily, rightFamily) {
  if (!leftFamily || !rightFamily) {
    return false;
  }
  if (leftFamily === rightFamily) {
    return true;
  }
  return (
    INCIDENT_FAMILY_COMPATIBILITY.get(leftFamily)?.includes(rightFamily) ||
    INCIDENT_FAMILY_COMPATIBILITY.get(rightFamily)?.includes(leftFamily) ||
    false
  );
}

function getIncidentSemanticTokens(item) {
  return tokenizeIncidentText([
    item.feed?.title,
    item.feed?.kicker,
    item.feed?.summary,
    item.feed?.content,
    item.label,
    ...(item.hazardTags ?? []),
    ...(item.feed?.tags ?? []),
  ].join(" "));
}

function getSpatialAffinityScore(left, right) {
  const leftBounds = left.clusterBounds ?? left.bounds;
  const rightBounds = right.clusterBounds ?? right.bounds;
  const intersection = getBoundsIntersection(leftBounds, rightBounds);
  const minArea = Math.min(boundsArea(leftBounds), boundsArea(rightBounds));
  if (intersection && minArea > 0) {
    return Math.max(0.7, Math.min(1, boundsArea(intersection) / minArea));
  }

  const distanceKm = haversineKm(left.clusterCenter ?? left, right);
  const radiusKm = Math.max(getIncidentMergeRadiusKm(left.primary ?? left), getIncidentMergeRadiusKm(right.primary ?? right)) * 2.25;
  if (!Number.isFinite(distanceKm) || radiusKm <= 0) {
    return 0;
  }
  if (distanceKm > radiusKm) {
    return 0;
  }
  return Math.max(0, 1 - distanceKm / radiusKm);
}

function getTemporalAffinityScore(left, right) {
  const gapMs = getTimeGapMs(left, right);
  if (gapMs === 0) {
    return 1;
  }
  if (!Number.isFinite(gapMs)) {
    return 0.35;
  }
  const toleranceMs = Math.max(
    getIncidentMergeWindowMs(left.primary ?? left),
    getIncidentMergeWindowMs(right.primary ?? right),
    2 * 60 * 60 * 1000,
  );
  if (gapMs > toleranceMs) {
    return 0;
  }
  return Math.max(0, 1 - gapMs / toleranceMs);
}

function getSemanticAffinityScore(left, right) {
  const leftTags = left.clusterHazardTags ?? left.hazardTags ?? [];
  const rightTags = right.hazardTags ?? [];
  const leftTokens = left.clusterTokens ?? getIncidentSemanticTokens(left);
  const rightTokens = getIncidentSemanticTokens(right);
  const sharedTagCount = intersectCount(leftTags, rightTags);
  const sharedTokenCount = intersectCount(leftTokens, rightTokens);
  const keyBonus = left.correlationKey && right.correlationKey && left.correlationKey === right.correlationKey ? 0.25 : 0;
  const tagScore = leftTags.length || rightTags.length ? sharedTagCount / Math.max(leftTags.length, rightTags.length) : 0;
  const tokenScore = leftTokens.length || rightTokens.length ? sharedTokenCount / Math.max(leftTokens.length, rightTokens.length, 1) : 0;
  return Math.min(1, keyBonus + tagScore * 0.65 + tokenScore * 0.45);
}

function getSourceDiversityScore(cluster, candidate) {
  const sourceTypes = new Set([
    ...(cluster.items ?? []).map((item) => item.sourceType),
    candidate.sourceType,
  ].filter(Boolean));
  const kinds = new Set([
    ...(cluster.items ?? []).map((item) => getIncidentKind(item)),
    getIncidentKind(candidate),
  ]);
  return Math.min(1, sourceTypes.size / 3 + Math.min(0.35, kinds.size * 0.08));
}

function getClusterAffinityScore(cluster, candidate) {
  const clusterFamily = cluster.incidentFamily ?? cluster.primary.incidentFamily;
  const candidateFamily = candidate.incidentFamily;
  if (!areIncidentFamiliesCompatible(clusterFamily, candidateFamily)) {
    return 0;
  }

  const spatial = getSpatialAffinityScore(cluster, candidate);
  if (spatial <= 0) {
    return 0;
  }
  const temporal = getTemporalAffinityScore(cluster, candidate);
  const semantic = getSemanticAffinityScore(cluster, candidate);
  const diversity = getSourceDiversityScore(cluster, candidate);
  const familyBoost = clusterFamily === candidateFamily ? 0.12 : 0.05;

  return Math.min(1, familyBoost + spatial * 0.35 + temporal * 0.25 + semantic * 0.25 + diversity * 0.15);
}

function updateClusterState(cluster) {
  cluster.clusterBounds = getUnionBounds(cluster.items) ?? cluster.primary.bounds;
  cluster.clusterCenter = geometryLabelPosition(createBoundsPolygon(cluster.clusterBounds), cluster.primary);
  cluster.clusterTokens = uniqueText(cluster.items.flatMap((item) => getIncidentSemanticTokens(item)));
  cluster.clusterHazardTags = uniqueText(cluster.items.flatMap((item) => item.hazardTags ?? []));
  const timeWindows = cluster.items.map(getTimeWindow).filter(Boolean);
  if (timeWindows.length) {
    cluster.validFrom = new Date(Math.min(...timeWindows.map((entry) => entry.start))).toISOString();
    cluster.validTo = new Date(Math.max(...timeWindows.map((entry) => entry.end))).toISOString();
  }
}

function buildIncidentCluster(cluster, index) {
  const members = [...cluster.items].sort(compareIncidentPriority);
  const primary = members[0];
  const incidentKinds = uniqueText(members.map((member) => INCIDENT_STYLE[getIncidentKind(member)]?.label ?? "Incident"));
  const sourceTypes = uniqueText(members.map((member) => member.sourceType));
  const hazardTags = uniqueText(members.flatMap((member) => member.hazardTags ?? []));
  const families = uniqueText(members.map((member) => member.incidentFamily));
  const uniqueSources = uniqueBy(
    members.flatMap((member) => createSourceLinks(member.feed?.sources ?? [])),
    (source) => `${source.label}|${source.url ?? ""}`,
  );
  const clusterBounds = getUnionBounds(members) ?? primary.bounds;
  const dominantSeverity = Math.max(...members.map((member) => normalizeSeverityLevel(member.normalizedSeverity)));
  const sourceDiversity = new Set(sourceTypes).size;
  const confidence = normalizeConfidenceValue(
    Math.max(...members.map((member) => normalizeConfidenceValue(member.confidence))) + Math.min(0.2, (sourceDiversity - 1) * 0.08),
  );
  const severity = normalizeSeverityLevel(dominantSeverity + Math.min(1, Math.floor((members.length - 1) / 2)));
  const clusterGeometry = createBoundsPolygon(clusterBounds) ?? primary.geometry;
  const rowText = uniqueText(members.flatMap((member) => member.severityReasons ?? []));
  const timeWindow = members.map(getTimeWindow).filter(Boolean);
  const clusterStart = timeWindow.length ? new Date(Math.min(...timeWindow.map((entry) => entry.start))).toISOString() : null;
  const clusterEnd = timeWindow.length ? new Date(Math.max(...timeWindow.map((entry) => entry.end))).toISOString() : null;

  return enrichIncident({
    id: `cluster-${normalizeIdentifier(`${primary.incidentFamily}-${primary.feed?.title ?? primary.label}`) || index}-${members.length}`,
    kind: primary.kind,
    subkind: primary.subkind,
    incidentFamily: primary.incidentFamily,
    hazardTags,
    sourceType: sourceDiversity >= 3 ? "derived" : primary.sourceType,
    latitude: cluster.clusterCenter.latitude,
    longitude: cluster.clusterCenter.longitude,
    geometry: clusterGeometry,
    label: primary.feed?.title ?? primary.label,
    observedAt: clusterStart,
    validFrom: clusterStart,
    validTo: clusterEnd,
    normalizedSeverity: severity,
    confidence,
    memberIds: members.map((member) => member.id),
    feed: buildIncidentMeta({
      kind: primary.kind,
      title: primary.feed?.title ?? primary.label,
      kicker: `${primary.incidentFamily.replaceAll("_", " ")} cluster`,
      summary: `${members.length} correlated signals across ${incidentKinds.join(", ")}.`,
      content: primary.feed?.content || primary.feed?.summary || primary.label,
      tags: [
        `${members.length} signals`,
        `${sourceDiversity} source types`,
        ...families,
        ...hazardTags,
      ],
      sources: uniqueSources,
      timestamp: clusterStart,
    }),
    rows: [
      ["Type", "Incident cluster"],
      ["Family", families.join(", ") || "n/a"],
      ["Signals", String(members.length)],
      ["Signal kinds", incidentKinds.join(", ") || "n/a"],
      ["Source types", sourceTypes.join(", ") || "n/a"],
      ["Hazards", hazardTags.join(", ") || "n/a"],
      ["Window start", formatEventTimestamp(clusterStart)],
      ["Window end", formatEventTimestamp(clusterEnd)],
      ["Member IDs", members.map((member) => member.id).join(", ")],
      ...(rowText.length ? [["Severity drivers", rowText.join("; ")]] : []),
      ...primary.rows,
    ],
    severityReasons: rowText,
  });
}

function buildIncidentClusters(incidents) {
  const sorted = [...incidents].sort(compareIncidentPriority);
  const clusters = [];

  sorted.forEach((incident) => {
    let bestCluster = null;
    let bestScore = 0;

    clusters.forEach((cluster) => {
      const score = getClusterAffinityScore(cluster, incident);
      if (score > bestScore) {
        bestScore = score;
        bestCluster = cluster;
      }
    });

    if (bestCluster && bestScore >= 0.68) {
      bestCluster.items.push(incident);
      bestCluster.primary = [bestCluster.primary, incident].sort(compareIncidentPriority)[0];
      updateClusterState(bestCluster);
      return;
    }

    const nextCluster = {
      items: [incident],
      primary: incident,
      incidentFamily: incident.incidentFamily,
      clusterBounds: incident.bounds,
      clusterCenter: geometryLabelPosition(incident.geometry, incident),
      clusterTokens: getIncidentSemanticTokens(incident),
      clusterHazardTags: incident.hazardTags ?? [],
      validFrom: incident.validFrom ?? incident.observedAt ?? incident.feed?.timestamp ?? null,
      validTo: incident.validTo ?? incident.updatedAt ?? incident.feed?.timestamp ?? null,
    };
    clusters.push(nextCluster);
  });

  return clusters
    .filter((cluster) => cluster.items.length >= 2)
    .map(buildIncidentCluster)
    .sort(compareIncidentPriority);
}

function getActiveIncidentFeedItems() {
  return layerState.incidentFeedMode === "clusters" ? layerState.clusteredIncidents : layerState.signalIncidents;
}

function syncIncidentMapLayer() {
  const incidents = getActiveIncidentFeedItems();
  const liveIds = new Set();
  incidents.forEach((incident) => {
    liveIds.add(incident.id);
    mapAdapter.upsertIncident(incident);
  });
  mapAdapter.removeMissingIncidents(liveIds);
  if (layerState.activeIncidentId && !liveIds.has(layerState.activeIncidentId)) {
    layerState.activeIncidentId = null;
    hideIncidentDialog();
  }
  dom.eventMetric.textContent = incidents.length.toLocaleString();
  dom.eventCount.textContent = incidents.length.toLocaleString();
}

function syncIncidentClusterHelp() {
  const showHelp = layerState.incidentFeedMode === "clusters";
  if (!showHelp) {
    layerState.incidentClusterHelpOpen = false;
  }
  dom.incidentClusterHelpToggle?.classList.toggle("hidden", !showHelp);
  dom.incidentClusterHelp?.classList.toggle("hidden", !showHelp || !layerState.incidentClusterHelpOpen);
  dom.incidentClusterHelpToggle?.setAttribute("aria-expanded", String(showHelp && layerState.incidentClusterHelpOpen));
}

function setIncidentFeedMode(mode) {
  const nextMode = mode === "clusters" ? "clusters" : "signals";
  const changed = layerState.incidentFeedMode !== nextMode;
  layerState.incidentFeedMode = nextMode;
  dom.incidentTabSignals?.classList.toggle("is-active", nextMode === "signals");
  dom.incidentTabClusters?.classList.toggle("is-active", nextMode === "clusters");
  dom.incidentTabSignals?.setAttribute("aria-selected", String(nextMode === "signals"));
  dom.incidentTabClusters?.setAttribute("aria-selected", String(nextMode === "clusters"));
  syncIncidentClusterHelp();
  if (!changed) {
    renderIncidentFeed();
    return;
  }
  syncIncidentMapLayer();
  renderIncidentFeed();
}

function renderIncidentFeed() {
  const previousScrollTop = dom.incidentFeedList.scrollTop;
  const incidents = [...getActiveIncidentFeedItems()]
    .sort((left, right) => {
      const severityDelta = normalizeSeverityLevel(right.normalizedSeverity) - normalizeSeverityLevel(left.normalizedSeverity);
      if (severityDelta !== 0) {
        return severityDelta;
      }
      const leftTime = left.feed?.timestamp ? Date.parse(left.feed.timestamp) : 0;
      const rightTime = right.feed?.timestamp ? Date.parse(right.feed.timestamp) : 0;
      if (leftTime !== rightTime) {
        return rightTime - leftTime;
      }
      return left.label.localeCompare(right.label);
    });

  dom.incidentFeedCount.textContent = `${incidents.length.toLocaleString()} item${incidents.length === 1 ? "" : "s"}`;
  dom.incidentFeedEmpty.classList.toggle("hidden", incidents.length > 0);
  dom.incidentFeedList.innerHTML = incidents
    .map((incident) => {
      const feed = incident.feed ?? buildIncidentMeta({ kind: incident.kind, title: incident.label });
      const tags = feed.tags
        .concat(incident.bounds ? [formatBoundsSummary(incident.bounds)] : [])
        .slice(0, 8)
        .map((tag) => `<span class="incident-feed__tag">${escapeHtml(tag)}</span>`)
        .join("");
      const sources = feed.sources.length
        ? feed.sources
            .slice(0, 3)
            .map((source) => {
              if (!source.url) {
                return `<span class="incident-feed__source">${escapeHtml(source.label)}</span>`;
              }
              let host = source.label;
              try {
                host = new URL(source.url).hostname.replace(/^www\./, "");
              } catch {
                host = source.label;
              }
              return `<a class="incident-feed__source" href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(host)}</a>`;
            })
            .join("")
        : `<span class="incident-feed__source-label">No source link</span>`;
      const timestamp = feed.timestamp ? formatEventTimestamp(feed.timestamp) : "Time unavailable";
      const isActive = incident.id === layerState.activeIncidentId;
      const severity = `${getSeverityLabel(incident.normalizedSeverity)} (${normalizeSeverityLevel(incident.normalizedSeverity)}/5)`;

      return `
        <article
          class="incident-feed__item${isActive ? " is-active" : ""}"
          data-incident-id="${escapeHtml(incident.id)}"
          tabindex="0"
          role="button"
          aria-pressed="${isActive ? "true" : "false"}"
        >
          <div class="incident-feed__item-head">
            <div class="incident-feed__title-wrap">
              <img class="incident-feed__icon" src="${escapeHtml(incident.markerImage)}" alt="" width="24" height="24" />
              <div class="incident-feed__title-block">
                ${feed.kicker ? `<p class="incident-feed__kicker">${escapeHtml(feed.kicker)}</p>` : ""}
                <h3 class="incident-feed__item-title">${escapeHtml(feed.title)}</h3>
              </div>
            </div>
            <span class="chip incident-feed__kind">${escapeHtml(`${INCIDENT_STYLE[incident.kind]?.label ?? "Incident"} • ${severity}`)}</span>
          </div>
          ${feed.content ? `<p class="incident-feed__item-content">${escapeHtml(feed.content)}</p>` : ""}
          ${feed.summary && feed.summary !== feed.content ? `<p class="incident-feed__item-copy">${escapeHtml(feed.summary)}</p>` : ""}
          <div class="incident-feed__tags">${tags}</div>
          <div class="incident-feed__item-footer">
            <span class="incident-feed__time">${escapeHtml(timestamp)}</span>
            <div class="incident-feed__sources">
              <span class="incident-feed__source-label">Source</span>
              ${sources}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
  const emptyLabel =
    layerState.incidentFeedMode === "clusters"
      ? "No multi-source clusters in the current view."
      : "No active incidents in the current view.";
  dom.incidentFeedEmpty.textContent = emptyLabel;
  dom.incidentFeedList.scrollTop = previousScrollTop;
}

function setIncidentFeedCollapsed(collapsed) {
  layerState.incidentFeedCollapsed = collapsed;
  dom.incidentFeed.classList.toggle("is-collapsed", collapsed);
  dom.incidentFeedToggle.textContent = collapsed ? "Expand" : "Collapse";
  dom.incidentFeedToggle.setAttribute("aria-expanded", String(!collapsed));
}

function focusIncident(incidentId, { collapseOnMobile = true } = {}) {
  const item = layerState.incidents.get(incidentId);
  if (!item?.data) {
    return;
  }

  layerState.activeIncidentId = incidentId;
  mapAdapter.focusIncident?.(incidentId);
  showIncidentDialog(item.data);
  renderIncidentFeed();
  dom.incidentFeedList
    .querySelector(`[data-incident-id="${CSS.escape(incidentId)}"]`)
    ?.scrollIntoView({ block: "nearest", behavior: "smooth" });

  if (collapseOnMobile && window.matchMedia("(max-width: 940px)").matches) {
    setIncidentFeedCollapsed(true);
  }
}

function startIncidentDialogDrag(event) {
  if (!dom.incidentDialog || !layerState.incidentDialogOpen) {
    return;
  }
  if (event.target.closest("button, a")) {
    return;
  }

  const rect = dom.incidentDialog.getBoundingClientRect();
  layerState.incidentDialogDrag = {
    pointerId: event.pointerId,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
  };
  dom.incidentDialogHandle?.setPointerCapture?.(event.pointerId);
  event.preventDefault();
}

function moveIncidentDialogDrag(event) {
  const drag = layerState.incidentDialogDrag;
  if (!drag || drag.pointerId !== event.pointerId) {
    return;
  }

  const viewportRect = dom.incidentDialog.parentElement?.getBoundingClientRect();
  if (!viewportRect) {
    return;
  }

  const next = clampIncidentDialogPosition(
    event.clientX - viewportRect.left - drag.offsetX,
    event.clientY - viewportRect.top - drag.offsetY,
  );
  layerState.incidentDialogPosition = next;
  dom.incidentDialog.style.left = `${next.left}px`;
  dom.incidentDialog.style.top = `${next.top}px`;
}

function endIncidentDialogDrag(event) {
  const drag = layerState.incidentDialogDrag;
  if (!drag || drag.pointerId !== event.pointerId) {
    return;
  }
  dom.incidentDialogHandle?.releasePointerCapture?.(event.pointerId);
  layerState.incidentDialogDrag = null;
}

function parseEarthquake(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const magnitude = Number(payload.magnitude ?? 0);
  return enrichIncident({
    id: `earthquake-${payload.id}`,
    kind: "earthquake",
    observedAt: payload.time ?? payload.updated ?? null,
    updatedAt: payload.updated ?? payload.time ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    magnitude,
    label: `M${magnitude.toFixed(1)} ${payload.place ?? "Earthquake"}`,
    feed: buildIncidentMeta({
      kind: "earthquake",
      title: payload.title ?? `M${magnitude.toFixed(1)} ${payload.place ?? "Earthquake"}`,
      kicker: payload.place ?? "USGS Earthquake",
      summary: payload.place ? `Depth ${payload.depthKm != null ? `${Number(payload.depthKm).toFixed(1)} km` : "n/a"} near ${payload.place}.` : "",
      content: `Magnitude ${Number.isFinite(magnitude) ? magnitude.toFixed(1) : "n/a"} earthquake${payload.status ? `, status ${payload.status}` : ""}${payload.alert ? `, alert ${payload.alert}` : ""}.`,
      tags: [
        Number.isFinite(magnitude) ? `M${magnitude.toFixed(1)}` : null,
        payload.alert ? `Alert ${payload.alert}` : null,
        payload.status ?? null,
      ],
      sources: payload.url ? [{ label: "USGS event", url: payload.url }] : [],
      timestamp: payload.updated ?? payload.time,
    }),
    rows: [
      ["Type", "Earthquake"],
      ["Magnitude", Number.isFinite(magnitude) ? magnitude.toFixed(1) : "n/a"],
      ["Location", payload.place ?? "n/a"],
      ["Depth", payload.depthKm != null ? `${Number(payload.depthKm).toFixed(1)} km` : "n/a"],
      ["Tsunami", payload.tsunami ? "yes" : "no"],
      ["Alert", payload.alert ?? "n/a"],
      ["Status", payload.status ?? "n/a"],
      ["Source", payload.url ?? "n/a"],
      ["Updated", formatEventTimestamp(payload.updated ?? payload.time)],
    ],
  });
}

function parseNaturalEvent(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const kind = getIncidentKind(payload);
  const style = getIncidentStyle({ kind });
  const sources = Array.isArray(payload.sources)
    ? payload.sources
        .map((source) => source.url || source.id)
        .filter(Boolean)
        .join(", ")
    : "n/a";
  const categories = Array.isArray(payload.categoryTitles) ? payload.categoryTitles.join(", ") : "n/a";

  return enrichIncident({
    id: `event-${payload.id}`,
    kind,
    categories: payload.categories,
    validFrom: payload.date ?? null,
    validTo: payload.closed ?? payload.date ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: `${style.label}: ${payload.title}`,
    feed: buildIncidentMeta({
      kind,
      title: payload.title ?? `${style.label} event`,
      kicker: categories || style.label,
      summary: payload.description ?? "",
      content: payload.description ?? `${style.label} activity${payload.magnitudeValue != null ? ` at ${payload.magnitudeValue} ${payload.magnitudeUnit ?? ""}`.trim() : ""}.`,
      tags: [
        ...(Array.isArray(payload.categoryTitles) ? payload.categoryTitles : []),
        payload.magnitudeValue != null ? `${payload.magnitudeValue} ${payload.magnitudeUnit ?? ""}`.trim() : null,
        payload.status ?? null,
        payload.area ?? null,
      ],
      sources: Array.isArray(payload.sources) ? payload.sources : [],
      timestamp: payload.updated ?? payload.closed ?? payload.date,
    }),
    rows: [
      ["Type", style.label],
      ["Title", payload.title ?? "n/a"],
      ["Categories", categories || "n/a"],
      ["Magnitude", payload.magnitudeValue != null ? `${payload.magnitudeValue} ${payload.magnitudeUnit ?? ""}`.trim() : "n/a"],
      ["Opened", formatEventTimestamp(payload.date)],
      ["Closed", formatEventTimestamp(payload.closed)],
      ["Updated", formatEventTimestamp(payload.updated)],
      ["Status", payload.status ?? "n/a"],
      ["Area", payload.area ?? "n/a"],
      ["Agency", payload.agency ?? payload.sourceProvider ?? "n/a"],
      ["Sources", sources || "n/a"],
      ["Description", payload.description || "n/a"],
    ],
  });
}

function parseFirmsDetection(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const confidence = payload.confidence ? String(payload.confidence).toUpperCase() : null;
  const frp = Number(payload.frp);
  const brightness = Number(payload.brightness);
  const sourceLabel = [payload.instrument, payload.satellite, payload.source].filter(Boolean).join(" / ");

  return enrichIncident({
    id: `firms-${payload.id}`,
    kind: "wildfire",
    observedAt: payload.timestamp ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: `Wildfire hotspot: ${sourceLabel || "NASA FIRMS"}`,
    feed: buildIncidentMeta({
      kind: "wildfire",
      title: sourceLabel || "NASA FIRMS hotspot",
      kicker: "NASA FIRMS active fire",
      summary: `Near-real-time hotspot detection${confidence ? ` with ${confidence.toLowerCase()} confidence` : ""}.`,
      content: `Detected ${formatEventTimestamp(payload.timestamp)}${Number.isFinite(frp) ? ` with ${frp.toFixed(1)} MW FRP` : ""}${Number.isFinite(brightness) ? ` and ${brightness.toFixed(1)} K brightness temperature` : ""}.`,
      tags: [
        payload.confidence ? `Confidence ${payload.confidence}` : null,
        Number.isFinite(frp) ? `FRP ${frp.toFixed(1)} MW` : null,
        payload.dayNight ? (payload.dayNight === "D" ? "Day" : payload.dayNight === "N" ? "Night" : payload.dayNight) : null,
        payload.satellite ?? null,
        payload.instrument ?? null,
      ],
      sources: [{ label: "NASA FIRMS", url: "https://firms.modaps.eosdis.nasa.gov/" }],
      timestamp: payload.timestamp,
    }),
    rows: [
      ["Type", "NASA FIRMS active fire detection"],
      ["Source", sourceLabel || "n/a"],
      ["Confidence", payload.confidence ?? "n/a"],
      ["Detected", formatEventTimestamp(payload.timestamp)],
      ["FRP", Number.isFinite(frp) ? `${frp.toFixed(1)} MW` : "n/a"],
      ["Brightness", Number.isFinite(brightness) ? `${brightness.toFixed(1)} K` : "n/a"],
      ["Day/Night", payload.dayNight ?? "n/a"],
      ["Version", payload.version ?? "n/a"],
    ],
  });
}

function parseAirQualityObservation(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const aqi = Number(payload.aqi ?? 0);
  const observationSummary = Array.isArray(payload.observations)
    ? payload.observations
        .map((observation) => {
          const parts = [observation.parameter, Number.isFinite(Number(observation.aqi)) ? `AQI ${observation.aqi}` : null, observation.category];
          return parts.filter(Boolean).join(" ");
        })
        .filter(Boolean)
        .slice(0, 4)
        .join(", ")
    : "";
  const observedAt = payload.dateObserved
    ? `${payload.dateObserved}${payload.hourObserved != null ? ` ${String(payload.hourObserved).padStart(2, "0")}:00` : ""}`
    : null;
  const locationLabel = [payload.reportingArea, payload.stateCode].filter(Boolean).join(", ");

  return enrichIncident({
    id: `air-${payload.id}`,
    kind: "airQuality",
    sensorType: "airQuality",
    observedAt,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    aqi,
    label: `AQI ${Number.isFinite(aqi) ? aqi : "n/a"} ${locationLabel || payload.siteName || "Air quality monitor"}`,
    feed: buildIncidentMeta({
      kind: "airQuality",
      title: payload.siteName ?? locationLabel ?? "Air quality monitor",
      kicker: locationLabel || "AirNow monitor observation",
      summary: payload.category ? `${payload.category} air quality driven by ${payload.primaryParameter ?? "the reported pollutant"}.` : "",
      content: observationSummary || `Primary pollutant ${payload.primaryParameter ?? "n/a"} with AQI ${Number.isFinite(aqi) ? aqi : "n/a"}.`,
      tags: [
        Number.isFinite(aqi) ? `AQI ${aqi}` : null,
        payload.category ?? null,
        payload.primaryParameter ?? null,
        payload.reportingArea ?? null,
      ],
      sources: [{ label: "AirNow API", url: "https://docs.airnowapi.org/" }],
      timestamp: observedAt,
    }),
    rows: [
      ["Type", "Air quality monitor"],
      ["Site", payload.siteName ?? "n/a"],
      ["Reporting area", locationLabel || "n/a"],
      ["Primary pollutant", payload.primaryParameter ?? "n/a"],
      ["AQI", Number.isFinite(aqi) ? String(aqi) : "n/a"],
      ["Category", payload.category ?? "n/a"],
      ["Observed", observedAt ?? "n/a"],
      ["Timezone", payload.utcOffset ?? "n/a"],
      ["Raw concentration", payload.rawConcentration != null ? `${payload.rawConcentration}${payload.unit ? ` ${payload.unit}` : ""}` : "n/a"],
      ["Site code", payload.siteCode ?? payload.fullAqsCode ?? "n/a"],
      ["Observations", observationSummary || "n/a"],
    ],
  });
}

function parseNwsAlert(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  return enrichIncident({
    id: `nws-${payload.id}`,
    kind: "nwsAlert",
    alertType: "nws",
    validFrom: payload.effective ?? payload.sent ?? null,
    validTo: payload.expires ?? payload.effective ?? payload.sent ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    geometry: payload.geometry ?? null,
    label: `${payload.event ?? "Alert"} (${payload.severity ?? "Unknown"})`,
    feed: buildIncidentMeta({
      kind: "nwsAlert",
      title: payload.headline ?? payload.event ?? "NOAA / NWS alert",
      kicker: payload.event ?? "NOAA / NWS alert",
      summary: payload.areaDesc ?? payload.description ?? "",
      content: payload.description ?? payload.instruction ?? payload.areaDesc ?? "",
      tags: [payload.event ?? null, payload.severity ?? null, payload.urgency ?? null],
      sources: payload.url ? [{ label: "NWS alert", url: payload.url }] : [],
      timestamp: payload.sent ?? payload.effective ?? payload.expires,
    }),
    rows: [
      ["Type", "NOAA / NWS alert"],
      ["Event", payload.event ?? "n/a"],
      ["Headline", payload.headline ?? "n/a"],
      ["Severity", payload.severity ?? "n/a"],
      ["Urgency", payload.urgency ?? "n/a"],
      ["Certainty", payload.certainty ?? "n/a"],
      ["Area", payload.areaDesc ?? "n/a"],
      ["Sent", formatEventTimestamp(payload.sent)],
      ["Effective", formatEventTimestamp(payload.effective)],
      ["Expires", formatEventTimestamp(payload.expires)],
      ["Source", payload.url ?? "n/a"],
      ["Instructions", payload.instruction ?? "n/a"],
      ["Description", payload.description ?? "n/a"],
    ],
  });
}

function formatGaugeMeasurement(value, unit, digits = 2) {
  return Number.isFinite(Number(value)) ? `${Number(value).toFixed(digits)} ${unit}` : "n/a";
}

function parseWaterGauge(payload) {
  if (!payload?.siteCode || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const stageLabel = formatGaugeMeasurement(payload.gageHeightFt, "ft");
  const dischargeLabel = Number.isFinite(Number(payload.dischargeCfs))
    ? `${Number(payload.dischargeCfs).toLocaleString(undefined, { maximumFractionDigits: 2 })} cfs`
    : "n/a";
  const summaryParts = [
    Number.isFinite(Number(payload.gageHeightFt)) ? `Stage ${stageLabel}` : null,
    Number.isFinite(Number(payload.dischargeCfs)) ? `Discharge ${dischargeLabel}` : null,
  ].filter(Boolean);

  return enrichIncident({
    id: `water-${payload.siteCode}`,
    kind: "waterGauge",
    gaugeType: "usgs",
    observedAt: payload.observedAt ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: payload.siteName ?? `USGS gauge ${payload.siteCode}`,
    feed: buildIncidentMeta({
      kind: "waterGauge",
      title: payload.siteName ?? `USGS gauge ${payload.siteCode}`,
      kicker: `USGS site ${payload.siteCode}`,
      summary: summaryParts.join(" • "),
      content: `${summaryParts.join(". ")}${payload.provisional ? ". Provisional data subject to revision." : ""}`,
      tags: [
        Number.isFinite(Number(payload.gageHeightFt)) ? `Stage ${stageLabel}` : null,
        Number.isFinite(Number(payload.dischargeCfs)) ? `${Number(payload.dischargeCfs).toLocaleString()} cfs` : null,
        payload.siteType ?? null,
        payload.provisional ? "Provisional" : null,
      ],
      sources: payload.siteUrl ? [{ label: "USGS gauge", url: payload.siteUrl }] : [],
      timestamp: payload.observedAt,
    }),
    rows: [
      ["Type", "USGS water gauge"],
      ["Site", payload.siteName ?? "n/a"],
      ["Site code", payload.siteCode ?? "n/a"],
      ["Site type", payload.siteType ?? "n/a"],
      ["Gage height", stageLabel],
      ["Discharge", dischargeLabel],
      ["Observed", formatEventTimestamp(payload.observedAt)],
      ["Timezone", payload.timezone ?? "n/a"],
      ["Qualifiers", Array.isArray(payload.qualifiers) && payload.qualifiers.length ? payload.qualifiers.join(", ") : "n/a"],
      ["Source", payload.siteUrl ?? "n/a"],
    ],
  });
}

function parseMarineObservation(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const label = payload.stationName ?? payload.stationId ?? payload.id;
  const tags = [
    payload.source ?? null,
    payload.category ?? null,
    payload.program ?? null,
    payload.affiliations ?? null,
    payload.stateCode ?? null,
  ].filter(Boolean);

  return enrichIncident({
    id: `marine-observation-${payload.id}`,
    kind: "marineStation",
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: `${label} (${payload.category ?? "marine station"})`,
    feed: buildIncidentMeta({
      kind: "marineStation",
      title: label,
      kicker: payload.source ?? "Marine station",
      summary: `${payload.category ?? "Station"} from ${payload.source ?? "marine data feed"}.`,
      content: [payload.owner, payload.program, payload.affiliations].filter(Boolean).join(" • "),
      tags,
      sources: payload.stationUrl ? [{ label: `${payload.source ?? "Marine"} station`, url: payload.stationUrl }] : [],
    }),
    rows: [
      ["Type", payload.category ?? "marine station"],
      ["Station", label],
      ["Source", payload.source ?? "n/a"],
      ["Owner", payload.owner ?? "n/a"],
      ["Program", payload.program ?? "n/a"],
      ["Affiliations", payload.affiliations ?? "n/a"],
      ["State", payload.stateCode ?? "n/a"],
      ["Tidal", payload.tidal == null ? "n/a" : payload.tidal ? "yes" : "no"],
      ["Great Lakes", payload.greatLakes == null ? "n/a" : payload.greatLakes ? "yes" : "no"],
      ["Station ID", payload.stationId ?? payload.id ?? "n/a"],
      ["Source URL", payload.stationUrl ?? "n/a"],
    ],
  });
}

function parseCapAlert(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  return enrichIncident({
    id: `cap-${payload.id}`,
    kind: "cap",
    alertType: "cap",
    severity: payload.severity,
    validFrom: payload.effective ?? payload.sent ?? null,
    validTo: payload.expires ?? payload.effective ?? payload.sent ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    geometry: payload.geometry ?? null,
    label: `${payload.event ?? "CAP alert"} (${payload.severity ?? "Unknown"})`,
    feed: buildIncidentMeta({
      kind: "cap",
      kicker: payload.feedLabel ?? "Global CAP",
      title: payload.headline ?? payload.event ?? "CAP alert",
      summary: payload.areaDesc ?? payload.description ?? "",
      content: payload.instruction ?? "",
      tags: [
        payload.event ?? null,
        payload.severity ?? null,
        payload.urgency ?? null,
        payload.sender ?? null,
      ],
      sources: [
        ...(payload.url ? [{ label: "CAP alert", url: payload.url }] : []),
        ...(payload.feedUrl ? [{ label: payload.feedLabel ?? "CAP feed", url: payload.feedUrl }] : []),
      ],
      timestamp: payload.sent ?? payload.effective ?? payload.expires,
    }),
    rows: [
      ["Type", "Common Alerting Protocol"],
      ["Feed", payload.feedLabel ?? "n/a"],
      ["Event", payload.event ?? "n/a"],
      ["Headline", payload.headline ?? "n/a"],
      ["Severity", payload.severity ?? "n/a"],
      ["Urgency", payload.urgency ?? "n/a"],
      ["Certainty", payload.certainty ?? "n/a"],
      ["Area", payload.areaDesc ?? "n/a"],
      ["Category", payload.category ?? "n/a"],
      ["Sender", payload.sender ?? "n/a"],
      ["Sent", formatEventTimestamp(payload.sent)],
      ["Effective", formatEventTimestamp(payload.effective)],
      ["Expires", formatEventTimestamp(payload.expires)],
      ["Instruction", payload.instruction ?? "n/a"],
      ["Source", payload.url ?? payload.feedUrl ?? "n/a"],
      ["Description", payload.description ?? "n/a"],
    ],
  });
}

function getAviationFeatureCenter(payload) {
  const latitude = Number(payload?.center?.latitude ?? payload?.latitude);
  const longitude = Number(payload?.center?.longitude ?? payload?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }
  return { latitude, longitude };
}

function formatAviationValue(value, suffix = "") {
  if (value == null || value === "") {
    return "n/a";
  }
  return `${value}${suffix}`;
}

function parseMetar(payload) {
  const center = getAviationFeatureCenter(payload);
  if (!payload?.id || !center) {
    return null;
  }

  const properties = payload.properties ?? {};
  const station = properties.icaoId ?? properties.icaoid ?? properties.stationId ?? "Station";
  const flightCategory = properties.flightCategory ?? properties.fltCat ?? properties.flightCat ?? "Unknown";
  const rawText = properties.rawOb ?? properties.rawText ?? "";

  return enrichIncident({
    id: `metar-${payload.id}`,
    kind: "metar",
    observedAt: properties.reportTime ?? properties.obsTime ?? null,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: payload.geometry ?? null,
    label: `${station} METAR`,
    feed: buildIncidentMeta({
      kind: "metar",
      kicker: station,
      title: `${station} METAR`,
      summary: `${flightCategory} conditions${properties.name ? ` at ${properties.name}` : ""}.`,
      content: rawText || `${station} observation with ${flightCategory} flight category.`,
      tags: [flightCategory, properties.wdir != null ? `${properties.wdir} deg` : null, properties.wspd != null ? `${properties.wspd} kt` : null],
      sources: [{ label: "AviationWeather.gov", url: "https://aviationweather.gov/data/api/" }],
      timestamp: properties.reportTime ?? properties.obsTime,
    }),
    rows: [
      ["Type", "METAR"],
      ["Station", station],
      ["Name", properties.name ?? "n/a"],
      ["Flight Category", flightCategory],
      ["Wind", properties.wdir != null || properties.wspd != null ? `${formatAviationValue(properties.wdir, " deg")} @ ${formatAviationValue(properties.wspd, " kt")}` : "n/a"],
      ["Visibility", formatAviationValue(properties.visib, " sm")],
      ["Temperature", formatAviationValue(properties.temp, " C")],
      ["Dew Point", formatAviationValue(properties.dewp, " C")],
      ["Altimeter", formatAviationValue(properties.altim)],
      ["Observed", formatEventTimestamp(properties.reportTime ?? properties.obsTime)],
      ["Raw", rawText || "n/a"],
    ],
  });
}

function parseTaf(payload) {
  const center = getAviationFeatureCenter(payload);
  if (!payload?.id || !center) {
    return null;
  }

  const properties = payload.properties ?? {};
  const station = properties.icaoId ?? properties.icaoid ?? properties.stationId ?? "Station";
  const rawText = properties.rawTAF ?? properties.rawText ?? properties.rawOb ?? "";
  const issueTime = properties.issueTime ?? properties.reportTime ?? properties.bulletinTime;
  const validFrom = properties.validTimeFrom ?? properties.validFrom;
  const validTo = properties.validTimeTo ?? properties.validTo;

  return enrichIncident({
    id: `taf-${payload.id}`,
    kind: "taf",
    validFrom: validFrom ?? issueTime ?? null,
    validTo: validTo ?? validFrom ?? issueTime ?? null,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: payload.geometry ?? null,
    label: `${station} TAF`,
    feed: buildIncidentMeta({
      kind: "taf",
      kicker: station,
      title: `${station} TAF`,
      summary: properties.name ? `Forecast for ${properties.name}.` : "Terminal forecast.",
      content: rawText || `${station} terminal forecast.`,
      tags: [properties.issueType ?? null, properties.bulletinType ?? null],
      sources: [{ label: "AviationWeather.gov", url: "https://aviationweather.gov/data/api/" }],
      timestamp: issueTime ?? validFrom ?? validTo,
    }),
    rows: [
      ["Type", "TAF"],
      ["Station", station],
      ["Name", properties.name ?? "n/a"],
      ["Issued", formatEventTimestamp(issueTime)],
      ["Valid From", formatEventTimestamp(validFrom)],
      ["Valid To", formatEventTimestamp(validTo)],
      ["Raw", rawText || "n/a"],
    ],
  });
}

function parsePirep(payload) {
  const center = getAviationFeatureCenter(payload);
  if (!payload?.id || !center) {
    return null;
  }

  const properties = payload.properties ?? {};
  const station = properties.icaoId ?? properties.icaoid ?? properties.stationId ?? properties.obsStation ?? "PIREP";
  const reportType = properties.reportType ?? properties.type ?? "PIREP";
  const rawText = properties.rawOb ?? properties.rawText ?? "";

  return enrichIncident({
    id: `pirep-${payload.id}`,
    kind: "pirep",
    observedAt: properties.reportTime ?? properties.obsTime ?? null,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: payload.geometry ?? null,
    label: `${station} ${reportType}`,
    feed: buildIncidentMeta({
      kind: "pirep",
      kicker: station,
      title: `${station} ${reportType}`,
      summary: properties.hazard ? `Pilot-reported ${properties.hazard}.` : "Pilot report.",
      content: rawText || `Pilot report near ${station}.`,
      tags: [properties.hazard ?? null, properties.fltLvl != null ? `FL${properties.fltLvl}` : null, properties.aircraftRef ?? null],
      sources: [{ label: "AviationWeather.gov", url: "https://aviationweather.gov/data/api/" }],
      timestamp: properties.reportTime ?? properties.obsTime,
    }),
    rows: [
      ["Type", "PIREP"],
      ["Station", station],
      ["Report Type", reportType],
      ["Hazard", properties.hazard ?? "n/a"],
      ["Flight Level", properties.fltLvl != null ? `FL${properties.fltLvl}` : "n/a"],
      ["Aircraft", properties.aircraftRef ?? "n/a"],
      ["Observed", formatEventTimestamp(properties.reportTime ?? properties.obsTime)],
      ["Raw", rawText || "n/a"],
    ],
  });
}

function parseSigmet(payload, family = "SIGMET") {
  const center = getAviationFeatureCenter(payload);
  if (!payload?.id || !center) {
    return null;
  }

  const properties = payload.properties ?? {};
  const label = properties.hazard ?? properties.phenomenon ?? properties.airSigmetType ?? family;
  const sourceName = properties.firName ?? properties.icaoId ?? properties.icaoid ?? family;
  const rawText = properties.rawSigmet ?? properties.rawText ?? properties.rawOb ?? "";

  return enrichIncident({
    id: `sigmet-${family.toLowerCase()}-${payload.id}`,
    kind: "sigmet",
    validFrom: properties.validTimeFrom ?? properties.validFrom ?? properties.issueTime ?? null,
    validTo: properties.validTimeTo ?? properties.validTo ?? properties.validTimeFrom ?? properties.validFrom ?? null,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: payload.geometry ?? null,
    label: `${label} ${family}`,
    feed: buildIncidentMeta({
      kind: "sigmet",
      kicker: sourceName,
      title: `${label} ${family}`,
      summary: properties.details ?? properties.description ?? "",
      content: rawText || `${family} hazard geometry.`,
      tags: [label, properties.level ?? null, properties.severity ?? null],
      sources: [{ label: "AviationWeather.gov", url: "https://aviationweather.gov/data/api/" }],
      timestamp: properties.issueTime ?? properties.validTimeFrom ?? properties.validFrom,
    }),
    rows: [
      ["Type", family],
      ["Hazard", label],
      ["Source Area", sourceName],
      ["Level", properties.level ?? "n/a"],
      ["Valid From", formatEventTimestamp(properties.validTimeFrom ?? properties.validFrom)],
      ["Valid To", formatEventTimestamp(properties.validTimeTo ?? properties.validTo)],
      ["Raw", rawText || "n/a"],
    ],
  });
}

function parseGairmet(payload) {
  const center = getAviationFeatureCenter(payload);
  if (!payload?.id || !center) {
    return null;
  }

  const properties = payload.properties ?? {};
  const hazard = properties.hazard ?? properties.type ?? properties.airmetType ?? "G-AIRMET";
  const rawText = properties.rawGairmet ?? properties.rawText ?? properties.rawOb ?? "";

  return enrichIncident({
    id: `gairmet-${payload.id}`,
    kind: "gairmet",
    validFrom: properties.validTimeFrom ?? properties.validFrom ?? properties.issueTime ?? null,
    validTo: properties.validTimeTo ?? properties.validTo ?? properties.validTimeFrom ?? properties.validFrom ?? null,
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: payload.geometry ?? null,
    label: `${hazard} G-AIRMET`,
    feed: buildIncidentMeta({
      kind: "gairmet",
      kicker: properties.airmetId ?? properties.id ?? "G-AIRMET",
      title: `${hazard} G-AIRMET`,
      summary: properties.description ?? "",
      content: rawText || "Graphical AIRMET hazard area.",
      tags: [hazard, properties.level ?? null],
      sources: [{ label: "AviationWeather.gov", url: "https://aviationweather.gov/data/api/" }],
      timestamp: properties.issueTime ?? properties.validTimeFrom ?? properties.validFrom,
    }),
    rows: [
      ["Type", "G-AIRMET"],
      ["Hazard", hazard],
      ["AIRMET ID", properties.airmetId ?? properties.id ?? "n/a"],
      ["Level", properties.level ?? "n/a"],
      ["Valid From", formatEventTimestamp(properties.validTimeFrom ?? properties.validFrom)],
      ["Valid To", formatEventTimestamp(properties.validTimeTo ?? properties.validTo)],
      ["Raw", rawText || "n/a"],
    ],
  });
}

function parseNotamArea(payload) {
  const center = getAviationFeatureCenter(payload);
  if (!payload?.id || !center) {
    return null;
  }

  const type = compactText(payload.type) || "TFR";
  const facility = compactText(payload.facility) || "FAA";
  const title = compactText(payload.title) || compactText(payload.description) || `${type} NOTAM`;
  const notamId = compactText(payload.notamId) || compactText(payload.id);

  return enrichIncident({
    id: `notam-${payload.id}`,
    kind: "notam",
    latitude: center.latitude,
    longitude: center.longitude,
    geometry: payload.geometry ?? null,
    label: `${type} NOTAM`,
    feed: buildIncidentMeta({
      kind: "notam",
      kicker: facility,
      title,
      summary: payload.description ?? `${type} NOTAM area.`,
      content: payload.description ?? title,
      tags: [type, payload.state ?? null, payload.isNew ? "New" : null, notamId ? `NOTAM ${notamId}` : null],
      sources: [
        { label: "FAA Graphic TFRs", url: payload.detailUrl ?? "https://tfr.faa.gov/tfr3/" },
        { label: "FAA TFR Area Feed", url: "https://tfr.faa.gov/tfr3/" },
      ],
      timestamp: payload.updatedAt ?? null,
    }),
    rows: [
      ["Type", "FAA NOTAM / TFR"],
      ["NOTAM ID", notamId ?? "n/a"],
      ["Facility", facility],
      ["Category", type],
      ["State", payload.state ?? "n/a"],
      ["Title", title],
      ["Description", payload.description ?? "n/a"],
      ["Updated", formatEventTimestamp(payload.updatedAt)],
      ["Detail", payload.detailUrl ?? "https://tfr.faa.gov/tfr3/"],
    ],
  });
}

function parseHurricaneTrack(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const isLine = payload.geometry?.type === "LineString";
  return enrichIncident({
    id: `hurricane-${payload.id}`,
    kind: "hurricane",
    trackType: "hurricane",
    validFrom: payload.validFrom ?? payload.advisoryTime ?? null,
    validTo: payload.validTo ?? payload.validFrom ?? payload.advisoryTime ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    geometry: payload.geometry ?? null,
    label: isLine ? `${payload.stormName ?? "Storm"} track` : payload.title ?? payload.stormName ?? "Storm point",
    feed: buildIncidentMeta({
      kind: "hurricane",
      title: payload.title ?? payload.stormName ?? "Storm track",
      kicker: payload.stormName ?? "NOAA / NHC",
      summary: payload.description ?? "",
      content: payload.description ?? (isLine ? "Active tropical cyclone forecast or advisory track." : "Active tropical cyclone advisory point."),
      tags: [payload.stormName ?? null, isLine ? "Track" : "Advisory point"],
      sources: payload.url ? [{ label: "NHC source", url: payload.url }] : [],
      timestamp: null,
    }),
    rows: [
      ["Type", isLine ? "NOAA / NHC track" : "NOAA / NHC advisory point"],
      ["Storm", payload.stormName ?? "n/a"],
      ["Title", payload.title ?? "n/a"],
      ["Description", payload.description ?? "n/a"],
      ["Source", payload.url ?? "n/a"],
    ],
  });
}

function getGdeltSignalMeta(profileId) {
  switch (`${profileId ?? ""}`.trim()) {
    case "violentCrime":
      return {
        kind: "violentCrime",
        label: "Violent crime signal",
        severity: 4,
        confidence: 0.45,
        sourceType: "news",
      };
    case "terror":
      return {
        kind: "terror",
        label: "Terror signal",
        severity: 5,
        confidence: 0.45,
        sourceType: "news",
      };
    case "conflict":
      return {
        kind: "conflict",
        label: "Conflict signal",
        severity: 4,
        confidence: 0.4,
        sourceType: "news",
      };
    case "criticalIncident":
      return {
        kind: "criticalIncident",
        label: "Critical incident signal",
        severity: 4,
        confidence: 0.45,
        sourceType: "news",
      };
    default:
      return {
        kind: "gdelt",
        label: "GDELT signal",
        severity: 1,
        confidence: 0.35,
        sourceType: "news",
      };
  }
}

function parseGdeltEvent(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const signalMeta = getGdeltSignalMeta(payload.signalProfile);
  const signalLabels = uniqueText(
    (Array.isArray(payload.signalProfiles) ? payload.signalProfiles : [])
      .map((profileId) => getGdeltSignalMeta(profileId).label)
      .filter(Boolean),
  );
  const count = Number(payload.count);
  const toneTag = Number.isFinite(Number(payload.tone))
    ? Number(payload.tone) > 2
      ? "Positive tone"
      : Number(payload.tone) < -2
        ? "Negative tone"
        : "Neutral tone"
    : null;
  const context = payload.context || payload.snippet || "";
  return enrichIncident({
    id: `gdelt-${payload.id}`,
    kind: signalMeta.kind,
    subkind: signalMeta.kind,
    observedAt: payload.publishedAt ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: payload.headline ?? payload.title ?? payload.locationName ?? "GDELT mention",
    feed: buildIncidentMeta({
      kind: signalMeta.kind,
      title: payload.headline ?? payload.title ?? payload.locationName ?? "GDELT mention",
      kicker: payload.locationName ?? payload.sourceName ?? signalMeta.label,
      summary: payload.locationName ? `${signalMeta.label} mapped near ${payload.locationName}.` : signalMeta.label,
      content:
        context ||
        `${signalMeta.label}${payload.locationName ? ` near ${payload.locationName}` : ""}${payload.sourceName ? ` from ${payload.sourceName}` : ""}.`,
      tags: [
        signalMeta.label,
        Number.isFinite(count) ? `${count} mentions` : null,
        payload.sourceName ?? null,
        toneTag,
        ...signalLabels,
        ...(Array.isArray(payload.themes) ? payload.themes.slice(0, 3) : []),
        ...(Array.isArray(payload.organizations) ? payload.organizations.slice(0, 2) : []),
        ...(Array.isArray(payload.persons) ? payload.persons.slice(0, 2) : []),
      ],
      sources: payload.url ? [{ label: "News link", url: payload.url }] : [],
      timestamp: payload.publishedAt,
    }),
    rows: [
      ["Type", signalMeta.label],
      ["Matched query", payload.matchedQuery ?? payload.query ?? "n/a"],
      ["Profiles", signalLabels.length ? signalLabels.join(", ") : "n/a"],
      ["Location", payload.locationName ?? payload.title ?? "n/a"],
      ["Mentions", Number.isFinite(count) ? count.toLocaleString() : "n/a"],
      ["Published", formatEventTimestamp(payload.publishedAt)],
      ["Tone", formatTone(payload.tone)],
      ["Source", payload.sourceName ?? "n/a"],
      ["Themes", Array.isArray(payload.themes) && payload.themes.length ? payload.themes.join(", ") : "n/a"],
      ["Organizations", Array.isArray(payload.organizations) && payload.organizations.length ? payload.organizations.join(", ") : "n/a"],
      ["People", Array.isArray(payload.persons) && payload.persons.length ? payload.persons.join(", ") : "n/a"],
      ["Context", compactText(context) || "n/a"],
      ["Link", payload.url ?? "n/a"],
    ],
    normalizedSeverity: signalMeta.severity,
    confidence: signalMeta.confidence,
    sourceType: signalMeta.sourceType,
    severityReasons: [signalMeta.label, "Mapped news signal"],
  });
}

function formatNumber(value, digits = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric.toFixed(digits) : "n/a";
}

function formatSurfaceObservationTime(value) {
  if (value == null) {
    return "n/a";
  }
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) {
    return String(value);
  }
  return formatEventTimestamp(date.toISOString());
}

function parseSurfaceObservation(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const stationLabel = payload.stationName ?? payload.locationName ?? "Surface station";
  const temperature = Number(payload.temperatureF);
  const windSpeed = Number(payload.windSpeedKt);
  return {
    id: `surface-observation-${payload.id}`,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: Number.isFinite(temperature) ? `${stationLabel} ${temperature.toFixed(0)}F` : stationLabel,
    rows: [
      ["Type", "NOAA surface observation"],
      ["Station", stationLabel],
      ["Location", payload.locationName ?? "n/a"],
      ["Observed", formatSurfaceObservationTime(payload.observedAt)],
      ["Temperature", Number.isFinite(temperature) ? `${temperature.toFixed(0)} F` : "n/a"],
      ["Dew Point", payload.dewpointF != null ? `${formatNumber(payload.dewpointF)} F` : "n/a"],
      ["Wind", Number.isFinite(windSpeed) ? `${windSpeed.toFixed(0)} kt` : "n/a"],
      ["Wind Direction", payload.windDirection != null ? `${formatNumber(payload.windDirection)}°` : "n/a"],
      ["Wind Gust", payload.windGustKt != null ? `${formatNumber(payload.windGustKt)} kt` : "n/a"],
      ["Pressure", payload.pressureMb != null ? `${formatNumber(payload.pressureMb, 1)} mb` : "n/a"],
      ["Visibility", payload.visibilityMi != null ? `${formatNumber(payload.visibilityMi, 1)} mi` : "n/a"],
      ["Cloud Cover", compactText(payload.cloudCover) || "n/a"],
      ["Sea Surface Temp", payload.seaSurfaceTempF != null ? `${formatNumber(payload.seaSurfaceTempF)} F` : "n/a"],
      ["Wave Height", payload.waveHeightFt != null ? `${formatNumber(payload.waveHeightFt, 1)} ft` : "n/a"],
      ["Elevation", payload.elevationFt != null ? `${formatNumber(payload.elevationFt)} ft` : "n/a"],
      ["Service", NOAA_SURFACE_OBSERVATION_SOURCE_URL],
    ],
  };
}

function parseTrafficEvent(payload) {
  if (!payload?.id || payload.longitude == null || payload.latitude == null) {
    return null;
  }

  const providerLabel = payload.provider ?? "Traffic feed";
  const roadLabel = payload.roadNumber != null
    ? `Road ${payload.roadNumber}${payload.roadName ? ` ${payload.roadName}` : ""}`
    : payload.roadName ?? payload.municipality ?? "Traffic";
  const detailList = Array.isArray(payload.features) && payload.features.length ? payload.features.join(", ") : "n/a";

  return enrichIncident({
    id: `traffic-${payload.id}`,
    kind: "traffic",
    validFrom: payload.startTime ?? payload.releaseTime ?? null,
    validTo: payload.endTime ?? payload.startTime ?? payload.releaseTime ?? null,
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    label: `${roadLabel}: ${payload.trafficAnnouncementType ?? "announcement"}`,
    feed: buildIncidentMeta({
      kind: "traffic",
      title: payload.title ?? payload.trafficAnnouncementType ?? roadLabel,
      kicker: roadLabel,
      summary: payload.locationName ?? payload.comment ?? "",
      content: [payload.comment, payload.locationName, detailList !== "n/a" ? detailList : ""].filter(Boolean).join(" "),
      tags: [
        roadLabel,
        payload.direction ?? null,
        payload.sender ?? null,
        providerLabel,
        ...(Array.isArray(payload.features) ? payload.features.slice(0, 3) : []),
      ],
      sources: Array.isArray(payload.sources) ? payload.sources : [],
      timestamp: payload.startTime ?? payload.releaseTime ?? payload.endTime,
    }),
    rows: [
      ["Type", "Road traffic announcement"],
      ["Provider", providerLabel],
      ["Category", payload.trafficAnnouncementType ?? "n/a"],
      ["Road", roadLabel],
      ["Location", payload.locationName ?? "n/a"],
      ["Direction", payload.direction ?? "n/a"],
      ["Details", detailList],
      ["Comment", payload.comment ?? "n/a"],
      ["Starts", formatEventTimestamp(payload.startTime ?? payload.releaseTime)],
      ["Ends", formatEventTimestamp(payload.endTime)],
      ["Sender", payload.sender ?? "n/a"],
      ["Coverage", payload.providerCoverage ?? "n/a"],
    ],
  });
}

async function fetchAviationWeather(product, extraParams = {}, requestContext = null) {
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(
    `/api/aviation-weather?${buildQuery({
      ...bounds,
      product,
      ...extraParams,
    })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || `${product} feed error`);
  }
  return payload;
}

function stopMaritime() {
  mapAdapter.clearShips();
  dom.shipMetric.textContent = "0";
}

function stopIncidents() {
  mapAdapter.clearIncidents();
  layerState.signalIncidents = [];
  layerState.clusteredIncidents = [];
  layerState.activeIncidentId = null;
  hideIncidentDialog();
  dom.eventMetric.textContent = "0";
  dom.eventCount.textContent = "0";
  renderIncidentFeed();
  removeStatus("incidents");
  removeStatus("metar");
  removeStatus("taf");
  removeStatus("sigmet");
  removeStatus("gairmet");
  removeStatus("pirep");
  removeStatus("notam");
  removeStatus("traffic");
  removeStatus("earthquakes");
  removeStatus("water");
  removeStatus("events");
  removeStatus("firms");
  removeStatus("air-quality");
  removeStatus("nws");
  removeStatus("hurricanes");
  removeStatus("cap");
  removeStatus("gdelt");
}

function stopWeatherLayers() {
  mapAdapter.setRadarVisible?.(false);
  mapAdapter.setEmodnetVisible?.(false);
  mapAdapter.clearSurfaceObservations?.();
  removeStatus("radar");
  removeStatus("emodnet");
  removeStatus("surface-observations");
}

async function refreshRadar() {
  const enabled = Boolean(dom.noaaRadarToggle?.checked);
  mapAdapter.setRadarVisible?.(enabled);
  if (!enabled) {
    removeStatus("radar");
    return;
  }

  mapAdapter.refreshRadar?.();
  setStatus("radar", "NOAA radar active", "Radar base reflectivity imagery overlay is enabled.", "ok");
}

async function refreshEmodnet() {
  const enabled = Boolean(dom.emodnetToggle?.checked);
  mapAdapter.setEmodnetVisible?.(enabled);
  if (!enabled) {
    removeStatus("emodnet");
    return;
  }

  mapAdapter.refreshEmodnet?.();
  setStatus(
    "emodnet",
    "EMODnet density active",
    "EMODnet Human Activities annual all-vessel route density overlay is enabled.",
    "ok",
  );
}

async function refreshSurfaceObservations(requestContext = null) {
  const ownsRequestContext = !requestContext;
  requestContext ??= beginRequest("surface-observations");
  if (!dom.surfaceObservationsToggle?.checked) {
    mapAdapter.clearSurfaceObservations?.();
    removeStatus("surface-observations");
    if (ownsRequestContext) {
      requestContext.finish();
    }
    return;
  }

  try {
    setRefreshState("Surface Observations");
    const bounds = getActiveBounds();
    updateBoundsLabel(bounds);
    const response = await fetch(`/api/surface-observations?${buildQuery({ ...bounds, limit: "250" })}`, {
      signal: requestContext.signal,
    });
    const payload = await response.json();
    requestContext.throwIfStale();
    if (!response.ok || payload.error) {
      throw new Error(payload.detail || payload.error || "Surface observations feed error");
    }

    const liveIds = new Set();
    for (const observationPayload of payload.observations ?? []) {
      const observation = parseSurfaceObservation(observationPayload);
      if (!observation) {
        continue;
      }
      liveIds.add(observation.id);
      mapAdapter.upsertSurfaceObservation?.(observation);
    }
    requestContext.throwIfStale();
    mapAdapter.removeMissingSurfaceObservations?.(liveIds);

    setStatus(
      "surface-observations",
      "Surface observations active",
      `${liveIds.size} NOAA surface observations in the current view.`,
      liveIds.size ? "ok" : "warn",
    );
  } catch (error) {
    if (!isAbortError(error)) {
      throw error;
    }
  } finally {
    if (ownsRequestContext) {
      requestContext.finish();
    }
  }
}

async function refreshMetars(requestContext = null) {
  if (!dom.metarToggle.checked) {
    return [];
  }

  setRefreshState("METAR");
  const payload = await fetchAviationWeather("metar", {}, requestContext);
  const incidents = (payload.features ?? []).map(parseMetar).filter(Boolean);
  setStatus(
    "metar",
    "METAR layer active",
    `${incidents.length} airport observations from AviationWeather.gov in the current view.`,
    "ok",
  );
  return incidents;
}

async function refreshTafs(requestContext = null) {
  if (!dom.tafToggle.checked) {
    return [];
  }

  setRefreshState("TAF");
  const payload = await fetchAviationWeather("taf", {}, requestContext);
  const incidents = (payload.features ?? []).map(parseTaf).filter(Boolean);
  setStatus(
    "taf",
    "TAF layer active",
    `${incidents.length} terminal forecasts from AviationWeather.gov in the current view.`,
    "ok",
  );
  return incidents;
}

async function refreshSigmets(requestContext = null) {
  if (!dom.sigmetToggle.checked) {
    return [];
  }

  setRefreshState("SIGMET");
  const [conusPayload, internationalPayload] = await Promise.all([
    fetchAviationWeather("sigmet", {}, requestContext),
    fetchAviationWeather("isigmet", {}, requestContext),
  ]);
  const incidents = [
    ...(conusPayload.features ?? []).map((feature) => parseSigmet(feature, "SIGMET")),
    ...(internationalPayload.features ?? []).map((feature) => parseSigmet(feature, "Intl SIGMET")),
  ].filter(Boolean);

  setStatus(
    "sigmet",
    "SIGMET layer active",
    `${incidents.length} CONUS and international SIGMET hazards from AviationWeather.gov.`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshGairmets(requestContext = null) {
  if (!dom.gairmetToggle.checked) {
    return [];
  }

  setRefreshState("G-AIRMET");
  const payload = await fetchAviationWeather("gairmet", {}, requestContext);
  const incidents = (payload.features ?? []).map(parseGairmet).filter(Boolean);
  setStatus(
    "gairmet",
    "G-AIRMET layer active",
    `${incidents.length} graphical AIRMET hazard areas from AviationWeather.gov.`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshPireps(requestContext = null) {
  if (!dom.pirepToggle.checked) {
    return [];
  }

  setRefreshState("PIREP");
  const payload = await fetchAviationWeather("pirep", { age: "3" }, requestContext);
  const incidents = (payload.features ?? []).map(parsePirep).filter(Boolean);
  setStatus(
    "pirep",
    "PIREP layer active",
    `${incidents.length} recent pilot reports from AviationWeather.gov in the current view.`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshNotams(requestContext = null) {
  if (!dom.notamToggle.checked) {
    return [];
  }

  setRefreshState("NOTAM");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(`/api/notams?${buildQuery(bounds)}`, requestContext ? { signal: requestContext.signal } : undefined);
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "NOTAM feed error");
  }

  const incidents = (payload.areas ?? []).map(parseNotamArea).filter(Boolean);
  const hiddenNoticeSummary = payload.noShapeCount
    ? ` ${payload.noShapeCount} active FAA notices currently have no published area geometry and are not drawn.`
    : "";

  setStatus(
    "notam",
    "NOTAM layer active",
    `${incidents.length} FAA NOTAM/TFR areas in the current view.${hiddenNoticeSummary}`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshTraffic(requestContext = null) {
  if (!dom.trafficToggle.checked) {
    return [];
  }

  setRefreshState("Traffic");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(`/api/traffic?${buildQuery(bounds)}`, requestContext ? { signal: requestContext.signal } : undefined);
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "Traffic feed error");
  }

  const incidents = [];
  for (const event of payload.events ?? []) {
    const incident = parseTrafficEvent(event);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  const sourceSummary = Array.isArray(payload.sources) && payload.sources.length
    ? payload.sources.map((source) => `${source.source} (${source.count})`).join(", ")
    : "No active traffic providers";
  const warningSummary = Array.isArray(payload.warnings) && payload.warnings.length
    ? ` Partial provider failures: ${payload.warnings.join("; ")}`
    : "";

  setStatus(
    "traffic",
    "Road traffic active",
    `${incidents.length} traffic events within the current view from ${sourceSummary}.${warningSummary}`,
    "ok",
  );
  return incidents;
}

async function refreshMaritime() {
  if (!dom.maritimeToggle.checked) {
    return;
  }

  const requestContext = beginRequest("maritime");

  try {
    const bounds = getActiveBounds();
    updateBoundsLabel(bounds);
    const response = await fetch(`/api/maritime?${buildQuery(bounds)}`, { signal: requestContext.signal });
    const payload = await response.json();
    requestContext.throwIfStale();
    if (!response.ok || payload.error) {
      throw new Error(payload.detail || payload.error || "Maritime feed error");
    }

    const liveIds = new Set();
    for (const vessel of payload.vessels ?? []) {
      const ship = parseShipMessage(vessel);
      if (!ship) {
        continue;
      }
      liveIds.add(ship.mmsi);
      mapAdapter.upsertShip(ship);
    }

    requestContext.throwIfStale();
    mapAdapter.removeMissingShips?.(liveIds);
    dom.shipMetric.textContent = layerState.ships.size.toLocaleString();
    const sourceSummary = Array.isArray(payload.sources) && payload.sources.length
      ? payload.sources.map((source) => `${source.source} (${source.count})`).join(", ")
      : payload.source ?? "No active maritime providers";
    const warningSummary = Array.isArray(payload.warnings) && payload.warnings.length
      ? ` Partial provider failures: ${payload.warnings.join("; ")}`
      : "";
    setStatus(
      "maritime",
      "Maritime layer active",
      `${layerState.ships.size} vessels within the current view from ${sourceSummary}.${warningSummary}`,
      "ok",
    );
  } catch (error) {
    if (!isAbortError(error)) {
      throw error;
    }
  } finally {
    requestContext.finish();
  }
}

async function refreshEarthquakes(requestContext = null) {
  if (!dom.earthquakesToggle.checked) {
    return [];
  }

  setRefreshState("Earthquakes");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const minimum = dom.earthquakeMinimum.value;
  const period = dom.earthquakePeriod.value;
  const minMagnitude = minimum === "significant" ? "6" : minimum === "all" ? "0" : minimum;
  const response = await fetch(
    `/api/earthquakes?${buildQuery({
      ...bounds,
      minimum,
      period,
      minMagnitude,
    })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "Earthquake feed error");
  }

  const incidents = [];
  for (const event of payload.events ?? []) {
    const incident = parseEarthquake(event);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "earthquakes",
    "Earthquake layer active",
    `${incidents.length} earthquakes from USGS ${payload.feed}.`,
    "ok",
  );
  return incidents;
}

function isWaterServicesBoundsSupported(bounds) {
  if (!bounds) {
    return false;
  }

  const latSpan = Math.abs(Number(bounds.lamax) - Number(bounds.lamin));
  const lonSpan = Math.abs(Number(bounds.lomax) - Number(bounds.lomin));
  return latSpan <= 2 && lonSpan <= 1;
}

async function refreshWaterServices(requestContext = null) {
  if (!dom.waterServicesToggle.checked) {
    return [];
  }

  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  if (!isWaterServicesBoundsSupported(bounds)) {
    setStatus(
      "water",
      "USGS water waiting for zoom",
      "Zoom in further or use Find before enabling USGS Water. The source only supports city-scale bounds, so broader views are held back before the upstream API rejects them.",
      "warn",
    );
    return [];
  }

  setRefreshState("USGS Water");
  const response = await fetch(
    `/api/water-services?${buildQuery({
      ...bounds,
      maxSites: "250",
      maxAgeHours: "72",
    })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "USGS water services feed error");
  }

  const incidents = [];
  for (const gauge of payload.gauges ?? []) {
    const incident = parseWaterGauge(gauge);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "water",
    "USGS water active",
    `${incidents.length} recent USGS gauges in the current view with streamflow and/or gage height.`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshMarineObservations(requestContext = null) {
  if (!dom.marineObservationsToggle.checked) {
    return [];
  }

  setRefreshState("Marine Stations");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(
    `/api/marine-observations?${buildQuery({ ...bounds, maxStations: "250" })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "Marine observations feed error");
  }

  const incidents = [];
  for (const station of payload.stations ?? []) {
    const incident = parseMarineObservation(station);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  const sourceSummary = Array.isArray(payload.sources) && payload.sources.length
    ? payload.sources.map((source) => `${source.source} (${source.count})`).join(", ")
    : payload.source ?? "No active marine observation providers";
  const warningSummary = Array.isArray(payload.warnings) && payload.warnings.length
    ? ` Partial provider failures: ${payload.warnings.join("; ")}`
    : "";

  setStatus(
    "marine-observations",
    "Marine stations active",
    `${incidents.length} marine stations in the current view from ${sourceSummary}.${warningSummary}`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshEvents(requestContext = null) {
  if (!dom.eventsToggle.checked) {
    return [];
  }

  setRefreshState("Natural Events");
  const categories = getEnabledEventCategories();
  if (!categories.length) {
    removeStatus("events");
    return [];
  }

  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(
    `/api/events?${buildQuery({
      ...bounds,
      categories: categories.join(","),
      days: dom.eventDays.value,
    })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "Natural event feed error");
  }

  const incidents = [];
  for (const event of payload.events ?? []) {
    const incident = parseNaturalEvent(event);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  const sourceSummary = Array.isArray(payload.sources) && payload.sources.length
    ? payload.sources.map((source) => `${source.source} (${source.count})`).join(", ")
    : payload.source ?? "No active event providers";
  const warningSummary = Array.isArray(payload.warnings) && payload.warnings.length
    ? ` Partial provider failures: ${payload.warnings.join("; ")}`
    : "";
  setStatus(
    "events",
    "Natural events active",
    `${incidents.length} mapped events across ${payload.categories.join(", ")} from ${sourceSummary}.${warningSummary}`,
    "ok",
  );
  return incidents;
}

async function refreshFirms(requestContext = null) {
  if (!dom.eventsToggle.checked || !dom.eventFilterWildfires.checked) {
    removeStatus("firms");
    return [];
  }

  if (!layerState.config?.hasFirmsMapKey) {
    removeStatus("firms");
    return [];
  }

  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const dayRange = Math.max(1, Math.min(5, Number(dom.eventDays.value) || 1));
  const response = await fetch(
    `/api/firms?${buildQuery({ ...bounds, dayRange })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "NASA FIRMS feed error");
  }

  const incidents = [];
  for (const detection of payload.detections ?? []) {
    const incident = parseFirmsDetection(detection);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "firms",
    "NASA FIRMS active",
    incidents.length
      ? `${incidents.length} FIRMS wildfire hotspots from ${Array.isArray(payload.sensors) ? payload.sensors.join(", ") : "configured VIIRS sensors"}.`
      : "No FIRMS wildfire hotspots matched the current view.",
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshAirQuality(requestContext = null) {
  if (!dom.airQualityToggle.checked) {
    return [];
  }

  setRefreshState("Air Quality");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(
    `/api/air-quality?${buildQuery({ ...bounds, hours: "1" })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "Air quality feed error");
  }

  const incidents = [];
  for (const observation of payload.observations ?? []) {
    const incident = parseAirQualityObservation(observation);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "air-quality",
    "Air quality active",
    `${incidents.length} AirNow monitor summaries in the current view across ${(payload.parameters ?? []).join(", ")}.`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshNwsAlerts(requestContext = null) {
  if (!dom.nwsAlertsToggle.checked) {
    return [];
  }

  setRefreshState("NWS Alerts");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(`/api/nws-alerts?${buildQuery(bounds)}`, requestContext ? { signal: requestContext.signal } : undefined);
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "NWS alerts feed error");
  }

  const incidents = [];
  for (const alert of payload.alerts ?? []) {
    const incident = parseNwsAlert(alert);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "nws",
    "NWS alerts active",
    `${incidents.length} NOAA / NWS alert geometries in the current view.`,
    "ok",
  );
  return incidents;
}

async function refreshCapAlerts(requestContext = null) {
  if (!dom.globalCapToggle.checked) {
    return [];
  }

  setRefreshState("Global CAP");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(`/api/cap-alerts?${buildQuery(bounds)}`, requestContext ? { signal: requestContext.signal } : undefined);
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "CAP feed error");
  }

  const incidents = [];
  for (const alert of payload.alerts ?? []) {
    const incident = parseCapAlert(alert);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "cap",
    "Global CAP active",
    `${incidents.length} CAP alert geometries from ${(payload.feeds ?? []).map((feed) => feed.label).join(", ") || "selected feeds"}${
      (payload.feedErrors ?? []).length
        ? `; degraded sources: ${(payload.feedErrors ?? []).map((feed) => feed.label).join(", ")}`
        : ""
    }.`,
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshHurricanes(requestContext = null) {
  if (!dom.hurricanesToggle.checked) {
    return [];
  }

  setRefreshState("Hurricanes");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(`/api/hurricanes?${buildQuery(bounds)}`, requestContext ? { signal: requestContext.signal } : undefined);
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "Hurricane track feed error");
  }

  const incidents = [];
  for (const storm of payload.storms ?? []) {
    const incident = parseHurricaneTrack(storm);
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "hurricanes",
    "Hurricane tracks active",
    incidents.length
      ? `${incidents.length} NOAA / NHC tropical cyclone track items from ${payload.activeProducts} active products.`
      : "No active NHC tropical cyclone track geometries matched the current view.",
    incidents.length ? "ok" : "warn",
  );
  return incidents;
}

async function refreshGdelt(requestContext = null) {
  if (!dom.gdeltToggle.checked) {
    return [];
  }

  const baseQuery = dom.gdeltQuery.value.trim();
  setRefreshState("GDELT");
  const bounds = getActiveBounds();
  updateBoundsLabel(bounds);
  const response = await fetch(
    `/api/gdelt?${buildQuery({
      ...bounds,
      mode: "signals",
      query: baseQuery,
      timespan: "720",
      maxPoints: "250",
    })}`,
    requestContext ? { signal: requestContext.signal } : undefined,
  );
  const payload = await response.json();
  requestContext?.throwIfStale();
  if (!response.ok || payload.error) {
    throw new Error(payload.detail || payload.error || "GDELT feed error");
  }

  const incidents = [];
  for (const event of payload.events ?? []) {
    const incident = parseGdeltEvent({
      ...event,
      query: payload.baseQuery,
    });
    if (!incident) {
      continue;
    }
    incidents.push(incident);
  }

  setStatus(
    "gdelt",
    "GDELT layer active",
    `${incidents.length} curated GDELT crime/security signals from the last 12 hours${payload.baseQuery ? ` plus "${payload.baseQuery}"` : ""}${payload.viewportScoped ? " within the current viewport" : ""}.`,
    "ok",
  );
  return incidents;
}

function getEnabledIncidentRefreshers() {
  return [
    { key: "metar", enabled: dom.metarToggle.checked, refresh: refreshMetars },
    { key: "taf", enabled: dom.tafToggle.checked, refresh: refreshTafs },
    { key: "sigmet", enabled: dom.sigmetToggle.checked, refresh: refreshSigmets },
    { key: "gairmet", enabled: dom.gairmetToggle.checked, refresh: refreshGairmets },
    { key: "pirep", enabled: dom.pirepToggle.checked, refresh: refreshPireps },
    { key: "notam", enabled: dom.notamToggle.checked, refresh: refreshNotams },
    { key: "traffic", enabled: dom.trafficToggle.checked, refresh: refreshTraffic },
    { key: "earthquakes", enabled: dom.earthquakesToggle.checked, refresh: refreshEarthquakes },
    { key: "water", enabled: dom.waterServicesToggle.checked, refresh: refreshWaterServices },
    { key: "marine-observations", enabled: dom.marineObservationsToggle.checked, refresh: refreshMarineObservations },
    { key: "events", enabled: dom.eventsToggle.checked, refresh: refreshEvents },
    { key: "firms", enabled: dom.eventsToggle.checked && dom.eventFilterWildfires.checked, refresh: refreshFirms },
    { key: "air-quality", enabled: dom.airQualityToggle.checked, refresh: refreshAirQuality },
    { key: "nws", enabled: dom.nwsAlertsToggle.checked, refresh: refreshNwsAlerts },
    { key: "cap", enabled: dom.globalCapToggle.checked, refresh: refreshCapAlerts },
    { key: "hurricanes", enabled: dom.hurricanesToggle.checked, refresh: refreshHurricanes },
    { key: "gdelt", enabled: dom.gdeltToggle.checked, refresh: refreshGdelt },
  ];
}

async function refreshIncidentLayers() {
  if (
    !dom.noaaRadarToggle?.checked &&
    !dom.emodnetToggle?.checked &&
    !dom.surfaceObservationsToggle?.checked &&
    !dom.metarToggle.checked &&
    !dom.tafToggle.checked &&
    !dom.sigmetToggle.checked &&
    !dom.gairmetToggle.checked &&
    !dom.pirepToggle.checked &&
    !dom.notamToggle.checked &&
    !dom.trafficToggle.checked &&
    !dom.earthquakesToggle.checked &&
    !dom.waterServicesToggle.checked &&
    !dom.marineObservationsToggle.checked &&
    !dom.eventsToggle.checked &&
    !dom.airQualityToggle.checked &&
    !dom.nwsAlertsToggle.checked &&
    !dom.globalCapToggle.checked &&
    !dom.hurricanesToggle.checked &&
    !dom.gdeltToggle.checked
  ) {
    stopIncidents();
    stopWeatherLayers();
    removeStatus("metar");
    removeStatus("taf");
    removeStatus("sigmet");
    removeStatus("gairmet");
    removeStatus("pirep");
    removeStatus("notam");
    removeStatus("traffic");
    removeStatus("earthquakes");
    removeStatus("water");
    removeStatus("marine-observations");
    removeStatus("events");
    removeStatus("firms");
    removeStatus("air-quality");
    removeStatus("nws");
    removeStatus("cap");
    removeStatus("hurricanes");
    removeStatus("gdelt");
    return;
  }

  const requestContext = beginRequest("incidents");
  layerState.eventRefreshInFlight = true;

  try {
    const nextIncidents = [];
    const incidentRefreshers = getEnabledIncidentRefreshers();

    await refreshRadar();
    await refreshEmodnet();

    if (dom.surfaceObservationsToggle?.checked) {
      await refreshSurfaceObservations(requestContext);
    } else {
      mapAdapter.clearSurfaceObservations?.();
      removeStatus("surface-observations");
    }

    const enabledRefreshers = incidentRefreshers.filter((refresher) => refresher.enabled);
    incidentRefreshers
      .filter((refresher) => !refresher.enabled)
      .forEach((refresher) => removeStatus(refresher.key));

    const refreshResults = await Promise.allSettled(
      enabledRefreshers.map(async (refresher) => ({
        key: refresher.key,
        incidents: await refresher.refresh(requestContext),
      })),
    );

    requestContext.throwIfStale();

    const refreshFailures = [];
    for (const [index, result] of refreshResults.entries()) {
      if (result.status === "fulfilled") {
        nextIncidents.push(...result.value.incidents);
        continue;
      }

      const key = enabledRefreshers[index]?.key ?? "incidents";
      const reason = result.reason instanceof Error ? result.reason : new Error(String(result.reason));
      if (isAbortError(reason)) {
        throw reason;
      }
      refreshFailures.push({ key, message: reason.message });
      setStatus(key, "Incident source error", reason.message, "error");
    }

    if (refreshFailures.length) {
      const summary = refreshFailures.map((failure) => `${failure.key}: ${failure.message}`).join(" | ");
      setStatus("incidents", "Incident feed partially updated", summary, "warn");
    } else {
      removeStatus("incidents");
    }

    const consolidatedSignals = consolidateIncidents(nextIncidents);
    const clusteredIncidents = buildIncidentClusters(consolidatedSignals);
    layerState.signalIncidents = consolidatedSignals;
    layerState.clusteredIncidents = clusteredIncidents;
    syncIncidentMapLayer();
    requestContext.throwIfStale();
    renderIncidentFeed();
  } catch (error) {
    if (!isAbortError(error)) {
      throw error;
    }
  } finally {
    if (requestContext.isCurrent()) {
      layerState.eventRefreshInFlight = false;
    }
    requestContext.finish();
    setRefreshState("Idle");
  }
}

function scheduleViewportRefresh() {
  clearTimeout(layerState.refreshDebounce);
  layerState.refreshDebounce = window.setTimeout(() => {
    refreshFlights().catch((error) => {
      setStatus("flights", "Flight layer error", error.message, "error");
    });

    if (dom.maritimeToggle.checked) {
      refreshMaritime().catch((error) => {
        setStatus("maritime", "Maritime layer error", error.message, "error");
      });
    }

    if (
      dom.noaaRadarToggle?.checked ||
      dom.emodnetToggle?.checked ||
      dom.surfaceObservationsToggle?.checked ||
      dom.metarToggle.checked ||
      dom.tafToggle.checked ||
      dom.sigmetToggle.checked ||
      dom.gairmetToggle.checked ||
      dom.pirepToggle.checked ||
      dom.notamToggle.checked ||
      dom.trafficToggle.checked ||
      dom.earthquakesToggle.checked ||
      dom.waterServicesToggle.checked ||
      dom.marineObservationsToggle.checked ||
      dom.eventsToggle.checked ||
      dom.airQualityToggle.checked ||
      dom.nwsAlertsToggle.checked ||
      dom.globalCapToggle.checked ||
      dom.hurricanesToggle.checked ||
      dom.gdeltToggle.checked
    ) {
      refreshIncidentLayers().catch((error) => {
        setStatus("incidents", "Incident layer error", error.message, "error");
      });
    }

  }, 500);
}

function startPolling() {
  clearInterval(layerState.flightTimer);
  clearInterval(layerState.satelliteTimer);
  clearInterval(layerState.maritimeTimer);
  clearInterval(layerState.eventTimer);

  layerState.flightTimer = window.setInterval(() => {
    refreshFlights().catch((error) => {
      setStatus("flights", "Flight layer error", error.message, "error");
    });
  }, 12000);

  layerState.satelliteTimer = window.setInterval(updateSatellites, 1000);
  layerState.maritimeTimer = window.setInterval(() => {
    refreshMaritime().catch((error) => {
      if (dom.maritimeToggle.checked) {
        setStatus("maritime", "Maritime layer error", error.message, "error");
      }
    });
  }, 60000);

  layerState.eventTimer = window.setInterval(() => {
    refreshIncidentLayers().catch((error) => {
      if (
        dom.noaaRadarToggle?.checked ||
        dom.emodnetToggle?.checked ||
        dom.surfaceObservationsToggle?.checked ||
        dom.metarToggle.checked ||
        dom.tafToggle.checked ||
        dom.sigmetToggle.checked ||
        dom.gairmetToggle.checked ||
        dom.pirepToggle.checked ||
        dom.notamToggle.checked ||
        dom.trafficToggle.checked ||
        dom.earthquakesToggle.checked ||
        dom.waterServicesToggle.checked ||
        dom.marineObservationsToggle.checked ||
        dom.eventsToggle.checked ||
        dom.airQualityToggle.checked ||
        dom.nwsAlertsToggle.checked ||
        dom.globalCapToggle.checked ||
        dom.hurricanesToggle.checked ||
        dom.gdeltToggle.checked
      ) {
        setStatus("incidents", "Incident layer error", error.message, "error");
      }
    });
  }, 60000);
}

async function refreshAll() {
  try {
    if (dom.flightsToggle.checked) {
      await refreshFlights();
    } else {
      mapAdapter.clearFlights();
      dom.flightMetric.textContent = "0";
    }
  } catch (error) {
    setStatus("flights", "Flight layer error", error.message, "error");
  }

  try {
    await reloadSatellites();
  } catch (error) {
    setStatus("satellites", "Satellite layer error", error.message, "error");
  }

  if (dom.maritimeToggle.checked) {
    try {
      await refreshMaritime();
    } catch (error) {
      setStatus("maritime", "Maritime layer error", error.message, "error");
    }
  } else {
    stopMaritime();
  }

  try {
    await refreshIncidentLayers();
  } catch (error) {
    setStatus("incidents", "Incident layer error", error.message, "error");
  }
}

dom.flightsToggle.addEventListener("change", () => {
  if (!dom.flightsToggle.checked) {
    mapAdapter.clearFlights();
    dom.flightMetric.textContent = "0";
    removeStatus("flights");
    return;
  }
  refreshFlights().catch((error) => setStatus("flights", "Flight layer error", error.message, "error"));
});

dom.metarToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("metar", "METAR layer error", error.message, "error"));
});

dom.tafToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("taf", "TAF layer error", error.message, "error"));
});

dom.sigmetToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("sigmet", "SIGMET layer error", error.message, "error"));
});

dom.gairmetToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("gairmet", "G-AIRMET layer error", error.message, "error"));
});

dom.pirepToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("pirep", "PIREP layer error", error.message, "error"));
});

dom.notamToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("notam", "NOTAM layer error", error.message, "error"));
});

dom.satellitesToggle.addEventListener("change", () => {
  reloadSatellites().catch((error) => setStatus("satellites", "Satellite layer error", error.message, "error"));
});

dom.maritimeToggle.addEventListener("change", () => {
  if (dom.maritimeToggle.checked) {
    refreshMaritime().catch((error) => setStatus("maritime", "Maritime layer error", error.message, "error"));
  } else {
    stopMaritime();
    removeStatus("maritime");
  }
});

dom.trafficToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("traffic", "Traffic layer error", error.message, "error"));
});

dom.earthquakesToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("earthquakes", "Earthquake layer error", error.message, "error"));
});

dom.eventsToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("events", "Event layer error", error.message, "error"));
});

dom.airQualityToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("air-quality", "Air quality layer error", error.message, "error"));
});

dom.waterServicesToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("water", "USGS water error", error.message, "error"));
});

dom.marineObservationsToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) =>
    setStatus("marine-observations", "Marine stations error", error.message, "error"));
});

dom.nwsAlertsToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("nws", "NWS alerts error", error.message, "error"));
});

dom.noaaRadarToggle?.addEventListener("change", () => {
  refreshRadar().catch((error) => setStatus("radar", "Radar layer error", error.message, "error"));
});

dom.emodnetToggle?.addEventListener("change", () => {
  refreshEmodnet().catch((error) => setStatus("emodnet", "EMODnet layer error", error.message, "error"));
});

dom.surfaceObservationsToggle?.addEventListener("change", () => {
  refreshSurfaceObservations().catch((error) =>
    setStatus("surface-observations", "Surface observations error", error.message, "error"));
});

dom.globalCapToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("cap", "CAP layer error", error.message, "error"));
});

dom.hurricanesToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("hurricanes", "Hurricane layer error", error.message, "error"));
});

dom.gdeltToggle.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("gdelt", "GDELT layer error", error.message, "error"));
});

dom.militaryFilter.addEventListener("change", () => {
  refreshAll();
});

dom.satelliteGroup.addEventListener("change", () => {
  reloadSatellites().catch((error) => setStatus("satellites", "Satellite layer error", error.message, "error"));
});

dom.satelliteLimit.addEventListener("input", () => {
  updateSatelliteLimitUi();
});

dom.satelliteLimit.addEventListener("change", () => {
  reloadSatellites().catch((error) => setStatus("satellites", "Satellite layer error", error.message, "error"));
});

dom.earthquakePeriod.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("earthquakes", "Earthquake layer error", error.message, "error"));
});

dom.earthquakeMinimum.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("earthquakes", "Earthquake layer error", error.message, "error"));
});

dom.eventDays.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("events", "Event layer error", error.message, "error"));
});

dom.eventFilterWildfires.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("events", "Event layer error", error.message, "error"));
});

dom.eventFilterStorms.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("events", "Event layer error", error.message, "error"));
});

dom.eventFilterVolcanoes.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("events", "Event layer error", error.message, "error"));
});

dom.gdeltQuery.addEventListener("change", () => {
  refreshIncidentLayers().catch((error) => setStatus("gdelt", "GDELT layer error", error.message, "error"));
});

dom.resetView.addEventListener("click", () => {
  clearFocusArea();
  mapAdapter.resetView();
  window.setTimeout(() => {
    scheduleViewportRefresh();
  }, 1200);
});

dom.refreshNow.addEventListener("click", () => {
  refreshAll();
  setPanelOpen(false);
});

dom.incidentFeedToggle.addEventListener("click", () => {
  setIncidentFeedCollapsed(!layerState.incidentFeedCollapsed);
});

dom.incidentTabSignals?.addEventListener("click", () => {
  setIncidentFeedMode("signals");
});

dom.incidentTabClusters?.addEventListener("click", () => {
  setIncidentFeedMode("clusters");
});

dom.incidentClusterHelpToggle?.addEventListener("click", () => {
  if (layerState.incidentFeedMode !== "clusters") {
    return;
  }
  layerState.incidentClusterHelpOpen = !layerState.incidentClusterHelpOpen;
  syncIncidentClusterHelp();
});

dom.incidentFeedList.addEventListener("click", (event) => {
  const sourceLink = event.target.closest(".incident-feed__source");
  if (sourceLink) {
    return;
  }

  const card = event.target.closest("[data-incident-id]");
  if (!card) {
    return;
  }

  focusIncident(card.getAttribute("data-incident-id"));
});

dom.incidentFeedList.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  if (event.target.closest(".incident-feed__source")) {
    return;
  }

  const card = event.target.closest("[data-incident-id]");
  if (!card) {
    return;
  }

  event.preventDefault();
  focusIncident(card.getAttribute("data-incident-id"));
});

setIncidentFeedMode(layerState.incidentFeedMode);

dom.locationSearchButton.addEventListener("click", () => {
  searchLocation().catch((error) => setStatus("search", "Location search error", error.message, "error"));
  setPanelOpen(false);
});

dom.locationSearch.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") {
    return;
  }
  event.preventDefault();
  searchLocation().catch((error) => setStatus("search", "Location search error", error.message, "error"));
});

dom.locationSearchClear.addEventListener("click", () => {
  clearFocusArea();
  refreshAll();
  setPanelOpen(false);
});

dom.incidentDialogClose?.addEventListener("click", () => {
  hideIncidentDialog();
});

dom.incidentDialogHandle?.addEventListener("pointerdown", startIncidentDialogDrag);
dom.incidentDialogHandle?.addEventListener("pointermove", moveIncidentDialogDrag);
dom.incidentDialogHandle?.addEventListener("pointerup", endIncidentDialogDrag);
dom.incidentDialogHandle?.addEventListener("pointercancel", endIncidentDialogDrag);

dom.regionToggle?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-region]");
  if (!button) {
    return;
  }

  applyRegionPreset(button.dataset.region).catch((error) => {
    setStatus("search", "Region scope error", error.message, "error");
  });
  setPanelOpen(false);
});

dom.panelOpen.addEventListener("click", () => {
  setPanelOpen(!document.body.classList.contains("panel-open"));
});

dom.panelClose.addEventListener("click", () => {
  setPanelOpen(false);
});

dom.panelBackdrop.addEventListener("click", () => {
  setPanelOpen(false);
});

window.addEventListener("resize", () => {
  syncResponsiveUi();
  applyIncidentDialogPosition();
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (layerState.incidentDialogOpen) {
      hideIncidentDialog();
      return;
    }
    setPanelOpen(false);
  }
});

dom.qualityProfile.addEventListener("change", () => {
  layerState.qualityProfile = dom.qualityProfile.value;
  applyQualityProfile();
  reloadSatellites().catch((error) => setStatus("satellites", "Satellite layer error", error.message, "error"));
  scheduleViewportRefresh();
});
dom.mapStyle?.addEventListener("change", () => {
  applyMapStyle(dom.mapStyle.value);
});

initCollapsibleSections();
initDatasourceCardIcons();
syncResponsiveUi();
renderStatuses();
updateClock();
setInterval(updateClock, 1000);

layerState.mapStyle = getStoredMapStyle() ?? dom.mapStyle?.value ?? "dark";
if (dom.mapStyle) {
  dom.mapStyle.value = layerState.mapStyle;
}
mapAdapter = detectMapAdapter();
layerState.mapMode = mapAdapter.mode;
layerState.qualityProfile = dom.qualityProfile.value;
dom.renderMode.textContent = mapAdapter.mode === "cesium" ? "3D Globe" : "2D Compatibility";
dom.renderNote.textContent =
  mapAdapter.mode === "cesium"
    ? "3D globe was explicitly requested. If rendering becomes unstable, remove ?mode=globe from the URL."
    : "Leaflet is active by default to avoid DRI3, SWGL, and framebuffer rendering problems.";
dom.scopeMode.textContent = mapAdapter.mode === "cesium" ? "Globe viewport" : "Map viewport";
updateSatelliteLimitUi();
renderRegionPreset();
updateSearchScopeUi();
setIncidentFeedCollapsed(false);
renderIncidentFeed();
applyMapStyle(layerState.mapStyle);

mapAdapter.onViewChanged(scheduleViewportRefresh);

await loadConfig();
applyQualityProfile();
startPolling();
await refreshAll();
