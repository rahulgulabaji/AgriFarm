'use client';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import "leaflet-defaulticon-compatibility";
import dynamic from 'next/dynamic';

function MapComponent() {
  const position: [number, number] = [3.4516, -76.5320]; // Cali, Colombia
  const verifiedActionPosition: [number, number] = [3.455, -76.535];

  return (
    <MapContainer center={position} zoom={13} scrollWheelZoom={false} style={{height: "100%", width: "100%"}}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={verifiedActionPosition}>
        <Popup>
          Verified Gig: Drip Irrigation Check <br /> 2025-11-18
        </Popup>
      </Marker>
    </MapContainer>
  )
}

const Map = dynamic(() => Promise.resolve(MapComponent), {
  ssr: false,
});

export default Map;
