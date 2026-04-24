"use client";
import { useState, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer    = dynamic(() => import("react-leaflet").then((m) => m.TileLayer),    { ssr: false });
const Marker       = dynamic(() => import("react-leaflet").then((m) => m.Marker),       { ssr: false });
const Popup        = dynamic(() => import("react-leaflet").then((m) => m.Popup),        { ssr: false });

function useLeafletIconFix() {
  useEffect(() => {
    (async () => {
      const L = await import("leaflet");
      // @ts-expect-error private API
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    })();
  }, []);
}

type ClientPoint = {
  id: string;
  name: string;
  city: string;
  region: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  equipments: { id: string; model: string; serialNumber: string; category: string }[];
  latestTicket: { id: number; status: string; openedAt: Date } | null;
  hasOpenTicket: boolean;
};

export default function MapView({ clients }: { clients: ClientPoint[] }) {
  useLeafletIconFix();
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterRegion, setFilterRegion] = useState<string>("");
  const [onlyOpen, setOnlyOpen] = useState(false);

  const regions = Array.from(new Set(clients.map((c) => c.region))).sort();

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      if (onlyOpen && !c.hasOpenTicket) return false;
      if (filterRegion && c.region !== filterRegion) return false;
      if (filterCategory && !c.equipments.some((e) => e.category === filterCategory)) return false;
      return true;
    });
  }, [clients, filterCategory, filterRegion, onlyOpen]);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap gap-3 items-center">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
        >
          <option value="">Toutes catégories</option>
          <option value="BIOCHEM">Biochimie</option>
          <option value="HEMATO">Hématologie</option>
          <option value="IMMUNO">Immunologie</option>
        </select>
        <select
          value={filterRegion}
          onChange={(e) => setFilterRegion(e.target.value)}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
        >
          <option value="">Toutes régions</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <label className="text-sm flex items-center gap-2">
          <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
          Avec ticket ouvert
        </label>
        <span className="ml-auto text-sm text-slate-500">{filtered.length} client(s)</span>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-2 h-[600px]">
        <MapContainer
          center={[31.7, -7.0]}
          zoom={6}
          style={{ height: "100%", width: "100%", borderRadius: "0.5rem" }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filtered.map((c) => (
            <Marker key={c.id} position={[c.lat, c.lng]}>
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.address}</p>
                  <p className="text-xs">{c.phone}</p>
                  <div className="mt-2">
                    <p className="font-semibold text-xs uppercase">Équipements</p>
                    <ul className="text-xs">
                      {c.equipments.map((e) => (
                        <li key={e.id}>{e.model} — <span className="font-mono">{e.serialNumber}</span></li>
                      ))}
                    </ul>
                  </div>
                  {c.latestTicket && (
                    <div className="mt-2 border-t border-slate-200 pt-1 text-xs">
                      Dernier ticket :{" "}
                      <a href={`/tickets/${c.latestTicket.id}`} className="text-blue-600">
                        #{c.latestTicket.id}
                      </a>{" "}
                      <span className={c.hasOpenTicket ? "text-orange-600 font-bold" : "text-emerald-600"}>
                        ({c.latestTicket.status})
                      </span>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
