import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
const STATUS_COLOR = {
    live: "#10b981",
    syncing: "#f59e0b",
    queued: "#f43f5e",
};
function FlyTo({ target }) {
    const map = useMap();
    useEffect(() => {
        if (target)
            map.flyTo(target, 5, { duration: 1.2 });
    }, [target, map]);
    return null;
}
function personIcon(p) {
    return L.divIcon({
        className: "",
        iconSize: [40, 48],
        iconAnchor: [20, 44],
        html: `
      <div style="position:relative;width:40px;height:48px;">
        <div style="
          width:36px;height:36px;border-radius:9999px;
          background-image:url('${p.avatar}');background-size:cover;background-position:center;
          border:2.5px solid ${p.accent};
          box-shadow:0 4px 10px rgba(15,23,41,.25), 0 0 0 2px #fff;
          margin:0 auto;">
        </div>
        <div style="
          position:absolute;left:50%;bottom:0;transform:translateX(-50%);
          width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;
          border-top:8px solid ${p.accent};
          filter:drop-shadow(0 2px 2px rgba(15,23,41,.2));"></div>
      </div>`,
    });
}
export default function MapCanvas({ nodes, routes, tick, focus, activeId, onNodeClick, people = [] }) {
    return (<MapContainer center={[30, 15]} zoom={2} minZoom={2} maxZoom={6} scrollWheelZoom={false} style={{ height: 460, width: "100%", background: "#eef1f5" }} worldCopyJump>
      <TileLayer attribution="&copy; OpenStreetMap &copy; CARTO" url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"/>
      <FlyTo target={focus}/>
      {routes.map(([a, b], i) => {
            const na = nodes.find((n) => n.id === a);
            const nb = nodes.find((n) => n.id === b);
            const active = (tick + i) % 3 !== 2;
            return (<Polyline key={`${a}-${b}`} positions={[[na.lat, na.lng], [nb.lat, nb.lng]]} pathOptions={{
                    color: active ? "#c49a3f" : "#94a3b8",
                    weight: active ? 2.4 : 1.3,
                    opacity: active ? 0.9 : 0.5,
                    dashArray: "5 7",
                }}/>);
        })}
      {nodes.map((n) => (<CircleMarker key={n.id} center={[n.lat, n.lng]} radius={activeId === n.id ? 12 : 7} pathOptions={{
                color: activeId === n.id ? "#c49a3f" : STATUS_COLOR[n.status],
                fillColor: STATUS_COLOR[n.status],
                fillOpacity: 0.92,
                weight: activeId === n.id ? 3 : 2,
            }} eventHandlers={{ click: () => onNodeClick(n) }}>
          <Popup>
            <div style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, color: "#0f1729" }}>{n.label}</div>
              <div style={{ color: "#475569" }}>{n.city}, {n.country}</div>
              <div style={{ marginTop: 4, color: "#334155" }}>
                <span style={{ fontFamily: "monospace", color: "#c49a3f" }}>{n.latencyMs}ms</span>
                <span> · load {n.load}%</span>
              </div>
              <div style={{ marginTop: 4, color: "#c49a3f", fontWeight: 600 }}>{n.steward}</div>
            </div>
          </Popup>
        </CircleMarker>))}
      {people.map((p) => (<Marker key={p.name} position={[p.lat, p.lng]} icon={personIcon(p)}>
          <Popup>
            <div style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, color: "#0f1729" }}>{p.name}</div>
              <div style={{ color: "#475569" }}>{p.role}</div>
              <div style={{ marginTop: 2, color: p.accent, fontWeight: 600 }}>{p.city}</div>
            </div>
          </Popup>
        </Marker>))}
    </MapContainer>);
}
