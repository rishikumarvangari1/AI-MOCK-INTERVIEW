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
    console.log(
      `Load Test (/api/domains): ${result.requests.total} reqs | p95=${result.latency.p97_5}ms | non2xx=${result.non2xx} | errors=${result.errors}`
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
