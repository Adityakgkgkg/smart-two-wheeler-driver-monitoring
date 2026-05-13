"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { darkMapStyle } from "@/lib/mapStyle";
import { MapPin } from "lucide-react";
import markerImg from "@/WhatsApp Image 2026-05-13 at 6.28.32 PM.jpeg";

// Extend window to include Google Maps callback
declare global {
  interface Window {
    initGoogleMap?: () => void;
  }
}

interface MarkerData {
  lat: number;
  lng: number;
  label?: string;
  color?: string;
  pulse?: boolean;
  info?: string;
  score?: number;
  status?: string;
  iconType?: "scooter" | "dot";
}

interface FleetMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  routePath?: { lat: number; lng: number }[];
  markers?: MarkerData[];
  routeColor?: string;
  height?: string;
  showLiveMarker?: boolean;
  livePosition?: { lat: number; lng: number } | null;
  className?: string;
}

let googleMapsLoaded = false;
let googleMapsLoading = false;
const loadCallbacks: (() => void)[] = [];

function loadGoogleMaps(): Promise<void> {
  return new Promise((resolve) => {
    if (googleMapsLoaded) {
      resolve();
      return;
    }

    loadCallbacks.push(resolve);

    if (googleMapsLoading) return;
    googleMapsLoading = true;

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.error("Google Maps API key not found");
      return;
    }

    window.initGoogleMap = () => {
      googleMapsLoaded = true;
      googleMapsLoading = false;
      loadCallbacks.forEach((cb) => cb());
      loadCallbacks.length = 0;
    };

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initGoogleMap`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  });
}

export default function FleetMap({
  center = { lat: 12.9716, lng: 77.5946 },
  zoom = 13,
  routePath,
  markers,
  routeColor = "#7C5CFF",
  height = "400px",
  showLiveMarker = false,
  livePosition = null,
  className = "",
}: FleetMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const liveMarkerRef = useRef<google.maps.Marker | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  // Initialize map
  useEffect(() => {
    loadGoogleMaps()
      .then(() => {
        if (!mapRef.current) return;

        const map = new google.maps.Map(mapRef.current, {
          center,
          zoom,
          styles: darkMapStyle,
          disableDefaultUI: true,
          zoomControl: true,
          zoomControlOptions: {
            position: google.maps.ControlPosition.RIGHT_BOTTOM,
          },
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          backgroundColor: "#0B0B0D",
        });

        mapInstanceRef.current = map;
        setLoaded(true);
      })
      .catch(() => setError(true));

    return () => {
      // Cleanup markers
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
      if (polylineRef.current) polylineRef.current.setMap(null);
      if (liveMarkerRef.current) liveMarkerRef.current.setMap(null);
    };
  }, []);

  // Draw route path
  useEffect(() => {
    if (!loaded || !mapInstanceRef.current || !routePath?.length) return;

    // Remove old polyline
    if (polylineRef.current) polylineRef.current.setMap(null);

    const path = routePath.map((p) => new google.maps.LatLng(p.lat, p.lng));

    // Glow effect: background wider line
    const glowLine = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: routeColor,
      strokeOpacity: 0.15,
      strokeWeight: 12,
      map: mapInstanceRef.current,
    });

    // Main route line
    const mainLine = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: routeColor,
      strokeOpacity: 0.9,
      strokeWeight: 4,
      map: mapInstanceRef.current,
    });

    polylineRef.current = mainLine;

    // Fit bounds to route
    const bounds = new google.maps.LatLngBounds();
    path.forEach((p) => bounds.extend(p));
    mapInstanceRef.current.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });

    return () => {
      glowLine.setMap(null);
      mainLine.setMap(null);
    };
  }, [loaded, routePath, routeColor]);

  // Draw markers
  useEffect(() => {
    if (!loaded || !mapInstanceRef.current || !markers?.length) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    markers.forEach((m) => {
      const scoreColor = m.score !== undefined
        ? m.score >= 80 ? "#22C55E" : m.score >= 50 ? "#F59E0B" : "#EF4444"
        : m.color || "#7C5CFF";

      const statusDot = m.status === "active" ? "●" : "○";

      let iconToUse;
      if (m.iconType === "scooter") {
        iconToUse = {
          url: markerImg.src,
          scaledSize: new google.maps.Size(40, 40),
          anchor: new google.maps.Point(20, 40),
        };
      } else {
        iconToUse = {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="14" fill="${scoreColor}" fill-opacity="0.2" stroke="${scoreColor}" stroke-width="2"/>
              <circle cx="16" cy="16" r="6" fill="${scoreColor}"/>
              ${m.pulse ? `<circle cx="16" cy="16" r="14" fill="none" stroke="${scoreColor}" stroke-width="1.5" stroke-opacity="0.4"><animate attributeName="r" values="14;20;14" dur="2s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/></circle>` : ""}
            </svg>
          `)}`,
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16),
        };
      }

      const marker = new google.maps.Marker({
        position: { lat: m.lat, lng: m.lng },
        map: mapInstanceRef.current!,
        icon: iconToUse,
        title: m.label || m.info,
      });

      // Info window
      if (m.label || m.info || m.score !== undefined) {
        const content = `
          <div style="background:#15171A;border:1px solid rgba(255,255,255,0.06);border-radius:10px;padding:10px 14px;color:#fff;font-family:Inter,sans-serif;min-width:120px;">
            <div style="font-size:12px;font-weight:600;margin-bottom:4px;">${m.label || m.info || ""}</div>
            ${m.score !== undefined ? `<div style="font-size:18px;font-weight:700;color:${scoreColor};">${m.score}</div><div style="font-size:9px;color:#6B7280;">Safety Score</div>` : ""}
            ${m.status ? `<div style="font-size:10px;color:${m.status === "active" ? "#22C55E" : "#6B7280"};margin-top:4px;">${statusDot} ${m.status.charAt(0).toUpperCase() + m.status.slice(1)}</div>` : ""}
          </div>
        `;

        const infoWindow = new google.maps.InfoWindow({ content });
        marker.addListener("click", () => {
          infoWindow.open(mapInstanceRef.current!, marker);
        });
      }

      markersRef.current.push(marker);
    });
  }, [loaded, markers]);

  // Update live marker position
  useEffect(() => {
    if (!loaded || !mapInstanceRef.current || !livePosition) return;

    if (!liveMarkerRef.current) {
      const customLiveIcon = {
        url: markerImg.src,
        scaledSize: new google.maps.Size(48, 48),
        anchor: new google.maps.Point(24, 48),
      };

      liveMarkerRef.current = new google.maps.Marker({
        position: livePosition,
        map: mapInstanceRef.current,
        icon: customLiveIcon,
        title: "Current Position",
        zIndex: 999,
      });
    } else {
      liveMarkerRef.current.setPosition(livePosition);
    }
  }, [loaded, livePosition]);

  if (error) {
    return (
      <div
        className={`rounded-[18px] bg-[#15171A] border border-[rgba(255,255,255,0.06)] flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="text-center">
          <MapPin className="w-8 h-8 text-[#4B5563] mx-auto mb-2" />
          <p className="text-[12px] text-[#6B7280]">Map unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-[18px] overflow-hidden border border-[rgba(255,255,255,0.06)] ${className}`} style={{ height }}>
      {/* Loading state */}
      {!loaded && (
        <div className="absolute inset-0 bg-[#0B0B0D] flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-[#7C5CFF] border-t-transparent rounded-full animate-spin" />
            <span className="text-[10px] text-[#4B5563]">Loading map...</span>
          </div>
        </div>
      )}

      {/* Map container */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Floating overlay — top left label */}
      {loaded && (
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-[8px] bg-[rgba(11,11,13,0.85)] backdrop-blur-sm border border-[rgba(255,255,255,0.06)]">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] live-dot" />
            <span className="text-[10px] text-[#9CA3AF] font-medium">Live Map</span>
          </div>
        </div>
      )}
    </div>
  );
}
