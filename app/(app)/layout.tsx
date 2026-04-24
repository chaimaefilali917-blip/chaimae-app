import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ROLE_LABELS_FR } from "@/lib/constants";
import LogoutButton from "./_components/logout-button";

const NAV = [
  { href: "/dashboard",      label: "Tableau de bord", roles: ["SUPERVISOR", "N1", "N2", "N3"] },
  { href: "/tickets",        label: "Tickets",          roles: ["SUPERVISOR", "N1", "N2", "N3", "FIELD_TECH"] },
  { href: "/tickets/new",    label: "Nouveau ticket",   roles: ["SUPERVISOR", "N1", "N2", "N3"] },
  { href: "/equipment",      label: "Équipements",      roles: ["SUPERVISOR", "N1", "N2", "N3", "FIELD_TECH"] },
  { href: "/errors",         label: "Codes erreur",     roles: ["SUPERVISOR", "N2", "N3"] },
  { href: "/map",            label: "Carte Maroc",      roles: ["SUPERVISOR", "N1", "N2", "N3", "FIELD_TECH"] },
  { href: "/reports",        label: "Rapports",         roles: ["SUPERVISOR"] },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const items = NAV.filter((n) => n.roles.includes(session.role));

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-blue-900 text-white flex flex-col">
        <div className="p-5 border-b border-blue-800">
          <h1 className="text-xl font-bold">ISOLAB Hotline</h1>
          <p className="text-xs text-blue-200">Mindray Maroc</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className="block px-3 py-2 rounded-lg text-sm hover:bg-blue-800 transition-colors"
            >
              {it.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-blue-800 text-xs">
          <div className="font-medium">{session.name}</div>
          <div className="text-blue-200">{ROLE_LABELS_FR[session.role as keyof typeof ROLE_LABELS_FR] ?? session.role}</div>
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
