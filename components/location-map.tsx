"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { LocateFixed, MapPin, Search, X } from "lucide-react";

type Coordinates = [number, number];
type Marker = { name: string; coords: Coordinates };
type LeafletMap = {
  map: (element: HTMLElement, options: Record<string, unknown>) => {
    setView: (coords: Coordinates, zoom: number, options?: Record<string, unknown>) => unknown;
    remove: () => void;
    on: (event: string, callback: (event: { latlng: { lat: number; lng: number }; originalEvent?: { target?: EventTarget | null } }) => void) => unknown;
  };
  tileLayer: (url: string, options: Record<string, unknown>) => { addTo: (map: unknown) => unknown };
  circleMarker: (coords: Coordinates, options: Record<string, unknown>) => {
    addTo: (map: unknown) => {
      bindTooltip: (label: string) => { on: (event: string, callback: () => void) => unknown };
      remove: () => void;
    };
  };
};

const places: Marker[] = [
  { name: "Main Market", coords: [6.15222, 6.77500] },
  { name: "Ochanja Market", coords: [6.14169, 6.78412] },
  { name: "Upper Iweka Flyover", coords: [6.13153, 6.79378] },
  { name: "Fegge", coords: [6.13765, 6.77535] },
  { name: "Niger Bridge Head", coords: [6.13163, 6.76703] },
];

declare global {
  interface Window { L?: LeafletMap }
}

export default function LocationMap({ compact = false }: { compact?: boolean }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<ReturnType<LeafletMap["map"]> | null>(null);
  const selectedMarkerRef = useRef<{ remove: () => void } | null>(null);
  const [selected, setSelected] = useState("Onitsha, Anambra State");
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [mapError, setMapError] = useState("");

  const focusLocation = useCallback((name: string, coords: Coordinates) => {
    setSelected(name);
    setSelectedCoords(coords);
    mapRef.current?.setView(coords, 16, { animate: true });
    selectedMarkerRef.current?.remove();
    if (window.L && mapRef.current) {
      selectedMarkerRef.current = window.L.circleMarker(coords, {
        radius: 10, color: "#ffffff", weight: 3, fillColor: "#1e4927", fillOpacity: 1,
      }).addTo(mapRef.current);
    }
  }, []);

  async function searchLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchText.trim();
    if (!query) return;
    setSearching(true);
    setMapError("");
    try {
      const params = new URLSearchParams({
        q: query + ", Onitsha, Anambra, Nigeria",
        lat: "6.1435",
        lon: "6.7805",
        limit: "5",
      });
      const response = await fetch("https://photon.komoot.io/api/?" + params.toString(), {
        headers: { Accept: "application/geo+json" },
      });
      if (!response.ok) throw new Error("Location search is temporarily unavailable. Please try again.");
      const results = await response.json() as {
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: { name?: string; city?: string; district?: string; state?: string; country?: string; countrycode?: string };
        }>;
      };
      const result = results.features?.find((feature) => {
        const [longitude, latitude] = feature.geometry?.coordinates ?? [NaN, NaN];
        const properties = feature.properties ?? {};
        return properties.countrycode === "NG"
          && longitude >= 6.70 && longitude <= 6.90
          && latitude >= 6.05 && latitude <= 6.23;
      });
      if (!result?.geometry?.coordinates) throw new Error("We couldn't find that place in the Onitsha area. Try a nearby landmark or street name.");
      const [longitude, latitude] = result.geometry.coordinates;
      const coords: Coordinates = [latitude, longitude];
      const label = [result.properties?.name, result.properties?.district, result.properties?.city]
        .filter(Boolean).slice(0, 2).join(", ") || query;
      focusLocation(label, coords);
    } catch (error) {
      setMapError(error instanceof Error ? error.message : "Unable to find that location.");
    } finally {
      setSearching(false);
    }
  }

  function useMyLocation() {
    setMapError("");
    if (!navigator.geolocation) {
      setMapError("Location access is not available on this device. Search for a landmark instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => focusLocation("Your current location", [position.coords.latitude, position.coords.longitude]),
      () => setMapError("We couldn't access your location. Allow location permission or search for a landmark."),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  }

  useEffect(() => {
    let cancelled = false;
    let mapInstance: ReturnType<LeafletMap["map"]> | undefined;
    const initialize = () => {
      if (cancelled || !window.L || !mapElement.current || mapInstance) return;
      const L = window.L;
      mapInstance = L.map(mapElement.current, { scrollWheelZoom: false, zoomControl: true });
      mapRef.current = mapInstance;
      mapInstance.setView([6.1435, 6.7805], 14);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstance);
      places.forEach((place) => {
        L.circleMarker(place.coords, {
          radius: 7, color: "#1e4927", weight: 2, fillColor: "#c5edcb", fillOpacity: 1,
        }).addTo(mapInstance!).bindTooltip(place.name).on("click", () => focusLocation(place.name, place.coords));
      });
      mapInstance.on("click", (event) => {
        const target = event.originalEvent?.target as HTMLElement | null;
        if (target?.closest?.(".leaflet-interactive")) return;
        focusLocation("Pinned map location", [event.latlng.lat, event.latlng.lng]);
      });
      setMapReady(true);
    };

    if (window.L) initialize();
    else {
      if (!document.querySelector('link[data-skiggo-leaflet="true"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.dataset.skiggoLeaflet = "true";
        document.head.appendChild(link);
      }
      const existing = document.querySelector('script[data-skiggo-leaflet="true"]') as HTMLScriptElement | null;
      if (existing) existing.addEventListener("load", initialize, { once: true });
      else {
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.dataset.skiggoLeaflet = "true";
        script.onload = initialize;
        script.onerror = () => setMapError("The map library could not load. Check your connection and refresh.");
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      selectedMarkerRef.current?.remove();
      selectedMarkerRef.current = null;
      mapRef.current = null;
      mapInstance?.remove();
    };
  }, [focusLocation]);

  return (
    <div className={compact ? "map-shell map-shell-compact" : "map-shell"}>
      <div className="map-topline">
        <span><MapPin size={15} /> Onitsha service area</span>
        <span className="map-live-label"><i /> OpenStreetMap</span>
      </div>
      <form className="map-search" onSubmit={searchLocation}>
        <Search size={16} aria-hidden="true" />
        <input aria-label="Search for a location in Onitsha" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search street, market or landmark" />
        {searchText && <button type="button" className="map-clear" aria-label="Clear search" onClick={() => { setSearchText(""); setMapError(""); }}><X size={14}/></button>}
        <button type="submit" disabled={searching || !searchText.trim()}>{searching ? "Finding…" : "Find"}</button>
        <button type="button" className="map-locate" onClick={useMyLocation} aria-label="Use my current location" title="Use my current location"><LocateFixed size={16}/></button>
      </form>
      {mapError && <p className="map-error" role="status">{mapError}</p>}
      <div ref={mapElement} className="skiggo-map" role="application" aria-label="Interactive OpenStreetMap map of Onitsha. Search for a place, tap a landmark, or tap the map to place a pin.">
        {!mapReady && <div className="map-loading">Loading Onitsha map…</div>}
      </div>
      <div className="map-bottomline">
        <span><strong>{selected}</strong><small>{selectedCoords ? `Selected · ${selectedCoords[0].toFixed(5)}, ${selectedCoords[1].toFixed(5)}` : "Choose a landmark, search, or tap the map to place a pin."}</small></span>
        <span className="map-legend"><i /> Landmark</span>
      </div>
    </div>
  );
}
