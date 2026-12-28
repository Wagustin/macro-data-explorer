// Cotizaciones de Lima (SMV) en el watchdog: distinguir «la fuente no publica» de «nuestro job falló».
// Determinista: reloj fijo, mocks de fetch y de la sonda; sin red ni fecha del sistema.
import test from "node:test";
import assert from "node:assert/strict";
import {
  checkCotizacionesSmv, procesarWatchdog, avisoDiarioYaEnviadoHoy, AVISO_DIARIO_MARCA,
} from "../scripts/watchdog.js";
import { consultarUltimoCierreSmv, extraerFilasCotizaciones } from "../scripts/fetch-smv-precios.js";
import { clasificarWatchdog, decidir, evaluarStatus } from "../scripts/vigia.mjs";

const AHORA = Date.parse("2026-12-12T18:00:00Z"); // sábado 13:00 Lima
const FECHA_VIEJA = "2026-12-04";
const statusViejo = { smv: { fecha: FECHA_VIEJA, ageDays: 8, ageHours: 186.6, staleAfterHours: 96 } };
const statusAlDia = { smv: { fecha: "2026-12-11", ageDays: 1, ageHours: 24, staleAfterHours: 96 } };

test("checkCotizacionesSmv: datos al día -> OK sin sondar a la SMV", async () => {
  let llamadas = 0;
  const res = await checkCotizacionesSmv({
    status: statusAlDia, now: AHORA,
    sondaImpl: async () => { llamadas++; return { ok: true, fecha: "2026-12-11" }; },
  });
  assert.equal(res, "último cierre 2026-12-11");
  assert.equal(llamadas, 0, "con datos al día no se toca la fuente");
});

test("checkCotizacionesSmv: cierre viejo y la SMV tampoco tiene datos nuevos -> AVISO (no FALLA)", async () => {
  const res = await checkCotizacionesSmv({
    status: statusViejo, now: AHORA,
    sondaImpl: async () => ({ ok: true, fecha: FECHA_VIEJA }),
  });
  assert.equal(res.aviso, true);
  assert.match(res.info, /fuente externa sin datos nuevos/);
  assert.match(res.info, /2026-12-04/);
  assert.match(res.info, /No hace falta que hagas nada/);
});

test("checkCotizacionesSmv: la SMV responde «No se encontraron registros» -> AVISO", async () => {
  const res = await checkCotizacionesSmv({
    status: statusViejo, now: AHORA,
    sondaImpl: async () => ({ ok: true, fecha: null }),
  });
  assert.equal(res.aviso, true);
  assert.match(res.info, /fuente externa sin datos nuevos/);
});

test("checkCotizacionesSmv: cierre viejo pero la fuente SÍ tiene datos nuevos -> FALLA (fallo nuestro)", async () => {
  await assert.rejects(
    () => checkCotizacionesSmv({
      status: statusViejo, now: AHORA,
      sondaImpl: async () => ({ ok: true, fecha: "2026-12-11" }),
    }),
    /último cierre guardado: 2026-12-04.*la SMV ya publica hasta 2026-12-11/,
  );
});

test("checkCotizacionesSmv: la sonda no responde -> FALLA (como hoy)", async () => {
  for (const sonda of [
    async () => ({ ok: false, motivo: "timeout" }),
    async () => ({ ok: false, motivo: "HTTP 503" }),
    async () => { throw new Error("boom"); },
  ]) {
    await assert.rejects(
      () => checkCotizacionesSmv({ status: statusViejo, now: AHORA, sondaImpl: sonda }),
      /último cierre guardado: 2026-12-04/,
    );
  }
});

test("checkCotizacionesSmv: sin bloque smv o con error -> FALLA", async () => {
  await assert.rejects(
    () => checkCotizacionesSmv({ status: { smv: { error: "supabase_unreachable" } }, now: AHORA, sondaImpl: async () => ({ ok: true, fecha: null }) }),
    /supabase_unreachable/,
  );
  await assert.rejects(
    () => checkCotizacionesSmv({ status: { smv: { fecha: null, ageDays: null } }, now: AHORA, sondaImpl: async () => ({ ok: true, fecha: null }) }),
    /sin fecha del último cierre/,
  );
});

// --- Sonda real (fetchSMV) con mocks de fetch: sin red ---

function paginaCotizaciones(fechas, nemo = "ALICORC1") {
  const trs = fechas.map((f) => `<tr><td>${f}</td><td>${nemo}</td><td>Empresa</td><td>${f}</td><td>10.0</td><td>10.5</td><td>10.1</td><td>10.2</td><td>10.0</td><td>10.1</td><td>1,000.00</td></tr>`).join("");
  return `<html><form><input type="hidden" name="__VIEWSTATE" id="vs" value="abc"></form><select id="MainContent_cboValor"></select><table>${trs}</table></html>`;
}

test("consultarUltimoCierreSmv: lee la fecha más reciente del grid (GET viewstate + POST)", async () => {
  const llamadas = [];
  const fetchMock = async (url, init = {}) => {
    llamadas.push({ url, metodo: init.method || "GET" });
    if (!init.method) {
      return new Response('<input type="hidden" name="__VIEWSTATE" id="vs" value="xyz">', { status: 200, headers: { "set-cookie": "ASP.NET_SessionId=abc; path=/" } });
    }
    const cuerpo = String(init.body || "");
    assert.match(cuerpo, /cboValor=ALICORC1/);
    assert.match(cuerpo, /btnBuscar=Buscar/);
    const cookie = init.headers?.Cookie || "";
    assert.match(cookie, /ASP\.NET_SessionId=abc/);
    return new Response(paginaCotizaciones(["02/12/2026", "04/12/2026", "03/12/2026"]), { status: 200 });
  };
  const res = await consultarUltimoCierreSmv({ fetchImpl: fetchMock, timeoutMs: 5000 });
  assert.deepEqual(res, { ok: true, fecha: "2026-12-04" });
  assert.deepEqual(llamadas.map((l) => l.metodo), ["GET", "POST"]);
});

test("consultarUltimoCierreSmv: «No se encontraron registros» -> ok con fecha null", async () => {
  const fetchMock = async (url, init = {}) => {
    if (!init.method) return new Response('<input type="hidden" name="__VIEWSTATE" id="vs" value="x">', { status: 200 });
    return new Response('<select id="MainContent_cboValor"></select><table><tr><td colspan="11">No se encontraron registros coincidentes con sus criterios de búsqueda.</td></tr></table>', { status: 200 });
  };
  assert.deepEqual(await consultarUltimoCierreSmv({ fetchImpl: fetchMock, timeoutMs: 5000 }), { ok: true, fecha: null });
});

test("consultarUltimoCierreSmv: HTTP no 2xx, timeout, red y página sin formulario -> ok:false sin lanzar", async () => {
  assert.deepEqual(
    await consultarUltimoCierreSmv({ fetchImpl: async () => new Response("no", { status: 503 }), timeoutMs: 5000 }),
    { ok: false, motivo: "HTTP 503" },
  );
  const timeoutErr = Object.assign(new Error("timed out"), { name: "TimeoutError" });
  assert.deepEqual(
    await consultarUltimoCierreSmv({ fetchImpl: async () => { throw timeoutErr; }, timeoutMs: 5000 }),
    { ok: false, motivo: "timeout" },
  );
  assert.deepEqual(
    await consultarUltimoCierreSmv({ fetchImpl: async () => { throw new TypeError("fetch failed"); }, timeoutMs: 5000 }),
    { ok: false, motivo: "error de red" },
  );
  assert.deepEqual(
    await consultarUltimoCierreSmv({ fetchImpl: async () => new Response("<html>sin formulario</html>", { status: 200 }), timeoutMs: 5000 }),
    { ok: false, motivo: "página de la SMV sin formulario" },
  );
});

test("extraerFilasCotizaciones: mismo criterio que el job diario (fecha dd/mm/aaaa, nemónico y cierre > 0)", () => {
  const html = [
    "<tr><td>04/12/2026</td><td>ALICORC1</td><td>X</td><td>03/12/2026</td><td>13.45</td><td>13.45</td><td>13.45</td><td>13.45</td><td>13.45</td><td>13.46</td><td>189,014.14</td></tr>",
    "<tr><td>05/12/2026</td><td>OTRO</td><td>X</td><td>04/12/2026</td><td>1</td><td>2</td><td>1</td><td>2</td><td>1</td><td>1</td><td>10</td></tr>",
    "<tr><td>2026-12-06</td><td>ALICORC1</td><td>X</td><td>05/12/2026</td><td>1</td><td>2</td><td>1</td><td>2</td><td>1</td><td>1</td><td>10</td></tr>",
  ].join("");
  const rows = extraerFilasCotizaciones(html, "ALICORC1");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].fecha, "2026-12-04");
  assert.equal(rows[0].cierre, 13.45);
});

// --- Procesar: aviso una vez al día, sin rojo, con recuperación ---

const AVISO_LINEA = "fuente externa sin datos nuevos: la SMV no publica cierres posteriores al 2026-12-04 (último guardado 2026-12-04); el job diario sigue intentando solo y actualizará en cuanto la SMV publique. No hace falta que hagas nada.";
const checksAviso = [
  ["Portada", async () => "100 ms"],
  ["Cotizaciones de Lima (SMV)", async () => ({ aviso: true, info: AVISO_LINEA })],
];

function ghMock({ abiertos = [], comentarios = {} } = {}) {
  const calls = [];
  let nuevo = 100;
  const fn = async (method, p, body) => {
    calls.push({ method, p, body });
    if (method === "GET" && p === `/issues?state=open&labels=watchdog&per_page=1`) {
      // La consulta del watchdog solo trae las incidencias con etiqueta: el mock las devuelve todas.
      return abiertos;
    }
    if (method === "GET" && /\/comments/.test(p)) return comentarios[p] || [];
    if (method === "GET" && /^\/issues\/\d+$/.test(p)) {
      const n = Number(p.split("/")[2]);
      return abiertos.find((i) => i.number === n) || {};
    }
    if (method === "POST" && p === "/issues") {
      return { number: nuevo++, html_url: `https://github.com/o/r/issues/${nuevo - 1}`, title: body?.title, body: body?.body };
    }
    if (method === "POST" && /\/comments/.test(p)) return {};
    if (method === "PATCH") return {};
    return {};
  };
  fn.calls = calls;
  return fn;
}

test("procesarWatchdog: aviso de fuente externa abre incidencia de aviso + correo UNA vez al día, sin rojo", async () => {
  const gh = ghMock({ abiertos: [] });
  const emails = [];
  const base = {
    checksList: checksAviso, dry: false, token: "tok", repo: "o/r",
    ghImpl: gh, emailImpl: async (s, t) => emails.push({ s, t }), log: () => {},
    now: new Date("2026-12-12T18:00:00Z"),
  };
  const r1 = await procesarWatchdog(base);
  assert.equal(r1.exitCode, 0, "AVISO no pone el run en rojo");
  assert.equal(r1.failed.length, 0);
  const posts = gh.calls.filter((c) => c.method === "POST" && c.p === "/issues");
  assert.equal(posts.length, 1);
  assert.equal(posts[0].body.title, "Aviso: fuente externa sin datos nuevos");
  assert.match(posts[0].body.body, new RegExp(AVISO_DIARIO_MARCA));
  assert.match(posts[0].body.body, /2026-12-12/);
  assert.equal(posts[0].body.labels, undefined, "sin etiqueta watchdog: no queda abierta para siempre");
  assert.equal(emails.length, 1);
  assert.match(emails[0].s, /aviso de fuente externa/);
  assert.match(emails[0].t, /No hace falta que hagas nada/);

  // Segunda corrida el mismo día con la incidencia de aviso ya abierta: comentario solo si no avisó hoy.
  const avisoAbierta = [{ number: 25, title: "Aviso: fuente externa sin datos nuevos", html_url: "https://github.com/o/r/issues/25", body: posts[0].body.body }];
  const gh2 = ghMock({ abiertos: avisoAbierta, comentarios: { "/issues/25/comments?per_page=20": [] } });
  const emails2 = [];
  const r2 = await procesarWatchdog({ ...base, ghImpl: gh2, emailImpl: async (s, t) => emails2.push({ s, t }) });
  assert.equal(r2.exitCode, 0);
  assert.equal(gh2.calls.filter((c) => c.method === "POST" && c.p === "/issues").length, 0, "no abre otra incidencia");
  assert.equal(gh2.calls.filter((c) => c.method === "POST").length, 0, "ya avisó hoy: ni comentario ni correo");
  assert.equal(emails2.length, 0);
});

test("procesarWatchdog: comentario diario en la incidencia de aviso cuando el aviso de hoy aún no está", async () => {
  const avisoAbierta = [{ number: 25, title: "Aviso: fuente externa sin datos nuevos", html_url: "https://github.com/o/r/issues/25", body: "avisos anteriores" }];
  const gh = ghMock({
    abiertos: avisoAbierta,
    comentarios: { "/issues/25/comments?per_page=20": [{ body: `${AVISO_DIARIO_MARCA} 2026-12-11: aviso de ayer` }] },
  });
  const emails = [];
  const res = await procesarWatchdog({
    checksList: checksAviso, dry: false, token: "tok", repo: "o/r",
    ghImpl: gh, emailImpl: async (s, t) => emails.push({ s, t }), log: () => {},
    now: new Date("2026-12-12T18:00:00Z"),
  });
  assert.equal(res.exitCode, 0);
  const comentarios = gh.calls.filter((c) => c.method === "POST" && /\/comments/.test(c.p));
  assert.equal(comentarios.length, 1);
  assert.match(comentarios[0].body.body, new RegExp(`${AVISO_DIARIO_MARCA} 2026-12-12`));
  assert.equal(emails.length, 0, "sin correo nuevo: el aviso diario va como comentario");
});

test("procesarWatchdog: con un FALLA real, el aviso va dentro del cuerpo y el run sigue en rojo", async () => {
  const gh = ghMock({ abiertos: [] });
  const emails = [];
  const res = await procesarWatchdog({
    checksList: [
      ["Portada", async () => { throw new Error("HTTP 500"); }],
      ["Cotizaciones de Lima (SMV)", async () => ({ aviso: true, info: AVISO_LINEA })],
    ],
    dry: false, token: "tok", repo: "o/r",
    ghImpl: gh, emailImpl: async (s, t) => emails.push({ s, t }), log: () => {},
    now: new Date("2026-12-12T18:00:00Z"),
  });
  assert.equal(res.exitCode, 1);
  const post = gh.calls.find((c) => c.method === "POST" && c.p === "/issues");
  assert.match(post.body.title, /^Incidencia: Portada$/);
  assert.match(post.body.body, new RegExp(AVISO_DIARIO_MARCA));
  assert.equal(emails.length, 1);
  assert.match(emails[0].s, /Incidencia: Portada/);
});

test("procesarWatchdog: con Apertura + fuente recuperada, cierra la incidencia de aviso y avisa recuperado", async () => {
  // Incidencia de aviso abierta y todos los checks OK (fuente volvió a publicar).
  const avisoAbierta = [{ number: 25, title: "Aviso: fuente externa sin datos nuevos", html_url: "https://github.com/o/r/issues/25", body: "aviso" }];
  const gh = ghMock({ abiertos: avisoAbierta, comentarios: { "/issues/25/comments?per_page=20": [] } });
  const emails = [];
  const res = await procesarWatchdog({
    checksList: [["Portada", async () => "100 ms"], ["Cotizaciones de Lima (SMV)", async () => "último cierre 2026-12-12"]],
    dry: false, token: "tok", repo: "o/r",
    ghImpl: gh, emailImpl: async (s, t) => emails.push({ s, t }), log: () => {},
    now: new Date("2026-12-12T18:00:00Z"),
  });
  assert.equal(res.exitCode, 0);
  assert.ok(gh.calls.some((c) => c.method === "POST" && c.p === "/issues/25/comments" && /Recuperado/.test(c.body.body)));
  assert.ok(gh.calls.some((c) => c.method === "PATCH" && c.p === "/issues/25"));
  assert.equal(emails.length, 1);
  assert.match(emails[0].s, /recuperado/);
});

test("procesarWatchdog: recuperación de fallo real con incidencia #25 abierta -> comentario + cierre (como hoy)", async () => {
  const abierta = [{ number: 25, title: "Incidencia: Cotizaciones de Lima (SMV)", html_url: "https://github.com/o/r/issues/25" }];
  const gh = ghMock({ abiertos: abierta, comentarios: { "/issues/25/comments?per_page=20": [] } });
  const emails = [];
  const res = await procesarWatchdog({
    checksList: [["Portada", async () => "100 ms"]],
    dry: false, token: "tok", repo: "o/r",
    ghImpl: gh, emailImpl: async (s, t) => emails.push({ s, t }), log: () => {},
    now: new Date("2026-12-12T18:00:00Z"),
  });
  assert.equal(res.exitCode, 0);
  assert.ok(gh.calls.some((c) => c.method === "POST" && c.p === "/issues/25/comments"));
  assert.ok(gh.calls.some((c) => c.method === "PATCH" && c.p === "/issues/25"));
  assert.equal(emails.length, 1);
  assert.match(emails[0].s, /recuperado/);
});

test("avisoDiarioYaEnviadoHoy: marca + fecha de Lima; otro día o sin marca no cuenta", () => {
  assert.equal(avisoDiarioYaEnviadoHoy([`${AVISO_DIARIO_MARCA} 2026-12-12: x`], "2026-12-12"), true);
  assert.equal(avisoDiarioYaEnviadoHoy([`${AVISO_DIARIO_MARCA} 2026-12-11: x`], "2026-12-12"), false);
  assert.equal(avisoDiarioYaEnviadoHoy(["2026-12-12 sin marca"], "2026-12-12"), false);
  assert.equal(avisoDiarioYaEnviadoHoy([], "2026-12-12"), false);
});

// --- Vigía: misma clasificación, sin reintentos inútiles ---

test("vigía: AVISO de cotizaciones del watchdog -> FUENTE_EXTERNA_CAIDA (avisa 1/día, no relanza)", () => {
  const log = [
    "OK     Portada: 120 ms",
    `AVISO  Cotizaciones de Lima (SMV): ${AVISO_LINEA}`,
    "OK     Noticias: 102 noticias, hace 0.5 h",
  ].join("\n");
  const incs = clasificarWatchdog(log);
  assert.equal(incs.length, 1);
  assert.equal(incs[0].codigo, "FUENTE_EXTERNA_CAIDA");
  assert.equal(incs[0].proceso, "Cotizaciones de Lima (SMV)");
  const acciones = decidir(incs, {}, new Date("2026-12-12T18:00:00Z"));
  assert.deepEqual(acciones.map((a) => a.tipo), ["AVISAR"]);
  assert.equal(acciones[0].avisoKey, "FUENTE_EXTERNA_CAIDA:Cotizaciones de Lima (SMV)");
  assert.equal(acciones[0].ventanaMs, 24 * 36e5);
});

test("vigía: FALLA de cotizaciones (fuente con datos nuevos) sigue siendo SMV_BLOQUEO", () => {
  const incs = clasificarWatchdog("FALLA  Cotizaciones de Lima (SMV): último cierre guardado: 2026-12-04; la SMV ya publica hasta 2026-12-11 para ALICORC1");
  assert.equal(incs[0].codigo, "SMV_BLOQUEO");
});

test("vigía: evaluarStatus marca el bloque smv vencido como externo (DATO_VIEJO.externa)", () => {
  const status = {
    smv: { ageHours: 186.6, staleAfterHours: 96, fecha: "2026-12-04", observationDate: "2026-12-04" },
    forecasts: { ageHours: 2, staleAfterHours: 30 },
  };
  const r = evaluarStatus(status, new Date("2026-12-12T18:00:00Z"));
  const smv = r.find((i) => i.bloque === "smv");
  assert.ok(smv, "smv vencido aparece");
  assert.equal(smv.codigo, "DATO_VIEJO");
  assert.equal(smv.externa, true);
  assert.equal(smv.workflow, "smv-precios.yml");
});

test("checkCotizacionesSmv: cierre recién publicado y el job aún con margen -> AVISO; pasadas las 10:00 UTC -> FALLA", async () => {
  // Navidad: último guardado 24-dic; la SMV publica el 28 antes de que corra el job de las 01:00 UTC.
  const status = { smv: { fecha: "2026-12-24", ageDays: 5 } };
  const sondaImpl = async () => ({ ok: true, fecha: "2026-12-28" });
  const res = await checkCotizacionesSmv({ status, sondaImpl, now: Date.parse("2026-12-29T00:17:00Z") });
  assert.equal(res.aviso, true);
  assert.match(res.info, /2026-12-28/);
  await assert.rejects(
    () => checkCotizacionesSmv({ status, sondaImpl, now: Date.parse("2026-12-29T10:17:00Z") }),
    /la SMV ya publica hasta 2026-12-28/,
  );
});
