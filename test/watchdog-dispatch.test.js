import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { dispatchDueWorkflows } from "../worker.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("worker.js despacha watchdog.yml con full=false y el workflow manual conserva default true", async () => {
  const watchdogYml = fs.readFileSync(path.join(ROOT, ".github/workflows/watchdog.yml"), "utf8");
  assert.match(watchdogYml, /full:\s*\n[\s\S]*?type:\s*boolean\s*\n[\s\S]*?default:\s*true/);
  assert.ok(watchdogYml.includes("github.event.schedule == '41 12 * * *' || (github.event_name == 'workflow_dispatch' && inputs.full == true)"));

  const dispatches = [];
  const originalFetch = globalThis.fetch;
  const origLog = console.log;
  const origError = console.error;
  console.log = () => {};
  console.error = () => {};
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    if (u.includes("/runs?per_page=1")) {
      return new Response(JSON.stringify({ workflow_runs: [] }), { status: 200 });
    }
    if (u.includes("/dispatches")) {
      dispatches.push({ url: u, body: JSON.parse(init.body) });
      return new Response(null, { status: 204 });
    }
    if (u.includes("tipoCambio.txt")) {
      return new Response("", { status: 200 });
    }
    return new Response("{}", { status: 200 });
  };

  try {
    await dispatchDueWorkflows({ GH_DISPATCH_TOKEN: "gh-tok" });
  } finally {
    globalThis.fetch = originalFetch;
    console.log = origLog;
    console.error = origError;
  }

  const watchdog = dispatches.find((d) => d.url.includes("/workflows/watchdog.yml/dispatches"));
  assert.ok(watchdog, "debe despachar watchdog.yml");
  assert.deepEqual(watchdog.body, { ref: "main", inputs: { full: "false" } });
});

test("smoke.js acepta hasta 2000 URLs indexables en sitemap.xml", () => {
  const smokeJs = fs.readFileSync(path.join(ROOT, "scripts/smoke.js"), "utf8");
  assert.ok(smokeJs.includes("locs <= 2000"));
  assert.ok(!smokeJs.includes("locs <= 200 &&"));
});
