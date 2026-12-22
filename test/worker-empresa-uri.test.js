import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

// Malformed percent-encoding in the ficha URL must answer 404, not 500.
test("ficha de empresa con codificacion invalida responde 404", async () => {
  const env = {
    ASSETS: {
      fetch: async (req) => {
        const path = new URL(req.url).pathname;
        if (path === "/404.html") return new Response("<html>404</html>", { status: 200 });
        return new Response("not found", { status: 404 });
      },
    },
  };
  const request = new Request("https://perdata.site/empresa/%E0");
  const response = await worker.fetch(request, env, {});
  assert.equal(response.status, 404);
});
