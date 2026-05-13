// ============================================================
// Dark Google Maps Style JSON — Cyberpunk Fleet Logistics Theme
// Matches the enterprise dark dashboard aesthetic
// ============================================================

export const darkMapStyle: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#0B0B0D" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0B0B0D" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4B5563" }] },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ color: "#1C1E22" }],
  },
  {
    featureType: "administrative.country",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6B7280" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6B7280" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4B5563" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#111214" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#374151" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#1C1E22" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#15171A" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6B7280" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#26292E" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1C1E22" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9CA3AF" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#1C1E22" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#15171A" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6B7280" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0E1015" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#374151" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.attraction",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.government",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.medical",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.place_of_worship",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.school",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.sports_complex",
    stylers: [{ visibility: "off" }],
  },
];

// Simulated route coordinates around Bengaluru
export const bengaluruRouteCoords = [
  { lat: 12.9352, lng: 77.6245 }, // Koramangala
  { lat: 12.9380, lng: 77.6260 },
  { lat: 12.9410, lng: 77.6230 },
  { lat: 12.9450, lng: 77.6200 },
  { lat: 12.9490, lng: 77.6180 },
  { lat: 12.9520, lng: 77.6150 },
  { lat: 12.9550, lng: 77.6120 },
  { lat: 12.9580, lng: 77.6100 },
  { lat: 12.9610, lng: 77.6080 },
  { lat: 12.9640, lng: 77.6050 },
  { lat: 12.9660, lng: 77.6020 },
  { lat: 12.9680, lng: 77.5990 },
  { lat: 12.9710, lng: 77.5970 },
  { lat: 12.9716, lng: 77.5946 }, // MG Road
];

// Fleet vehicle locations for org dashboard
export const fleetVehicleLocations = [
  { lat: 12.9352, lng: 77.6245, name: "Rahul S.", status: "active", score: 75, iconType: "scooter" as const },
  { lat: 12.9716, lng: 77.5946, name: "Priya N.", status: "active", score: 85, iconType: "scooter" as const },
  { lat: 12.9279, lng: 77.6271, name: "Amit P.", status: "idle", score: 55, iconType: "scooter" as const },
  { lat: 12.9165, lng: 77.6101, name: "Deepak K.", status: "active", score: 45, iconType: "scooter" as const },
];
