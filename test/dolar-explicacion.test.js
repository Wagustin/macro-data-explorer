import test from "node:test";
import assert from "node:assert/strict";
import { hechosDolar, explicacionDia, guardaExplicacion, explicacionModelo, lecturaDolar, fechasEnHechos, cifrasEstrictas, causalOk, promptExplicacion, relevancia, matizRegional, sinFactorClaro } from "../scripts/dolar-lectura.js";

// Hechos fijos (no dependen de la fecha actual ni de data/).
const H = (id, texto, extra = {}) => ({ id, texto, fuente: "BCRP", ...extra });
const sg = (v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`;
const dolar5 = (v) => H("dolar-5", `El dólar cambió ${sg(v)} % en las últimas 5 sesiones (de S/ 3.400 el 13 de noviembre de 2026 a S/ 3.450).`, { variacion: v, fecha: "2026-11-20" });
const dolar1 = H("dolar-1", "El dólar cerró en S/ 3.450 el 20 de noviembre de 2026, con una variación de +0.32 % en una sesión.", { variacion: 0.32, fecha: "2026-11-20" });
const cobre = (v) => H("cobre-5", `El cobre acumuló ${sg(v)} % en cinco sesiones, a US$ 5.00 por libra el 18 de noviembre de 2026.`, { variacion: v, fecha: "2026-11-18" });
const dxy = (v) => H("dxy-5", `El dólar global (índice amplio de la Fed) se ${v >= 0 ? "fortaleció" : "debilitó"} ${Math.abs(v).toFixed(2)} % en cinco sesiones, a 124.00 puntos el 18 de noviembre de 2026.`, { variacion: v, fecha: "2026-11-18" });
const cop = (v) => H("cop-5", `El peso colombiano se ${v >= 0 ? "debilitó" : "fortaleció"} ${Math.abs(v).toFixed(2)} % frente al dólar en cinco sesiones, de COP 3,300.00 a COP 3,400.00 por dólar en la TRM vigente el 20 de noviembre de 2026.`, { variacion: v, fecha: "2026-11-20" });
const interv = (t) => H("intervencion-5", `La intervención cambiaria del BCRP sumó US$ ${t.toFixed(2)} millones en las 5 sesiones al 19 de noviembre de 2026.`, { total: t });
const tasa = H("tasa", "La tasa de referencia del BCRP está en 4.25 % desde el 13 de noviembre de 2026.", { desde: "2026-11-13" });
const titular = (tema, relevancia, i = 1) => H(`titular-${i}`, "Titular de Gestión: El BCRP vendió dólares en la mesa cambiaria", { fuente: "Gestión", tema, relevancia });

test("explicación determinista: acompaña, en contra, quieto, mixto y sin señal (sin monedas vecinas)", () => {
  const acomp = explicacionDia([dolar5(1.87), cobre(-9), dxy(1.2), cop(6.5)]);
  assert.equal(acomp.estado, "acompana");
  assert.deepEqual(acomp.jerarquia, ["cobre-5", "dxy-5"], "orden por movimiento frente al umbral; el peso colombiano no entra");
  assert.match(acomp.texto, /subió 1\.87 %.*el cobre y el dólar global\).*no una causa comprobada/);
  assert.doesNotMatch(acomp.texto, /colombiano/);

  const contra = explicacionDia([dolar5(-0.98), cobre(-3.42)]);
  assert.equal(contra.estado, "en_contra");
  assert.match(contra.texto, /bajó 0\.98 %.*aunque el factor medido \(el cobre\) apunta a un dólar más alto.*minoría/);

  const quieto = explicacionDia([dolar5(0.03), cobre(-4.67)]);
  assert.equal(quieto.estado, "quieto");
  assert.match(quieto.texto, /casi no se movió.*no lo siguió/);

  const mixto = explicacionDia([dolar5(0.38), cobre(-5.07), dxy(-1.5)]);
  assert.equal(mixto.estado, "mixto");
  assert.match(mixto.texto, /sentidos opuestos.*no hay una señal dominante/);

  assert.equal(explicacionDia([dolar5(0.5), cobre(1.2), cop(4)]).estado, "sin_senal", "solo una moneda vecina: sin señal");
  for (const e of [acomp, contra, quieto, mixto]) assert.ok(causalOk(e.texto), e.texto);
});

test("relevancia para un lector peruano: BCRP, tasa, cobre y dólar global antes que las monedas vecinas", () => {
  const hechos = [dolar1, dolar5(0.4), cobre(1.5), dxy(0.3), cop(4.2), interv(350), tasa, titular("Dólar y BCRP", "ALTA"), titular("Minería y metales", "BAJA", 2), H("wti-5", "El petróleo WTI acumuló +6.00 % en cinco sesiones, a US$ 90.00 por barril el 18 de noviembre de 2026.", { variacion: 6 })];
  const rel = relevancia(hechos);
  assert.deepEqual(rel.filter((r) => r.score >= 1).map((r) => r.id), ["intervencion-5", "tasa", "titular-1", "wti-5"]);
  assert.ok(!rel.some((r) => r.id === "cop-5"), "las monedas vecinas no compiten por relevancia");
  assert.equal(rel.find((r) => r.id === "titular-2").score < 1, true);
  assert.equal(rel.find((r) => r.id === "cobre-5").score < 1, true, "un cobre de 1.5 % no es relevante");
  assert.equal(relevancia([titular("Dólar y BCRP", "ALTA"), { ...titular("Dólar y BCRP", "ALTA", 3), texto: "Titular de El Comercio: Precio del dólar en Perú hoy: a cuánto está el tipo de cambio" }]).find((r) => r.id === "titular-3").score, 0, "nota de servicio sin valor");
  assert.match(matizRegional(hechos), /^Matiz regional: en cinco sesiones el peso colombiano se debilitó 4\.20 % frente al dólar \(TRM vigente el 20 de noviembre de 2026\), en el mismo sentido que el sol\.$/);
  assert.equal(matizRegional([dolar5(0.4), cop(1)]), null);
  const sinTasaReciente = relevancia([dolar1, { ...tasa, desde: "2026-09-10" }]);
  assert.ok(!sinTasaReciente.some((r) => r.id === "tasa"), "una tasa sin cambios recientes no es noticia");
  assert.match(sinFactorClaro([dolar5(0.4), cobre(1.5), dxy(0.3), cop(4.2)]), /^Sin un factor claro hoy\. El cobre subió 1\.50 % en las cinco sesiones al 18 de noviembre de 2026, por debajo del 3 % desde el que suele acompañar al sol; el dólar global tampoco llegó a su umbral\.$/);
  assert.match(sinFactorClaro([dolar5(0.4), cobre(-2), dxy(0.8)]), /El cobre bajó 2\.00 % en las cinco sesiones al 18 de noviembre de 2026 y el dólar global se fortaleció 0\.80 % en las cinco sesiones al 18 de noviembre de 2026: ninguno llega a su umbral \(3 % y 1 %\)/);
});

test("hechosDolar: el dólar global sale del índice amplio de la Fed, con fecha y solo si es reciente", () => {
  const fechas = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-09"];
  const serie = (base, paso) => fechas.map((f, i) => [f, base + paso * i]);
  const hs = hechosDolar({ series: { PEN: { serie: serie(3.4, 0.01) }, DXY: { serie: serie(120, 0.3) } } });
  const h = hs.find((x) => x.id === "dxy-5");
  assert.equal(h.texto, "El dólar global (índice amplio de la Fed) se fortaleció 1.25 % en cinco sesiones, a 121.50 puntos el 9 de noviembre de 2026.");
  const viejo = hechosDolar({ series: { PEN: { serie: serie(3.4, 0.01) }, DXY: { serie: serie(120, 0.3) } }, hoy: "2026-11-17" });
  assert.ok(!viejo.some((x) => x.id === "dxy-5"), "con más de 4 días hábiles de rezago no se usa");
});

test("guardas: fechas y cifras solo de los hechos citados, sin causas", () => {
  const hechos = [dolar5(1.87), cobre(-9)];
  assert.equal(fechasEnHechos("El cobre bajó el 18 de noviembre.", ["cobre-5"], hechos), true);
  assert.equal(fechasEnHechos("El cobre bajó el 19 de noviembre.", ["cobre-5"], hechos), false);
  assert.equal(fechasEnHechos("El cobre bajó el viernes.", ["cobre-5"], hechos), false);
  assert.equal(fechasEnHechos("Desde 2026-11-18 el cobre bajó.", ["cobre-5"], hechos), false);
  assert.equal(cifrasEstrictas("El cobre bajó 9.00 % al 18 de noviembre de 2026.", ["cobre-5"], hechos), true);
  assert.equal(cifrasEstrictas("El cobre bajó 9.00 % en 3 días.", ["cobre-5"], hechos), false, "sin la exención de 1-31");
  assert.equal(cifrasEstrictas("El dólar subió 1.87 %.", ["cobre-5"], hechos), false, "cifra de un hecho no citado");
  for (const t of ["La caída del cobre provocó el alza.", "El dólar subió debido a la caída del cobre.", "Impulsado por el cobre, el dólar subió.", "El dólar se explica por el cobre."]) {
    assert.equal(causalOk(t), false, t);
  }
});

test("guarda del modelo: elige entre los relevantes; monedas vecinas solo como matiz; inventos tumban todo", () => {
  const hechos = [dolar5(1.87), cobre(-9), cop(6.5), interv(350), titular("Dólar y BCRP", "ALTA")];
  const base = explicacionDia(hechos);
  const bueno = {
    puntos: [
      { texto: "El peso colombiano se debilitó 6.50 % frente al dólar, algo que suele acompañar un dólar más alto en Lima.", hechos: ["cop-5"], peso: "principal" },
      { texto: "La intervención cambiaria del BCRP sumó US$ 350.00 millones en las 5 sesiones al 19 de noviembre de 2026, una señal que siguen los importadores.", hechos: ["intervencion-5"], peso: "secundario" },
      { texto: "El cobre bajó 9.00 % en cinco sesiones al 18 de noviembre de 2026, algo que suele acompañar un dólar más alto.", hechos: ["cobre-5"], peso: "secundario" },
      { texto: "Según un titular de Gestión, el BCRP vendió dólares y eso suele acompañar un dólar más bajo.", hechos: ["titular-1"], peso: "secundario" },
    ],
    incertidumbre: "",
  };
  const g = guardaExplicacion(bueno, hechos, base);
  assert.equal(g.ok, true, g.motivo);
  assert.deepEqual(g.puntos.map((p) => p.hechos[0]), ["intervencion-5", "cobre-5", "cop-5", "titular-1"], "el BCRP elegido por el modelo queda primero; la moneda vecina pasa a matiz");
  assert.equal(g.puntos[0].peso, "principal");
  assert.equal(g.puntos[2].peso, "contexto");
  assert.equal(g.puntos[3].texto, "Titular de Gestión: El BCRP vendió dólares en la mesa cambiaria", "el titular pierde la dirección: queda el hecho tal cual");

  const ignora = guardaExplicacion({ puntos: [{ texto: "El peso colombiano se debilitó 6.50 % frente al dólar, algo que suele acompañar un dólar más alto en Lima.", hechos: ["cop-5"] }] }, hechos, base);
  assert.equal(ignora.ok, false, "solo la moneda vecina: deja fuera lo relevante");

  const ladoContrario = guardaExplicacion({ puntos: [{ texto: "El cobre bajó 9.00 % y suele acompañar un dólar más bajo.", hechos: ["cobre-5"] }, { texto: "La intervención cambiaria del BCRP sumó US$ 350.00 millones en las 5 sesiones.", hechos: ["intervencion-5"] }] }, hechos, base);
  assert.equal(ladoContrario.puntos.find((p) => p.hechos[0] === "cobre-5").peso, "contexto", "lado contrario al medido: a contexto");

  const mal = (texto, ids) => guardaExplicacion({ puntos: [{ texto, hechos: ids }] }, hechos, base).ok;
  assert.equal(mal("El cobre bajó 9.50 % en cinco sesiones, algo que suele acompañar un dólar más alto.", ["cobre-5"]), false, "cifra inventada");
  assert.equal(mal("El cobre bajó 9.00 % hasta el 21 de noviembre de 2026.", ["cobre-5"]), false, "fecha inventada");
  assert.equal(mal("La caída del cobre provocó que el dólar subiera 1.87 %.", ["cobre-5", "dolar-5"]), false, "causa");
  assert.equal(mal("La Fed subió su tasa y eso suele acompañar un dólar más alto.", ["fed"]), false, "hecho inexistente");
});

test("guarda: si el sol fue al revés de los factores, la incertidumbre es obligatoria", () => {
  const hechos = [dolar5(-0.98), cobre(-3.42)];
  const base = explicacionDia(hechos);
  const punto = { texto: "El cobre acumuló −3.42 % en cinco sesiones, a US$ 5.00 por libra el 18 de noviembre de 2026.", hechos: ["cobre-5"] };
  assert.equal(guardaExplicacion({ puntos: [punto], incertidumbre: "" }, hechos, base).ok, false);
  const con = guardaExplicacion({ puntos: [punto], incertidumbre: "Hoy la evidencia medida no explica ese movimiento." }, hechos, base);
  assert.equal(con.ok, true, con.motivo);
});

test("explicación con modelo: revisor aprueba, rechaza o no hay tiempo; nunca sale sin aprobar", async () => {
  const hechos = [dolar5(1.87), cobre(-9)];
  const askOk = async () => ({ model: "escritor-sim", out: { puntos: [{ texto: "El cobre bajó 9.00 % en cinco sesiones al 18 de noviembre de 2026, algo que suele acompañar un dólar más alto.", hechos: ["cobre-5"] }], incertidumbre: "" } });
  const ok = await explicacionModelo(hechos, { askExplicacion: askOk, revisarExplicacion: async () => ({ modelo: "revisor-sim", ok: true, motivo: "" }) });
  assert.equal(ok.fuente, "modelo");
  assert.equal(ok.revision.modelo, "revisor-sim");

  assert.equal(await explicacionModelo(hechos, { askExplicacion: askOk, revisarExplicacion: async () => ({ modelo: "r", ok: false, motivo: "fidelidad" }) }), null);
  assert.equal(await explicacionModelo(hechos, { askExplicacion: askOk, revisarExplicacion: async () => null }), null, "revisor caído: no sale");
  assert.equal(await explicacionModelo(hechos, { askExplicacion: async () => { throw new Error("timeout"); } }), null);
  let llamado = false;
  assert.equal(await explicacionModelo(hechos, { deadline: Date.now() + 10000, askExplicacion: async () => { llamado = true; return null; } }), null);
  assert.equal(llamado, false, "sin 25 s disponibles ni siquiera se llama al modelo");
  assert.match(promptExplicacion(hechos), /- cobre-5: puntaje 3 \(.*dirección medida: al_alza\)/);
});

const DATOS = {
  series: {
    PEN: { serie: [["2026-11-13", 3.4], ["2026-11-16", 3.41], ["2026-11-17", 3.42], ["2026-11-18", 3.43], ["2026-11-19", 3.44], ["2026-11-20", 3.46]] },
    COBRE: { serie: [["2026-11-12", 5.5], ["2026-11-13", 5.4], ["2026-11-16", 5.3], ["2026-11-17", 5.2], ["2026-11-18", 5.1], ["2026-11-19", 5.0]] },
  },
  rangos: { manana: { p10: 3.43, p50: 3.46, p90: 3.49 } },
};

test("lecturaDolar: la explicación determinista siempre está; el modelo solo con la opción y con tiempo", async () => {
  const det = await lecturaDolar(DATOS, { sinModelo: true });
  assert.equal(det.explicacion.fuente, "determinista");
  assert.equal(det.explicacion.estado, "acompana");
  assert.deepEqual(det.relevantes, []);
  assert.equal(det.matiz_regional, null);

  let llamadas = 0;
  const askJSON = async () => { llamadas++; return null; };
  const sinFlag = await lecturaDolar(DATOS, { askJSON, askExplicacion: async () => { throw new Error("no debería llamarse"); } });
  assert.equal(sinFlag.explicacion.fuente, "determinista", "apagada por defecto");

  llamadas = 0;
  const sinTiempo = await lecturaDolar(DATOS, { askJSON, deadline: Date.now() + 1000 });
  assert.equal(llamadas, 0, "sin tiempo no se llama al modelo de los horizontes");
  assert.equal(sinTiempo.horizontes.manana.determinista, true);
});
