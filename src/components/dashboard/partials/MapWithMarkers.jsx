import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet"; // For custom markers
import "leaflet/dist/leaflet.css";
const MapWithMarkers = ({ lon, lat, text, description }) => {
  const position = {
    lat: lat, // Example Latitude
    lng: lon, // Example Longitude
  };

  // Example of multiple markers with details
  const markers = [{ lat: lat, lng: lon, text: text, description: description }];

  const createIcon = (color) => {
    return new L.DivIcon({
      html: `<div style="font-size: 40px; color: red;"><i class="fa-solid fa-location-dot"></i></div>`,
      className: "leaflet-div-iconn",
      iconSize: [30, 30], // Size of the icon
      iconAnchor: [15, 30], // Position of the icon
    });
  };

  return (
    <div style={{ height: "400px", width: "100%" }}>
      <MapContainer center={position} zoom={5} style={{ height: "100%", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {markers.map((marker, index) => (
          <Marker key={index} position={{ lat: marker.lat, lng: marker.lng }} icon={createIcon(marker.color)}>
            <Popup>
              <strong>{marker.text}</strong>
              <p>{marker.description}</p>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapWithMarkers;
