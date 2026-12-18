const baseUrl = (process.env.SMOKE_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");

async function runSmoke() {
  const endpoints = ["/api/health", "/api/version", "/api/domains"];
  for (const path of endpoints) {
    const res = await fetch(`${baseUrl}${path}`, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) {
      throw new Error(`${path} returned HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data.success) {
      throw new Error(`${path} returned success=false`);
    }
    console.log(`PASS ${path} -> HTTP ${res.status}`);
  }
  console.log("Smoke check PASSED against", baseUrl);
}

runSmoke().catch((err) => {
  console.error("Smoke check FAILED:", err.message);
  process.exit(1);
});
