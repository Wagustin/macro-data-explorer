import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { esHoraDeEnviar, msHasta0600 } from "../scripts/lib/boletin-envio.js";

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
    const RealSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = (fn, delay = 0, ...args) => {
      if (delay >= 1000 && !String(fn).includes("tiempo agotado")) {
        console.log("MOCK_WAIT_MS:" + delay);
        return RealSetTimeout(fn, 0, ...args);
      }
      return RealSetTimeout(fn, delay, ...args);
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

test("esHoraDeEnviar: false antes de las 05:45 Lima o en domingo (UTC-5 sin horario de verano) y true de 05:45 a 23:59 lun-sáb", () => {
  // 00:00, 03:16 y 05:44:59 Lima -> false
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T05:00:00Z")), false);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T08:16:00Z")), false);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:44:59Z")), false);

  // 05:45:00, 05:46:00, 05:47, 06:00 y 23:59:59 Lima -> true (lun-sáb)
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:45:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:46:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T10:47:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-02T11:00:00Z")), true);
  assert.equal(esHoraDeEnviar(new Date("2026-12-03T04:59:59Z")), true);

  // Al cruzar medianoche (00:00:00 Lima del día siguiente) vuelve a false
  assert.equal(esHoraDeEnviar(new Date("2026-12-03T05:00:00Z")), false);

  // Sábado hasta 23:59:59 Lima -> true; domingo completo en Lima (00:00:00 a 23:59:59) -> false
  assert.equal(esHoraDeEnviar(new Date("2026-12-05T11:00:00Z")), true);  // sáb 06:00 Lima
  assert.equal(esHoraDeEnviar(new Date("2026-12-06T04:59:59Z")), true);  // sáb 23:59:59 Lima
  assert.equal(esHoraDeEnviar(new Date("2026-12-06T05:00:00Z")), false); // dom 00:00 Lima
  assert.equal(esHoraDeEnviar(new Date("2026-12-06T10:50:00Z")), false); // dom 05:50 Lima
  assert.equal(esHoraDeEnviar(new Date("2026-12-06T11:00:00Z")), false); // dom 06:00 Lima
  assert.equal(esHoraDeEnviar(new Date("2026-12-07T04:59:59Z")), false); // dom 23:59:59 Lima
  assert.equal(esHoraDeEnviar(new Date("2026-12-07T10:45:00Z")), true);  // lun 05:45 Lima

  // Sin horario de verano en fechas de DST del hemisferio norte
  assert.equal(esHoraDeEnviar(new Date("2026-07-15T10:44:59Z")), false);
  assert.equal(esHoraDeEnviar(new Date("2026-07-15T10:45:00Z")), true);
});

test("msHasta0600: calcula milisegundos hasta las 06:00 Lima de hoy (05:50, 06:00 y 07:00)", () => {
  assert.equal(msHasta0600(new Date("2026-12-03T10:50:00Z")), 10 * 60 * 1000); // 05:50 Lima
  assert.equal(msHasta0600(new Date("2026-12-03T11:00:00Z")), 0);               // 06:00 Lima
  assert.equal(msHasta0600(new Date("2026-12-03T12:00:00Z")), 0);               // 07:00 Lima
  assert.equal(msHasta0600(new Date("2026-07-15T10:50:00Z")), 10 * 60 * 1000); // sin DST
});

test("scripts/boletin.js: antes de las 05:45 Lima (03:16 y 05:44) y en domingo sin FORCE sale con 0 y no envía", () => {
  const lastPath = path.join(rootDir, "data/boletin-last.json");
  const lastBefore = fs.readFileSync(lastPath, "utf8");

  for (const nowIso of [
    "2026-12-03T08:16:00Z", // jue 03:16 Lima
    "2026-12-03T10:44:00Z", // jue 05:44 Lima
    "2026-12-06T11:00:00Z", // dom 06:00 Lima
  ]) {
    const res = runBoletin({ nowIso });
    assert.equal(res.status, 0);
    assert.match(res.stdout, /fuera de horario o domingo/);
    assert.ok(!res.stdout.includes("MOCK_RESEND_CALL"), `no debe llamar a Resend en ${nowIso}`);
    assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore, "no debe modificar data/boletin-last.json");
  }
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

test("scripts/boletin.js: desde las 05:45 Lima (05:45, 05:46 y 06:00) sin FORCE espera hasta las 06:00 y avanza al envío real", () => {
  // Fecha lejana: la prueba no depende de si el boletín de data/boletin-last.json ya salió "hoy".
  const lastPath = path.join(rootDir, "data/boletin-last.json");
  const lastBefore = fs.readFileSync(lastPath, "utf8");

  const res0545 = runBoletin({
    nowIso: "2099-12-03T10:45:00Z", // 05:45 Lima
    env: { BOLETIN_TEST_FAIL_RESEND: "1" },
  });
  assert.ok(res0545.stdout.includes("MOCK_WAIT_MS:900000"), "a las 05:45 Lima debe esperar hasta las 06:00");
  assert.ok(res0545.stdout.includes("MOCK_RESEND_CALL"), "a las 05:45 Lima debe intentar enviar por Resend");
  assert.match(res0545.stderr, /MOCK_RESEND_REACHED/);
  assert.ok(!res0545.stdout.includes("Aún no es hora de enviar"));
  assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore);

  const res0546 = runBoletin({
    nowIso: "2099-12-03T10:46:00Z", // 05:46 Lima
    env: { BOLETIN_TEST_FAIL_RESEND: "1" },
  });
  assert.ok(res0546.stdout.includes("MOCK_WAIT_MS:840000"), "a las 05:46 Lima debe esperar 14 min hasta las 06:00");
  assert.ok(res0546.stdout.includes("MOCK_RESEND_CALL"), "a las 05:46 Lima debe intentar enviar por Resend");
  assert.match(res0546.stderr, /MOCK_RESEND_REACHED/);
  assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore);

  const res0600 = runBoletin({
    nowIso: "2099-12-03T11:00:00Z", // 06:00 Lima
    env: { BOLETIN_TEST_FAIL_RESEND: "1" },
  });
  assert.ok(!res0600.stdout.includes("MOCK_WAIT_MS:"), "a las 06:00 Lima no debe esperar");
  assert.ok(res0600.stdout.includes("MOCK_RESEND_CALL"), "a las 06:00 Lima debe enviar de inmediato");
  assert.equal(fs.readFileSync(lastPath, "utf8"), lastBefore);
});

test("wrangler.jsonc programa el cron de las 10:50 UTC lunes a sábado además del tick cada 30 min", () => {
  const wrangler = JSON.parse(fs.readFileSync(path.join(rootDir, "wrangler.jsonc"), "utf8"));
  assert.deepEqual(wrangler.triggers?.crons, ["*/30 * * * *", "50 10 * * 1-6", "15,45 * * * *"]);
});

// A real send must finish: writing the record crashed on 30 and 31-Dec-2026 after the emails had gone out,
// and every test above stops before that line. Runs on a copy so data/ is not touched.
test("scripts/boletin.js: un envío completo termina y deja el registro del día", () => {
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-envio-"));
  try {
    // Code is copied; everything else is linked, except the record the send writes.
    for (const d of ["scripts", "api"]) fs.cpSync(path.join(rootDir, d), path.join(copia, d), { recursive: true });
    for (const f of fs.readdirSync(rootDir)) if (!["scripts", "api", "data", ".git"].includes(f)) fs.symlinkSync(path.join(rootDir, f), path.join(copia, f));
    fs.mkdirSync(path.join(copia, "data"));
    for (const f of fs.readdirSync(path.join(rootDir, "data"))) if (f !== "boletin-last.json") fs.symlinkSync(path.join(rootDir, "data", f), path.join(copia, "data", f));
    fs.copyFileSync(path.join(rootDir, "data/boletin-last.json"), path.join(copia, "data/boletin-last.json"));
    const salida = execFileSync(process.execPath, ["--import", preloadDataUrl(), "scripts/boletin.js"], {
      cwd: copia, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, BOLETIN_TEST_NOW: "2099-12-03T11:00:00Z", RESEND_API_KEY: "re_test", BOLETIN_TO: "dueno@perdata.site", SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "", NVIDIA_API_KEY: "", GEMINI_API_KEY: "", BOLETIN_IMG_CMD: "", BOLETIN_IMG_BASE: "", FORCE: "" },
    });
    assert.match(salida, /Enviado a 1 destinatario/);
    const registro = JSON.parse(fs.readFileSync(path.join(copia, "data/boletin-last.json"), "utf8"));
    assert.equal(registro.date, "2099-12-03");
    assert.deepEqual(registro.imagenes, []);
  } finally {
    fs.rmSync(copia, { recursive: true, force: true });
  }
});
