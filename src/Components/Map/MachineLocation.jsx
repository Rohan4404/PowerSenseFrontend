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

import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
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

const MachineLocation = ({ lat, lon }) => {
  const machineLocation = [lat, lon];

  return (
    <>
      <div
        className="rounded-xl z-[0] h-full"
        style={{ maxWidth: "100%", boxSizing: "border-box" }}
      >
        <MapContainer
          center={machineLocation}
          zoom={9}
          style={{ width: "100%", height: "100%" }}
          className="rounded-[0.3vw]"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={machineLocation}>
            <Popup className="text-sm sm:text-base">Machine is here!</Popup>
          </Marker>
        </MapContainer>
      </div>
    </>
  );
};

export default MachineLocation;
