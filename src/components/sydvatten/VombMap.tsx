import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Tooltip,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface LocationData {
  id: string;
  name: string;
  description: string;
  status: string;
  waterFlow: number;
  date: Date;
  coordinates: [number, number];
}

// --------------------------------------------------
// Example data
// --------------------------------------------------

const LOCATIONS: LocationData[] = [
  {
    id: "teststation-1",
    name: "Mätstation 1",
    description: "Exempel på mätstation i Skåne.",
    status: "Normal",
    waterFlow: 1.15,
    date: new Date("2026-12-15"),
    coordinates: [55.67054498710323, 13.617284058098692 ],
  },
  {
    id: "teststation-2",
    name: "Mätstation 2",
    description: "Exempel på mätstation i Skåne.",
    status: "Normal",
    waterFlow: 2.44,
    date: new Date("2026-12-15"),
    coordinates: [55.698541689258185, 13.553830616470337],
  },
  {
    id: "teststation-3",
    name: "Mätstation 3",
    description: "Exempel på mätstation i Skåne.",
    status: "Normal",
    waterFlow: 0.73,
    date: new Date("2026-12-15"),
    coordinates: [55.70025985245926, 13.534940494140942],
  },
];

// --------------------------------------------------
// Component
// --------------------------------------------------

const VombMap = () => {
  const [selectedLocation, setSelectedLocation] =
    useState<LocationData | null>(null);

  return (
    <div className="space-y-5">

      {/* Map */}

      <div className="relative z-0 h-125 w-full overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">

        <MapContainer
            center={[55.68718368303481, 13.570571833203065]}
            zoom={13}
            scrollWheelZoom={false}
            className="h-full w-full"
            zoomControl={false}
            dragging={false}
            touchZoom={false}
            doubleClickZoom={false}
            keyboard={false}
        >
          <TileLayer
            className="map-tiles"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {LOCATIONS.map((location) => (
            <CircleMarker
              key={location.id}
              center={location.coordinates}
              radius={9}
              pathOptions={{
                color: "#ffffff",
                weight: 3,
                fillColor: "#16a34a",
                fillOpacity: 1,
              }}
              eventHandlers={{
                click: () => setSelectedLocation(location),
              }}
            >
              <Tooltip
                permanent
                direction="top"
                offset={[0, -10]}
                opacity={1}
                className="location-tooltip"
              >
                <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {location.name}
                </span>

                <span className="text-lg font-semibold text-green-700 dark:text-green-400">
                    {location.waterFlow.toLocaleString("sv-SE")} m³/s
                </span>
                </div>
                
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>

      </div>

      {/* Legend and information */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        {/* Location list */}

        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
            Mätstationer
          </h3>

          {LOCATIONS.map((location) => (
            <button
              key={location.id}
              type="button"
              onClick={() => setSelectedLocation(location)}
              className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ${
                selectedLocation?.id === location.id
                  ? "bg-green-50 dark:bg-green-950/30"
                  : "hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              <span className="h-3 w-3 shrink-0 rounded-full bg-green-600" />

              <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white">
                {location.name}
              </span>

              <span className="text-xs text-gray-500">
                {location.status}
              </span>
            </button>
          ))}

        </div>

        {/* Selected location data */}

        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

          {selectedLocation ? (
            <>
              <div className="mb-4 flex items-center justify-between">

                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {selectedLocation.name}
                </h3>

                <button
                  type="button"
                  onClick={() => setSelectedLocation(null)}
                  className="text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white"
                >
                  Stäng
                </button>

              </div>

              <p className="mb-4 text-sm text-gray-500">
                {selectedLocation.description}
              </p>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-gray-500">
                    Senaste vattenflöde
                  </p>

                  <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedLocation.waterFlow.toFixed(2)} m³/s
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Senaste uppmätt
                  </p>

                  <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedLocation.date.toLocaleDateString("sv-SE")}
                  </p>
                </div>

              </div>

              <div className="mt-4 border-t border-gray-200 pt-3 dark:border-gray-800">

                <span className="inline-flex items-center gap-2 text-sm text-green-600">
                  <span className="h-2 w-2 rounded-full bg-green-600" />
                  {selectedLocation.status}
                </span>

              </div>
            </>
          ) : (
            <div className="flex h-full min-h-35 flex-col items-center justify-center text-center">

              <p className="font-medium text-gray-700 dark:text-gray-300">
                Ingen mätstation vald
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Klicka på en markering på kartan för att visa dess data.
              </p>

            </div>
          )}

        </div>
              <p className="font-medium text-gray-700 dark:text-gray-300">
                Här kan totalt utflöde visas
              </p>
      </div>

    </div>
  );
};

export default VombMap;