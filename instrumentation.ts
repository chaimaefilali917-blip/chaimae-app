export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const cron = await import("node-cron");
  const port = process.env.PORT || "3000";
  const url = `http://localhost:${port}/api/sla`;
  cron.schedule("* * * * *", async () => {
    try {
      await fetch(url, { method: "POST" });
    } catch (e) {
      console.warn("[SLA cron] failed:", (e as Error).message);
    }
  });
  console.log("[Chaimae] SLA auto-escalation cron registered (every minute)");
}
