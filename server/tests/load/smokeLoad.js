const http = require("http");
const autocannon = require("autocannon");
const { createApp } = require("../../src/app");

async function runLoadTest() {
  const app = createApp({
    rateLimits: { windowMs: 60000, generalMax: 50000, authMax: 1000 },
  });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/api/domains`;

  try {
    const result = await autocannon({
      url,
      connections: 10,
      duration: 3,
    });
    const total = result.requests.total || 0;
    const failed = (result.errors || 0) + (result.non2xx || 0);
    const successful = Math.max(0, total - failed);
    const errorRate = total > 0 ? ((failed / total) * 100).toFixed(2) : "0.00";
    console.log(
      `Load Test (/api/domains, env=local-loopback, duration=${result.duration}s): total=${total} | successful=${successful} | failed=${failed} | errorRate=${errorRate}% | p50=${result.latency.p50}ms | p95=${result.latency.p97_5}ms | p99=${result.latency.p99}ms`
    );
    if (result.errors > 0 || result.non2xx > 0) {
      process.exitCode = 1;
    }
  } finally {
    server.close();
  }
}

runLoadTest().catch((err) => {
  console.error("Load test failed:", err);
  process.exit(1);
});
