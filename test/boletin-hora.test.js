import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { esHoraDeEnviar } from "../scripts/lib/boletin-envio.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function preloadDataUrl() {
  const code = `
    const fixedMs = Date.parse(process.env.BOLETIN_TEST_NOW);
    const RealDate = globalThis.Date;
    class MockDate extends RealDate {
      constructor(...args) {
        if (args.length === 0) super(fixedMs);
        else super(...args);
      }
      static now() { return fixedMs; }
    }
    globalThis.Date = MockDate;
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.startsWith("https://api.resend.com/emails/batch")) {
        console.log("MOCK_RESEND_CALL");
        if (process.env.BOLETIN_TEST_FAIL_RESEND === "1") {
          return new Response("MOCK_RESEND_REACHED", { status: 500 });
        }
        return new Response(JSON.stringify({ data: [{ id: "em_1" }] }), { status: 200 });
      }
      return new Response("mocked offline", { status: 503 });
    };
  `;
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

function runBoletin({ nowIso, args = [], env = {} }) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-hora-"));
  const previewPath = path.join(tmpDir, "preview.html");
  try {
    const stdout = execFileSync(
      process.execPath,
      ["--import", preloadDataUrl(), "scripts/boletin.js", ...args],
      {
        cwd: rootDir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        env: {
          ...process.env,
          BOLETIN_TEST_NOW: nowIso,
          BOLETIN_PREVIEW_PATH: previewPath,
          RESEND_API_KEY: "re_test",
          BOLETIN_TO: "dueno@perdata.site",
          SUPABASE_URL: "",
          SUPABASE_SERVICE_KEY: "",
          NVIDIA_API_KEY: "",
          GEMINI_API_KEY: "",
          BOLETIN_IMG_CMD: "",
          BOLETIN_IMG_BASE: "",
          ...env,
        },
      },
    );
    return { status: 0, stdout, previewExists: fs.existsSync(previewPath) };
  } catch (err) {
    return {
      status: err.status ?? 1,
      stdout: String(err.stdout || ""),
      stderr: String(err.stderr || ""),
      previewExists: fs.existsSync(previewPath),
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test("esHoraDeEnviar: false antes de las 05:45 Lima (UTC-5 sin horario de verano) y true de 05:45 a 23:59", () => {
  // 00:00, 03:16 y 05:44:59 Lima -> false
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T05:00:00Z")), false);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T08:16:00Z")), false);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:44:59Z")), false);

  // 05:45:00, 05:47, 06:00 y 23:59:59 Lima -> true
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:45:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:47:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T11:00:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-03T04:59:59Z")), true);

  // Al cruzar medianoche (00:00:00 Lima del día siguiente) vuelve a false
  assert.equal(esHoraDeEnviar(new Date("2026-12-03T05:00:00Z")), false);

  // Sin horario de verano en fechas de DST del hemisferio norte
  assert.equal(esHoraDeEnviar(new Date("2026-07-15T10:44:59Z")), false);
  assert.equal(esHoraDeEnviar(new Date("2026-07-15T10:45:00Z")), true);
});

test("scripts/boletin.js: antes de las 05:45 Lima sin FORCE sale con 0 y no envía", () => {
  const lastPath = path.join(rootDir, "data/boletin-last.json");
  const lastBefore = fs.readFileSync(lastPath, "utf8");

  const res = runBoletin({ nowIso: "2026-12-03T08:16:00Z" }); // 03:16 Lima
  assert.equal(res.status, 0);
  assert.match(res.stdout, /Aún no es hora de enviar \(antes de las 05:45 en Lima\); no se envía/);
  assert.ok(!res.stdout.includes("MOCK_RESEND_CALL"), "no debe llamar a Resend antes de las 05:45");
  assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore, "no debe modificar data/boletin-last.json");
});

test("scripts/boletin.js: antes de las 05:45 Lima con --dry-run genera vista previa con normalidad", () => {
  const res = runBoletin({ nowIso: "2026-12-03T08:16:00Z", args: ["--dry-run"] });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /Vista previa:/);
  assert.ok(!res.stdout.includes("Aún no es hora de enviar"));
  assert.ok(res.previewExists, "debe escribir la vista previa en modo --dry-run");
});

test("scripts/boletin.js: antes de las 05:45 Lima con FORCE=true permite el envío manual", () => {
  const lastPath = path.join(rootDir, "data/boletin-last.json");
  const lastBefore = fs.readFileSync(lastPath, "utf8");

  const res = runBoletin({
    nowIso: "2026-12-03T08:16:00Z", // 03:16 Lima
    env: { FORCE: "true" },
  });
  assert.equal(res.status, 0);
  assert.ok(res.stdout.includes("MOCK_RESEND_CALL"), "FORCE=true debe permitir el envío a Resend");
  assert.match(res.stdout, /Enviado a 1 destinatario\(s\)/);
  assert.ok(!res.stdout.includes("Aún no es hora de enviar"));
  assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore);
});

test("scripts/boletin.js: desde las 05:45 Lima sin FORCE avanza al envío real", () => {
  const lastPath = path.join(rootDir, "data/boletin-last.json");
  const lastBefore = fs.readFileSync(lastPath, "utf8");

  const res = runBoletin({
    nowIso: "2026-12-03T10:45:00Z", // 05:45 Lima
    env: { BOLETIN_TEST_FAIL_RESEND: "1" },
  });
  assert.ok(res.stdout.includes("MOCK_RESEND_CALL"), "a las 05:45 Lima debe intentar enviar por Resend");
  assert.match(res.stderr, /MOCK_RESEND_REACHED/);
  assert.ok(!res.stdout.includes("Aún no es hora de enviar"));
  assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore);
});
