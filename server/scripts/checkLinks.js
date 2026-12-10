const { CURATED_RESOURCES } = require("../src/controllers/partEController");

async function checkLinks() {
  let failures = 0;
  for (const r of CURATED_RESOURCES) {
    try {
      const res = await fetch(r.url, { method: "HEAD", signal: AbortSignal.timeout(8000) });
      console.log(`${res.ok ? "OK" : "WARN"} [${res.status}] ${r.title} -> ${r.url}`);
      if (res.status >= 400 && res.status !== 405) failures += 1;
    } catch (err) {
      console.log(`FAIL ${r.title} -> ${err.message}`);
      failures += 1;
    }
  }
  if (failures > 0) process.exit(1);
}

checkLinks();
