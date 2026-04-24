import { redirect } from "next/navigation";
import { login, getSession } from "@/lib/auth";

async function loginAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const user = await login(email, password);
  if (!user) {
    redirect("/login?error=1");
  }
  redirect("/dashboard");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string }>;
}) {
  const session = await getSession();
  if (session) redirect("/dashboard");

  const sp = await searchParams;
  const error = sp.error;
  const prefillEmail = sp.email ?? "superviseur@isolab.ma";

  const presets = [
    { label: "Superviseur", email: "superviseur@isolab.ma" },
    { label: "Hotline N1", email: "n1@isolab.ma" },
    { label: "Support N2", email: "n2@isolab.ma" },
    { label: "Support N3", email: "n3@isolab.ma" },
    { label: "Technicien", email: "tech@isolab.ma" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-blue-700">ISOLAB Hotline</h1>
          <p className="text-sm text-slate-500 mt-1">
            Hotline technique centralisée — Mindray
          </p>
        </div>
        <form action={loginAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              defaultValue={prefillEmail}
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              name="password"
              defaultValue="demo"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">Identifiants invalides</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-2 font-medium"
          >
            Se connecter
          </button>
        </form>
        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500 mb-2">
            Comptes de démonstration (mot de passe : <code className="font-mono">demo</code>)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((p) => (
              <a
                key={p.email}
                href={`/login?email=${encodeURIComponent(p.email)}`}
                className="text-xs rounded border border-slate-200 hover:bg-slate-50 px-2 py-1.5 text-left block"
              >
                <div className="font-medium">{p.label}</div>
                <div className="text-slate-500 truncate">{p.email}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
