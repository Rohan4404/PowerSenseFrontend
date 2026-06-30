// import React from "react";
// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import L from "leaflet";
// import markerIconPng from "leaflet/dist/images/marker-icon.png";
// import markerShadowPng from "leaflet/dist/images/marker-shadow.png";

// // Fix for Leaflet marker icons not showing
// const DefaultIcon = L.icon({
//   iconUrl: markerIconPng,
//   shadowUrl: markerShadowPng,
//   iconSize: [25, 41],
//   iconAnchor: [12, 41],
// });
// L.Marker.prototype.options.icon = DefaultIcon;

// const MachineLocation = ({ lat, lon }) => {
//   const machineLocation = [lat, lon];

//   return (
//     <div
//       style={{ width: "629px", height: "452px" }}
//       className="rounded-xl z-[1]"
//     >
//       <MapContainer
//         center={machineLocation}
//         zoom={9}
//         style={{ width: "100%", height: "100%" }}
//         className="rounded-xl"
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         <Marker position={machineLocation}>
//           <Popup>Machine is here!</Popup>
//         </Marker>
//       </MapContainer>
//     </div>
//   );
// };

// export default MachineLocation;

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIconPng from "leaflet/dist/images/marker-icon.png";
import markerShadowPng from "leaflet/dist/images/marker-shadow.png";

// Fix for Leaflet marker icons not showing
const DefaultIcon = L.icon({
  iconUrl: markerIconPng,
  shadowUrl: markerShadowPng,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const invalidate = () => map.invalidateSize();

    invalidate();
    const timer = setTimeout(invalidate, 150);
    window.addEventListener("resize", invalidate);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", invalidate);
    };
  }, [map]);

  return null;
}

const MachineLocation = ({ lat, lon }) => {
  const latitude = Number(lat);
  const longitude = Number(lon);
  const machineLocation = [latitude, longitude];

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return null;
  }

  return (
    <div className="absolute inset-0 w-full h-full min-h-[200px] z-[1]">
      <MapContainer
        center={machineLocation}
        zoom={9}
        style={{ width: "100%", height: "100%", minHeight: "200px" }}
        className="rounded-md lg:rounded-[0.3vw]"
      >
        <MapResizeHandler />
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={machineLocation}>
          <Popup className="text-sm sm:text-base">Machine is here!</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default MachineLocation;
