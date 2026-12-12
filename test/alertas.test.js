import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { dispatchDueWorkflows } from "../worker.js";
import { runAlertas, urlDeActivo, buildAlertEmail } from "../scripts/alertas.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOW = new Date("2026-11-27T20:00:00Z");

const FIXED_DATASETS = {
  bcrp: {
    actualizado: "2026-11-27T18:00:00Z",
    series: {
      PEN: { serie: [["2026-11-25", 3.44], ["2026-11-26", 3.45]] },
      COBRE: { serie: [["2026-11-25", 9150], ["2026-11-26", 9200]] }
    }
  }
};

const ENV = {
  SUPABASE_URL: "https://sb.example",
  SUPABASE_SERVICE_KEY: "sb-secret",
  RESEND_API_KEY: "re-secret",
  EMAIL_FROM: "PerData <avisos@perdata.site>"
};

function makeFetchMock({
  seguimiento = [],
  enviadas = [],
  enviadasStatus = 200,
  users = [{ id: "user-secret-uuid-1", email: "cliente@ejemplo.pe" }],
  smvLatestDate = "2026-11-26",
  smvLatestStatus = 200,
  smvByNemo = {}
} = {}) {
  const sentEmails = [];
  const sentHeaders = [];
  const recorded = [];
  const deleted = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    const method = (init.method || "GET").toUpperCase();

    if (u.startsWith("https://api.resend.com/emails")) {
      sentEmails.push(JSON.parse(init.body));
      sentHeaders.push(init.headers || {});
      return new Response(JSON.stringify({ id: "mail-1" }), { status: 200 });
    }
    if (u.includes("/rest/v1/cotizaciones_smv?select=fecha&order=fecha.desc&limit=1")) {
      if (smvLatestStatus !== 200) {
        return new Response("Internal Server Error", { status: smvLatestStatus });
      }
      const rows = smvLatestDate ? [{ fecha: smvLatestDate }] : [];
      return new Response(JSON.stringify(rows), { status: 200 });
    }
    if (u.includes("/rest/v1/cotizaciones_smv?nemonico=eq.")) {
      const parsed = new URL(u);
      const eqParam = parsed.searchParams.get("nemonico") || "";
      const nemo = eqParam.replace(/^eq\./, "");
      const row = smvByNemo[nemo];
      return new Response(JSON.stringify(row ? [row] : []), { status: 200 });
    }
    if (u.includes("/rest/v1/seguimiento")) {
      return new Response(JSON.stringify(seguimiento), { status: 200 });
    }
    if (u.includes("/rest/v1/alertas_enviadas")) {
      if (method === "POST") {
        recorded.push(JSON.parse(init.body));
        return new Response("", { status: 201 });
      }
      if (method === "DELETE") {
        deleted.push(u);
        return new Response(null, { status: 204 });
      }
      if (enviadasStatus !== 200) {
        return new Response("Service Unavailable", { status: enviadasStatus });
      }
      return new Response(JSON.stringify(enviadas), { status: 200 });
    }
    if (u.includes("/rest/v1/users")) {
      return new Response(JSON.stringify(users), { status: 200 });
    }
    return new Response("Not Found", { status: 404 });
  };

  return {
    sentEmails,
    sentHeaders,
    recorded,
    deleted,
    restore: () => { globalThis.fetch = originalFetch; }
  };
}

async function captureLogs(fn) {
  const logs = [];
  const origLog = console.log;
  const origWarn = console.warn;
  const origErr = console.error;
  console.log = (...a) => logs.push(a.join(" "));
  console.warn = (...a) => logs.push(a.join(" "));
  console.error = (...a) => logs.push(a.join(" "));
  try {
    const result = await fn();
    return { result, output: logs.join("\n") };
  } finally {
    console.log = origLog;
    console.warn = origWarn;
    console.error = origErr;
  }
}

test("worker.js despacha alertas.yml en real (dry false) y el workflow manual conserva default true", async () => {
  const workflow = fs.readFileSync(path.join(ROOT, ".github/workflows/alertas.yml"), "utf8");
  assert.match(workflow, /dry:\s*\n[\s\S]*default:\s*true/);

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

  const alertas = dispatches.find((d) => d.url.includes("/workflows/alertas.yml/dispatches"));
  assert.ok(alertas, "debe despachar alertas.yml");
  assert.deepEqual(alertas.body, { ref: "main", inputs: { dry: "false" } });
});

test("alertas envía usando precios oficiales versionados (PEN=X) sin history-120.json ni datos personales en logs", async () => {
  const mock = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 }]
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 0);
    assert.equal(result.sent, 1);
    assert.equal(mock.sentEmails.length, 1);
    assert.equal(mock.sentEmails[0].to[0], "cliente@ejemplo.pe");
    assert.equal(mock.recorded.length, 1);
    assert.equal(output.includes("cliente@ejemplo.pe"), false);
    assert.equal(output.includes("user-secret-uuid-1"), false);
  } finally {
    mock.restore();
  }
});

test("alertas envía usando cierres de cotizaciones_smv para acciones .LM", async () => {
  const mock = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 }],
    smvByNemo: { ALICORC1: { fecha: "2026-11-26", cierre: 7.5 } }
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 0);
    assert.equal(result.sent, 1);
    assert.equal(mock.sentEmails.length, 1);
    assert.match(mock.sentEmails[0].subject, /ALICORC1\.LM/);
    assert.equal(output.includes("cliente@ejemplo.pe"), false);
  } finally {
    mock.restore();
  }
});

test("alertas en modo --dry imprime cuántos avisos habría sin enviar ni registrar ni filtrar PII", async () => {
  const mock = makeFetchMock({
    seguimiento: [
      { user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 },
      { user_id: "user-secret-uuid-1", simbolo: "HG=F", alerta_arriba: 100 }
    ],
    enviadas: [{ user_id: "user-secret-uuid-1", simbolo: "HG=F", tipo: "arriba", nivel: 100 }]
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: true, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 0);
    assert.equal(result.sent, 1);
    assert.equal(mock.sentEmails.length, 0);
    assert.equal(mock.recorded.length, 0);
    assert.equal(mock.deleted.length, 0);
    assert.match(output, /Habría 1 avisos/);
    assert.equal(output.includes("cliente@ejemplo.pe"), false);
    assert.equal(output.includes("user-secret-uuid-1"), false);
  } finally {
    mock.restore();
  }
});

test("si faltan precios o son viejos, sale con código != 0, no dice '0 avisos' y no envía con precios viejos", async () => {
  // Caso 1: acción .LM con precio viejo (más de 7 días)
  const mockOldLm = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 }],
    smvByNemo: { ALICORC1: { fecha: "2026-11-10", cierre: 7.5 } }
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.notEqual(result.exitCode, 0);
    assert.equal(mockOldLm.sentEmails.length, 0);
    assert.equal(output.includes("0 avisos"), false);
  } finally {
    mockOldLm.restore();
  }

  // Caso 2: falta precio para un símbolo seguido
  const mockMissing = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "SINPRECIO.LM", alerta_arriba: 1.0 }],
    smvByNemo: {}
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.notEqual(result.exitCode, 0);
    assert.equal(mockMissing.sentEmails.length, 0);
    assert.equal(output.includes("0 avisos"), false);
  } finally {
    mockMissing.restore();
  }

  // Caso 3: fuente base vieja (fecha actual muy posterior a los archivos)
  const mockStaleBase = makeFetchMock({ seguimiento: [] });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: new Date("2027-01-15T20:00:00Z"), datasets: FIXED_DATASETS })
    );
    assert.notEqual(result.exitCode, 0);
    assert.equal(mockStaleBase.sentEmails.length, 0);
    assert.equal(output.includes("0 avisos"), false);
  } finally {
    mockStaleBase.restore();
  }
});

test("problemas de precio en símbolos sueltos registran console.warn y salen 0; si fallan todos los envíos sale 1", async () => {
  const mockMixed = makeFetchMock({
    seguimiento: [
      { user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 },
      { user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 },
      { user_id: "user-secret-uuid-1", simbolo: "SINPRECIO.LM", alerta_arriba: 1.0 },
      { user_id: "user-secret-uuid-1", simbolo: "DESCONOCIDO", alerta_arriba: 1.0 }
    ],
    smvByNemo: { ALICORC1: { fecha: "2026-11-10", cierre: 7.5 } }
  });
  const warns = [];
  const errors = [];
  const origLog = console.log;
  const origWarn = console.warn;
  const origError = console.error;
  console.log = () => {};
  console.warn = (...a) => warns.push(a.join(" "));
  console.error = (...a) => errors.push(a.join(" "));
  try {
    const resOk = await runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS });
    assert.equal(resOk.exitCode, 0);
    assert.equal(resOk.sent, 1);
    assert.equal(errors.length, 0);
    assert.equal(warns.length, 1);
    assert.match(warns[0], /DESCONOCIDO/);
    assert.match(warns[0], /ALICORC1\.LM/);
    assert.match(warns[0], /SINPRECIO\.LM/);

    const resAllFail = await runAlertas({
      dry: false,
      env: { ...ENV, RESEND_API_KEY: "" },
      now: NOW,
      datasets: FIXED_DATASETS
    });
    assert.equal(resAllFail.exitCode, 1);
    assert.equal(resAllFail.sent, 0);
    assert.equal(resAllFail.failed, 1);
  } finally {
    mockMixed.restore();
    console.log = origLog;
    console.warn = origWarn;
    console.error = origError;
  }
});

test("HTTP 503 al leer alertas_enviadas aborta con exitCode 1 y 0 envíos", async () => {
  const mock = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 }],
    enviadasStatus: 503
  });
  try {
    const { result } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 1);
    assert.equal(result.sent, 0);
    assert.equal(mock.sentEmails.length, 0);
  } finally {
    mock.restore();
  }
});

test("Resend recibe Idempotency-Key determinista por día, usuario, símbolo, tipo y nivel", async () => {
  const mock1 = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 }]
  });
  let key1;
  try {
    const { result } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 0);
    assert.equal(mock1.sentHeaders.length, 1);
    key1 = mock1.sentHeaders[0]["Idempotency-Key"];
    assert.ok(typeof key1 === "string" && key1.length > 0 && key1.length <= 256);
    assert.equal(key1.includes("user-secret-uuid-1"), false);
  } finally {
    mock1.restore();
  }

  const mock2 = makeFetchMock({
    seguimiento: [{ user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 }]
  });
  try {
    await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(mock2.sentHeaders[0]["Idempotency-Key"], key1);
  } finally {
    mock2.restore();
  }
});

test("urlDeActivo y buildAlertEmail generan enlaces válidos sin 404 para PEN=X, .LM y commodities", () => {
  assert.equal(urlDeActivo("PEN=X"), "https://perdata.site/dolar");
  assert.equal(urlDeActivo("ALICORC1.LM"), "https://perdata.site/empresa/ALICORC1");
  assert.equal(urlDeActivo("HG=F"), "https://perdata.site/explorer?symbol=HG%3DF");

  const mailPen = buildAlertEmail({ to: "a@b.pe", simbolo: "PEN=X", tipo: "arriba", nivel: 3.4, precio: 3.45 });
  assert.ok(mailPen.html.includes('href="https://perdata.site/dolar"'));
  assert.ok(mailPen.text.includes("https://perdata.site/dolar"));

  const mailLm = buildAlertEmail({ to: "a@b.pe", simbolo: "ALICORC1.LM", tipo: "arriba", nivel: 7.0, precio: 7.5 });
  assert.ok(mailLm.html.includes('href="https://perdata.site/empresa/ALICORC1"'));
  assert.ok(!mailLm.html.includes("empresa/ALICORC1.LM"));

  const mailHg = buildAlertEmail({ to: "a@b.pe", simbolo: "HG=F", tipo: "arriba", nivel: 9000, precio: 9200 });
  assert.ok(mailHg.html.includes('href="https://perdata.site/explorer?symbol=HG%3DF"'));
});

test("SMV atrasada 15 días no bloquea alertas de PEN=X y omite símbolos .LM sin error fatal", async () => {
  const mock = makeFetchMock({
    seguimiento: [
      { user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 },
      { user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 }
    ],
    smvLatestDate: "2026-11-12"
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 0);
    assert.equal(result.sent, 1);
    assert.equal(mock.sentEmails.length, 1);
    assert.match(mock.sentEmails[0].subject, /PEN=X/);
    assert.ok(result.problemasPrecio.some((p) => p.simbolo === "ALICORC1.LM"));
    assert.match(output, /Cotizaciones de Lima vencidas: se omiten las alertas de acciones de Lima; fuente externa sin datos/);
  } finally {
    mock.restore();
  }
});

test("SMV vieja con solo símbolos .LM omite las acciones de Lima, avisa y devuelve exitCode 0 con 0 envíos", async () => {
  const mock = makeFetchMock({
    seguimiento: [
      { user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 },
      { user_id: "user-secret-uuid-1", simbolo: "CREDITC1.LM", alerta_abajo: 4.0 }
    ],
    smvLatestDate: "2026-11-12"
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 0);
    assert.equal(result.sent, 0);
    assert.equal(mock.sentEmails.length, 0);
    assert.match(output, /Cotizaciones de Lima vencidas: se omiten las alertas de acciones de Lima; fuente externa sin datos/);
    assert.ok(result.problemasPrecio.some((p) => p.simbolo === "ALICORC1.LM"));
    assert.ok(result.problemasPrecio.some((p) => p.simbolo === "CREDITC1.LM"));
  } finally {
    mock.restore();
  }
});

test("BCRP viejo con seguimiento activo falla con exitCode 1 y 0 envíos", async () => {
  const staleBcrpDatasets = {
    bcrp: {
      actualizado: "2026-11-10T18:00:00Z",
      series: {
        PEN: { serie: [["2026-11-10", 3.45]] }
      }
    }
  };
  const mock = makeFetchMock({
    seguimiento: [
      { user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 },
      { user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 }
    ],
    smvLatestDate: "2026-11-12"
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: staleBcrpDatasets })
    );
    assert.equal(result.exitCode, 1);
    assert.equal(result.sent, 0);
    assert.equal(mock.sentEmails.length, 0);
    assert.equal(output.includes("0 avisos"), false);
  } finally {
    mock.restore();
  }
});

test("error HTTP 500 en cotizaciones_smv aborta con exitCode 1 y 0 envíos incluso si hay PEN=X fresco", async () => {
  const mock = makeFetchMock({
    seguimiento: [
      { user_id: "user-secret-uuid-1", simbolo: "PEN=X", alerta_arriba: 3.4 },
      { user_id: "user-secret-uuid-1", simbolo: "ALICORC1.LM", alerta_arriba: 7.0 }
    ],
    smvLatestStatus: 500
  });
  try {
    const { result, output } = await captureLogs(() =>
      runAlertas({ dry: false, env: ENV, now: NOW, datasets: FIXED_DATASETS })
    );
    assert.equal(result.exitCode, 1);
    assert.equal(result.sent, 0);
    assert.equal(mock.sentEmails.length, 0);
    assert.match(output, /HTTP 500/);
  } finally {
    mock.restore();
  }
});
