"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="mt-3 w-full text-left text-blue-200 hover:text-white"
    >
      → Se déconnecter
    </button>
  );
}
