import test from "node:test";
import assert from "node:assert/strict";

// CORS preflight on /api/auth and /api/billing: a 204 with a body made the Worker answer 500.
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "service-key-test";

for (const name of ["auth", "billing"]) {
  test(`OPTIONS /api/${name} answers 204 without a body`, async () => {
    const handler = (await import(`../api/${name}.js`)).default;
    let built = null;
    const res = {
      statusCode: 200, headers: {},
      setHeader(n, v) { this.headers[n] = v; }, getHeader(n) { return this.headers[n]; },
      status(c) { this.statusCode = c; return this; },
      json(d) { this.end(JSON.stringify(d)); },
      // Same construction as worker.js adaptNodeHandler
      end(body) { built = new Response(body || null, { status: this.statusCode }); }
    };
    await handler({ method: "OPTIONS", url: `/api/${name}`, headers: { origin: "https://perdata.site" }, query: {} }, res);
    assert.equal(built.status, 204);
    assert.equal(await built.text(), "");
    assert.equal(res.headers["Access-Control-Allow-Origin"], "https://perdata.site");
  });
}
