"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

type Marker = { name: string; coords: [number, number] };
type LeafletMap = {
  map: (element: HTMLElement, options: Record<string, unknown>) => {
    setView: (coords: [number, number], zoom: number) => unknown;
    remove: () => void;
  };
  tileLayer: (url: string, options: Record<string, unknown>) => { addTo: (map: unknown) => unknown };
  circleMarker: (coords: [number, number], options: Record<string, unknown>) => {
    addTo: (map: unknown) => { bindTooltip: (label: string) => { on: (event: string, callback: () => void) => unknown } };
  };
};

const places: Marker[] = [
  { name: "Main Market", coords: [6.150, 6.777] },
  { name: "Ochanja", coords: [6.137, 6.784] },
  { name: "Upper Iweka", coords: [6.134, 6.793] },
  { name: "Bridge Head", coords: [6.135, 6.765] },
  { name: "Fegge", coords: [6.128, 6.776] },
  { name: "Odoakpu", coords: [6.138, 6.778] },
  { name: "Woliwo", coords: [6.123, 6.783] },
  { name: "GRA", coords: [6.165, 6.789] },
  { name: "Omagba", coords: [6.143, 6.805] },
  { name: "Awada", coords: [6.128, 6.810] },
  { name: "Obosi", coords: [6.110, 6.820] },
  { name: "Nkpor", coords: [6.152, 6.843] },
  { name: "Ogidi", coords: [6.167, 6.867] },
  { name: "Okpoko", coords: [6.115, 6.775] },
];

declare global {
  interface Window { L?: LeafletMap }
}

export default function LocationMap({ compact = false }: { compact?: boolean }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState("Onitsha, Anambra State");
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let mapInstance: ReturnType<LeafletMap["map"]> | undefined;
    let cancelled = false;

    const initialize = () => {
      if (cancelled || !window.L || !mapElement.current || mapInstance) return;
      const L = window.L;
      mapInstance = L.map(mapElement.current, { scrollWheelZoom: false, zoomControl: true });
      mapInstance.setView([6.14, 6.805], 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstance);
      places.forEach((place) => {
        L.circleMarker(place.coords, {
          radius: 8,
          color: "#123b32",
          weight: 2,
          fillColor: "#f4bd3c",
          fillOpacity: 1,
        }).addTo(mapInstance!).bindTooltip(place.name).on("click", () => setSelected(place.name));
      });
      setMapReady(true);
    };

    if (window.L) {
      initialize();
    } else {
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
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      mapInstance?.remove();
    };
  }, []);

  return (
    <div className={compact ? "map-shell map-shell-compact" : "map-shell"}>
      <div className="map-topline">
        <span><MapPin size={15} /> Onitsha service area</span>
        <span className="map-live-label"><i /> Prototype map</span>
      </div>
      <div ref={mapElement} className="skiggo-map" role="img" aria-label="Map of Onitsha with approximate neighbourhood markers">
        {!mapReady && <div className="map-loading">Loading Onitsha map…</div>}
      </div>
      <div className="map-bottomline">
        <span><strong>{selected}</strong><small>Selected area · approximate marker</small></span>
        <span className="map-legend"><i /> Neighbourhood</span>
      </div>
    </div>
  );
}
