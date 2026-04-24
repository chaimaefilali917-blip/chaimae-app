import { db } from "@/lib/db";
import MapView from "./_map";

export default async function MapPage() {
  const clients = await db.client.findMany({
    include: {
      equipments: { select: { id: true, model: true, serialNumber: true, category: true } },
      tickets: {
        orderBy: { openedAt: "desc" },
        take: 1,
        select: { id: true, status: true, openedAt: true },
      },
    },
  });

  const data = clients.map((c) => ({
    id: c.id,
    name: c.name,
    city: c.city,
    region: c.region,
    address: c.address,
    phone: c.phone,
    lat: c.lat,
    lng: c.lng,
    equipments: c.equipments,
    latestTicket: c.tickets[0] ?? null,
    hasOpenTicket: c.tickets.length > 0 && !["RESOLVED", "CLOSED"].includes(c.tickets[0].status),
  }));

  return (
    <div className="p-8 space-y-4">
      <div>
        <h1 className="text-3xl font-bold">Carte Maroc</h1>
        <p className="text-slate-500">Clients et équipements géolocalisés</p>
      </div>
      <MapView clients={data} />
    </div>
  );
}
