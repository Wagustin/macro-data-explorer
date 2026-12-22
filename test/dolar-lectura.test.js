import test from "node:test";
import assert from "node:assert/strict";
import { hechosDolar, lecturaDolar, lecturaDeterminista, corregirDireccion, factoresActivos, sinFactorClaro, feriadoEEUU, habilesEntre, prohibidoOk } from "../scripts/dolar-lectura.js";

const DATOS = {
  series: {
    PEN: {
      serie: [
        ["2026-11-03", 3.4],
        ["2026-11-04", 3.41],
        ["2026-11-05", 3.42],
        ["2026-11-06", 3.43],
        ["2026-11-07", 3.44],
        ["2026-11-09", 3.45],
      ],
    },
    COBRE: {
      serie: [
        ["2026-11-03", 6.0],
        ["2026-11-04", 6.1],
        ["2026-11-05", 6.2],
        ["2026-11-06", 6.3],
        ["2026-11-07", 6.4],
        ["2026-11-09", 6.5],
      ],
    },
    ORO: {
      serie: [
        ["2026-11-03", 4000],
        ["2026-11-04", 4010],
        ["2026-11-05", 4020],
        ["2026-11-06", 4030],
        ["2026-11-07", 4040],
        ["2026-11-09", 4050],
      ],
    },
    WTI: {
      serie: [
        ["2026-11-03", 90],
        ["2026-11-04", 91],
        ["2026-11-05", 92],
        ["2026-11-06", 93],
        ["2026-11-07", 94],
        ["2026-11-09", 95],
      ],
    },
  },
  contexto: {
    INTERVENCION_BCRP: {
      serie: [
        ["2026-11-03", 10],
        ["2026-11-04", 20],
        ["2026-11-05", 0],
        ["2026-11-06", 5],
        ["2026-11-07", 15],
        ["2026-11-09", 10],
      ],
    },
    TASA_REFERENCIA: { serie: [["2026-11-09", 4.5]] },
    RIN: { serie: [["2026-11-09", 96500]] },
  },
  noticias: [
    {
      titulo: "El BCRP vendió dólares en la mesa cambiaria",
      fuente: "Reuters",
      fecha_iso: "2026-11-09T10:00:00Z",
    },
  ],
  rangos: {
    manana: { p10: 3.4, p50: 3.45, p90: 3.5, fecha: "2026-11-10" },
    semana: { p10: 3.38, p50: 3.45, p90: 3.52, fecha: "2026-11-14" },
    mes: { p10: 3.35, p50: 3.45, p90: 3.55, fecha: "2026-12-09" },
  },
};

test("hechosDolar calcula variaciones y sumas desde las series de ejemplo", () => {
  const hechos = hechosDolar(DATOS);
  const porId = Object.fromEntries(hechos.map((h) => [h.id, h.texto]));

  assert.equal(porId["dolar-1"], "El dólar cerró en S/ 3.450 el 9 de noviembre de 2026, con una variación de +0.29 % en una sesión.");
  assert.equal(porId["dolar-5"], "El dólar cambió +1.47 % en las últimas 5 sesiones (de S/ 3.400 el 3 de noviembre de 2026 a S/ 3.450 el 9 de noviembre de 2026).");
  assert.equal(porId["cobre-5"], "El cobre acumuló +8.33 % en cinco sesiones, a US$ 6.50 por libra el 9 de noviembre de 2026.");
  assert.equal(porId["oro-5"], "El oro acumuló +1.25 % en cinco sesiones, a US$ 4,050.00 por onza el 9 de noviembre de 2026.");
  assert.equal(porId["wti-5"], "El petróleo WTI acumuló +5.56 % en cinco sesiones, a US$ 95.00 por barril el 9 de noviembre de 2026.");
  assert.equal(porId["intervencion-5"], "La intervención cambiaria del BCRP sumó US$ 50.00 millones en las 5 sesiones al 9 de noviembre de 2026.");
  assert.equal(porId["tasa"], "La tasa de referencia del BCRP está en 4.50 % desde el 9 de noviembre de 2026.");
  assert.equal(porId["rin"], "Las reservas internacionales netas fueron de US$ 96,500.00 millones el 9 de noviembre de 2026.");
  assert.match(porId["titular-1"], /Reuters.*BCRP vendió dólares/);
});

test("un texto con cifra inventada se rechaza y cae a la versión determinista", async () => {
  let intentos = 0;
  const badOut = {
    al_alza: [{ texto: "El cobre subió 9.99 % en cinco sesiones, un factor que podría presionar al alza.", hechos: ["cobre-5"] }],
    a_la_baja: [],
    resumen: "El rango va entre S/ 3.400 y S/ 3.500; es una estadística.",
  };
  const out = await lecturaDolar(DATOS, {
    askJSON: async () => {
      intentos++;
      return { model: "llm-test", out: badOut };
    },
    revisar: async () => ({ modelo: "revisor-test", ok: true, motivo: "" }),
  });
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(out.horizontes[h].determinista, true, `${h} cae a determinista`);
    assert.equal(out.horizontes[h].revision.motivo, "versión determinista");
  }
  // cada horizonte intentó una vez y el reintento tampoco pasó el control de cifras
  assert.equal(intentos, 6);
});

test("un texto con «subirá» o «recomendamos comprar» se rechaza", async () => {
  const outSubira = await lecturaDolar(DATOS, {
    askJSON: async () => ({
      model: "llm-test",
      out: {
        al_alza: [{ texto: "El dólar subirá mañana por el cobre, según el modelo.", hechos: ["cobre-5"] }],
        a_la_baja: [],
        resumen: "El rango va entre S/ 3.400 y S/ 3.500; es una estadística.",
      },
    }),
    revisar: async () => ({ modelo: "revisor-test", ok: true, motivo: "" }),
  });
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(outSubira.horizontes[h].determinista, true, `${h} rechaza «subirá»`);
  }

  const outCompra = await lecturaDolar(DATOS, {
    askJSON: async () => ({
      model: "llm-test",
      out: {
        al_alza: [{ texto: "Recomendamos comprar dólares por el cobre.", hechos: ["cobre-5"] }],
        a_la_baja: [],
        resumen: "El rango va entre S/ 3.400 y S/ 3.500; es una estadística.",
      },
    }),
    revisar: async () => ({ modelo: "revisor-test", ok: true, motivo: "" }),
  });
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(outCompra.horizontes[h].determinista, true, `${h} rechaza «comprar»`);
  }
});

test("con el revisor caído, solo pasa lo que cumple forma y cifras", async () => {
  const resumenPara = (h) => {
    const r = DATOS.rangos[h];
    return `El rango de ${h} va entre S/ ${r.p10.toFixed(3).replace(".", ".")} y S/ ${r.p90.toFixed(3)}; es una estadística, no una promesa.`;
  };
  const out = await lecturaDolar(DATOS, {
    askJSON: async (prompt) => {
      const h = prompt.includes("el siguiente cierre") ? "manana" : prompt.includes("próxima semana") ? "semana" : "mes";
      return {
        model: "llm-test",
        out: {
          al_alza: [{ texto: "El cobre subió 8.33 % en cinco sesiones, un factor que podría presionar al alza.", hechos: ["cobre-5"] }],
          a_la_baja: [],
          resumen: resumenPara(h),
        },
      };
    },
    revisar: async () => null,
  });
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(out.horizontes[h].determinista, false, `${h} pasa sin revisor`);
    assert.equal(out.horizontes[h].revision.ok, null);
    assert.equal(out.horizontes[h].revision.motivo, "revisor no disponible");
    assert.equal(out.horizontes[h].modelo, "llm-test");
  }

  const outMalo = await lecturaDolar(DATOS, {
    askJSON: async () => ({
      model: "llm-test",
      out: {
        al_alza: [{ texto: "El cobre subió 9.99 % en cinco sesiones, un factor que podría presionar al alza.", hechos: ["cobre-5"] }],
        a_la_baja: [],
        resumen: "El rango va entre S/ 3.400 y S/ 3.500; es una estadística.",
      },
    }),
    revisar: async () => null,
  });
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(outMalo.horizontes[h].determinista, true, `${h} sin revisor no pasa cifras inventadas`);
  }
});

// ---- Dirección: solo cobre (3 %), real brasileño y peso colombiano (2 %), con fecha del dato ----
const H = (id, texto, extra = {}) => ({ id, texto, fuente: "BCRP", ...extra });
const RANGO = { p10: 3.43, p50: 3.45, p90: 3.47 };

test("cobre a la baja (3 % o más) acompaña un dólar al alza; al alza, uno a la baja; la frase lleva la fecha", () => {
  const baja = lecturaDeterminista([H("cobre-5", "El cobre acumuló −3.23 % en cinco sesiones, a US$ 6.44 por libra el 4 de noviembre de 2026.")], RANGO, "manana");
  assert.equal(baja.al_alza.length, 1);
  assert.equal(baja.a_la_baja.length, 0);
  assert.match(baja.al_alza[0].texto, /sol más débil/);
  assert.match(baja.al_alza[0].texto, /al 4 de noviembre de 2026/);
  assert.match(baja.al_alza[0].texto, /suele acompañar/);
  const sube = lecturaDeterminista([H("cobre-5", "El cobre acumuló +4.10 % en cinco sesiones, a US$ 6.60 por libra el 4 de noviembre de 2026.")], RANGO, "manana");
  assert.equal(sube.a_la_baja.length, 1);
  assert.equal(sube.al_alza.length, 0);
  assert.match(sube.a_la_baja[0].texto, /sol más fuerte/);
});

test("un cobre por debajo del 3 % no empuja a ningún lado", () => {
  for (const v of ["+0.40", "−2.90", "+2.99"]) {
    const r = lecturaDeterminista([H("cobre-5", `El cobre acumuló ${v} % en cinco sesiones, a US$ 6.50 por libra el 4 de noviembre de 2026.`)], RANGO, "manana");
    assert.equal(r.al_alza.length + r.a_la_baja.length, 0, `cobre ${v} %`);
  }
});

test("oro, petróleo, la intervención del BCRP y los movimientos del dólar no tienen dirección: van a contexto", () => {
  const hechos = [
    H("oro-5", "El oro acumuló +3.10 % en cinco sesiones, a US$ 4,100.00 por onza el 4 de noviembre de 2026."),
    H("wti-5", "El petróleo WTI acumuló −14.26 % en cinco sesiones, a US$ 88.12 por barril el 4 de noviembre de 2026."),
    H("intervencion-5", "La intervención cambiaria del BCRP sumó US$ 9.00 millones en las 5 sesiones al 4 de noviembre de 2026."),
    H("dolar-5", "El dólar cambió −0.26 % en las últimas 5 sesiones (de S/ 3.461 el 29 de octubre de 2026 a S/ 3.452)."),
  ];
  const r = lecturaDeterminista(hechos, RANGO, "manana");
  assert.equal(r.al_alza.length + r.a_la_baja.length, 0);
  const ids = r.contexto.flatMap((p) => p.hechos);
  assert.ok(ids.includes("intervencion-5") && ids.includes("dolar-5"));
  assert.ok(!ids.includes("oro-5") && !ids.includes("wti-5"), "oro y petróleo ni se mencionan sin relación clara");
});

// Serie de 6 puntos que termina en `fin` con variación `pct` en cinco sesiones.
const serie6 = (fechas, inicio, pct) => fechas.map((f, i) => [f, i === fechas.length - 1 ? inicio * (1 + pct / 100) : inicio]);
const FECHAS = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-09"];
const conRegion = (brl, cop, extra = {}) => ({
  ...DATOS,
  series: { ...DATOS.series, USDBRL: { serie: serie6(FECHAS, 5.5, brl) }, USDCOP: { serie: serie6(FECHAS, 3500, cop) } },
  ...extra,
});

test("real brasileño y peso colombiano: hechos con fecha y dirección solo desde el 2 %", () => {
  const hechos = hechosDolar(conRegion(2.5, -2.2));
  const porId = Object.fromEntries(hechos.map((h) => [h.id, h]));
  assert.equal(porId["brl-5"].texto, "El real brasileño se debilitó 2.50 % frente al dólar en cinco sesiones, de R$ 5.5000 a R$ 5.6375 por dólar al 9 de noviembre de 2026.");
  assert.match(porId["cop-5"].texto, /^El peso colombiano se fortaleció 2.20 % frente al dólar .* en la TRM vigente el 9 de noviembre de 2026\.$/);
  const act = Object.fromEntries(factoresActivos(hechos).map((f) => [f.id, f]));
  assert.equal(act["brl-5"].lado, "al_alza");
  assert.equal(act["cop-5"].lado, "a_la_baja");
  assert.equal(act["cobre-5"].lado, "a_la_baja", "el cobre de DATOS sube 8.33 %");
  assert.match(act["brl-5"].texto, /al 9 de noviembre de 2026.*suele acompañar un dólar más alto/);

  const quieto = factoresActivos(hechosDolar(conRegion(1.9, -1.5)));
  assert.deepEqual(quieto.map((f) => f.id), ["cobre-5"], "por debajo del 2 % las monedas no tienen dirección");
});

test("datos viejos no se usan: un factor con más de 3 días hábiles de rezago se descarta", () => {
  assert.equal(habilesEntre("2026-11-04", "2026-11-09"), 3);
  const viejo = {
    ...DATOS,
    series: { ...DATOS.series, COBRE: { serie: serie6(["2026-10-26", "2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30", "2026-11-03"], 6, 5) } },
  };
  const ids = hechosDolar(viejo).map((h) => h.id);
  assert.ok(!ids.includes("cobre-5"), "cobre al 3 de noviembre con el dólar al 9: 4 días hábiles");
  assert.equal(factoresActivos(hechosDolar(viejo)).length, 0);
  // Con la fecha del boletín, el límite es de 4 días hábiles desde el dato
  const conHoy = hechosDolar({ ...DATOS, hoy: "2026-11-13" }).map((h) => h.id);
  assert.ok(conHoy.includes("cobre-5"), "dato del lunes 9 en el boletín del viernes 13: 4 días hábiles");
  const tarde = hechosDolar({ ...DATOS, hoy: "2026-11-16" }).map((h) => h.id);
  assert.ok(!tarde.includes("cobre-5"), "y el lunes 16 ya es viejo");
});

test("sin factor sobre su umbral: «sin un factor claro hoy» con cifras y fechas, y ningún lado", async () => {
  const datos = conRegion(0.5, -1.2, { series: { ...conRegion(0.5, -1.2).series, COBRE: { serie: serie6(FECHAS, 6, 1.8) } } });
  const hechos = hechosDolar(datos);
  const txt = sinFactorClaro(hechos);
  assert.match(txt, /^Sin un factor claro hoy\./);
  assert.match(txt, /El cobre subió 1.80 % en las cinco sesiones al 9 de noviembre de 2026, por debajo del 3 %/);
  assert.doesNotMatch(txt, /real brasileño|peso colombiano/, "las monedas vecinas no protagonizan la frase");
  // Un cobre que casi no se movió se nombra sin cifra: no sale todos los días con un dato sin peso.
  const quieto = sinFactorClaro(hechosDolar({ ...datos, series: { ...datos.series, COBRE: { serie: serie6(FECHAS, 6, 0.4) } } }));
  assert.equal(quieto, "Sin un factor claro hoy. El cobre no se movió en cinco sesiones lo suficiente para acompañar al sol.");
  const out = await lecturaDolar(datos);
  assert.equal(out.sin_factor, txt);
  for (const h of ["manana", "semana", "mes"]) assert.equal(out.horizontes[h].al_alza.length + out.horizontes[h].a_la_baja.length, 0);
  assert.equal(sinFactorClaro(hechosDolar(DATOS)), null, "con el cobre sobre el umbral no hay frase de «sin factor»");
  const soloRegion = hechosDolar(conRegion(2.5, 0.3, { series: { ...conRegion(2.5, 0.3).series, COBRE: { serie: serie6(FECHAS, 6, 1.4) } } }));
  assert.match(sinFactorClaro(soloRegion), /^Sin un factor claro hoy\./, "si solo se mueve una moneda vecina, sigue sin factor claro");
  assert.match(sinFactorClaro([]), /no hay datos recientes/);
});

test("qué mirar hoy: feriado en EE. UU. con Lima abierta o feriado en el Perú, sin dirección", async () => {
  assert.equal(feriadoEEUU("2026-11-26"), "Día de Acción de Gracias");
  assert.equal(feriadoEEUU("2027-07-05"), "Día de la Independencia", "el 4 de julio de 2027 cae domingo");
  assert.equal(feriadoEEUU("2026-11-27"), null);
  const gracias = await lecturaDolar({ ...DATOS, hoy: "2026-11-26" });
  assert.equal(gracias.mirar_hoy.length, 1);
  assert.match(gracias.mirar_hoy[0].texto, /^Hoy es feriado en EE\. UU\. \(Día de Acción de Gracias\)/);
  assert.doesNotMatch(gracias.mirar_hoy[0].texto, /alza|baja|suele acompañar/);
  const peru = await lecturaDolar({ ...DATOS, hoy: "2026-12-08" });
  assert.match(peru.mirar_hoy[0].texto, /^Hoy y mañana son feriados en el Perú/, "8 y 9 de diciembre seguidos");
  const unSolo = await lecturaDolar({ ...DATOS, hoy: "2026-07-29" });
  assert.match(unSolo.mirar_hoy[0].texto, /^Hoy es feriado en el Perú/);
  const sabado = await lecturaDolar({ ...DATOS, hoy: "2026-11-14" });
  assert.equal(sabado.mirar_hoy.length, 0);
  const sinFecha = await lecturaDolar(DATOS);
  assert.equal(sinFecha.mirar_hoy.length, 0, "sin la fecha del boletín no hay calendario");
});

test("la guardia de dirección corrige al modelo: lado, fecha, factores omitidos y puntos sin respaldo", () => {
  const hechos = [
    H("cobre-5", "El cobre acumuló +4.10 % en cinco sesiones, a US$ 6.60 por libra el 4 de noviembre de 2026."),
    H("oro-5", "El oro acumuló +3.10 % en cinco sesiones, a US$ 4,100.00 por onza el 4 de noviembre de 2026."),
    H("brl-5", "El real brasileño se debilitó 2.40 % frente al dólar en cinco sesiones, de R$ 5.5000 a R$ 5.6320 por dólar al 4 de noviembre de 2026.", { fecha: "2026-11-04", variacion: 2.4 }),
    H("titular-1", "Titular de Reuters: El BCRP vendió dólares"),
  ];
  const salida = corregirDireccion({
    al_alza: [
      { texto: "El cobre subió 4,10 % en cinco sesiones.", hechos: ["cobre-5"] },
      { texto: "El oro subió 3,10 % en cinco sesiones.", hechos: ["oro-5"] },
      { texto: "El BCRP vendió dólares, lo que podría presionar al alza.", hechos: ["titular-1"] },
    ],
    a_la_baja: [],
    contexto: [
      { texto: "El oro acumuló 3,10 % y suele acompañar un dólar más bajo.", hechos: ["oro-5"] },
      { texto: "El oro acumuló +3.10 % en cinco sesiones.", hechos: ["oro-5"] },
    ],
  }, hechos);
  // cobre al lado correcto y con la frase determinista (la del modelo no tenía fecha ni «suele»)
  assert.equal(salida.a_la_baja.length, 1);
  assert.deepEqual(salida.a_la_baja[0].hechos, ["cobre-5"]);
  assert.match(salida.a_la_baja[0].texto, /al 4 de noviembre de 2026.*suele acompañar/);
  // el real (omitido por el modelo) se agrega; oro y titular no reciben dirección
  assert.deepEqual(salida.al_alza.map((p) => p.hechos[0]), ["brl-5"]);
  // en contexto no queda lenguaje de dirección
  assert.deepEqual(salida.contexto.map((p) => p.texto), ["El oro acumuló +3.10 % en cinco sesiones."]);
});

test("el modelo recibe la lista de factores activos y no puede afirmar causas", async () => {
  const prompts = [];
  await lecturaDolar(conRegion(2.5, 0.3), {
    askJSON: async (prompt) => { prompts.push(prompt); return null; },
    revisar: async () => null,
  });
  assert.ok(prompts.length > 0);
  assert.match(prompts[0], /cobre-5 → a_la_baja; brl-5 → al_alza\./);
  assert.match(prompts[0], /suele acompañar/);
  assert.doesNotMatch(prompts[0], /Un titular solo puede ir en al_alza/);
  for (const t of ["El cobre presionará al dólar.", "Eso provocará un dólar más alto.", "Causará presión."]) assert.equal(prohibidoOk(t), false, t);
  assert.equal(prohibidoOk("El cobre subió 4.10 %, algo que suele acompañar un dólar más bajo."), true);
});

test("camino con modelo: un punto con dirección sin factor activo no sale, y el factor activo siempre sale", async () => {
  const datos = conRegion(0.4, 0.3, { series: { ...conRegion(0.4, 0.3).series, COBRE: { serie: serie6(FECHAS, 6, -3.5) } } });
  const out = await lecturaDolar(datos, {
    askJSON: async () => ({
      model: "llm-test",
      out: {
        al_alza: [],
        a_la_baja: [{ texto: "El BCRP vendió dólares en la mesa cambiaria, según Reuters.", hechos: ["titular-1"] }],
        contexto: [],
        resumen: "",
      },
    }),
    revisar: async () => ({ modelo: "revisor-test", ok: true, motivo: "" }),
  });
  for (const h of ["manana", "semana", "mes"]) {
    const x = out.horizontes[h];
    assert.equal(x.determinista, false);
    assert.equal(x.a_la_baja.length, 0, `${h}: el titular no recibe dirección`);
    assert.deepEqual(x.al_alza.map((p) => p.hechos[0]), ["cobre-5"], `${h}: el cobre que bajó 3.50 % sale al alza`);
  }
  assert.equal(out.sin_factor, null);
});

// ---- Revisor caído de verdad: sin NVIDIA_API_KEY, revisarNIM (el de producción) no llama a la red ----
async function conSinClaveNIM(fn) {
  const clave = process.env.NVIDIA_API_KEY;
  delete process.env.NVIDIA_API_KEY;
  try {
    return await fn();
  } finally {
    if (clave !== undefined) process.env.NVIDIA_API_KEY = clave;
  }
}

test("sin NVIDIA_API_KEY el revisor real devuelve null sin tocar la red y la lectura sale si pasa forma y cifras", async (t) => {
  const llamadas = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    llamadas.push(String(url));
    throw new Error("red no permitida en tests");
  });
  const out = await conSinClaveNIM(() => lecturaDolar(DATOS, {
    askJSON: async (prompt) => {
      const h = prompt.includes("el siguiente cierre") ? "manana" : prompt.includes("próxima semana") ? "semana" : "mes";
      const r = DATOS.rangos[h];
      return {
        model: "llm-test",
        out: {
          al_alza: [{ texto: "El cobre subió 8.33 % en cinco sesiones, un factor que podría presionar al alza.", hechos: ["cobre-5"] }],
          a_la_baja: [],
          resumen: `El rango de ${h} va entre S/ ${r.p10.toFixed(3)} y S/ ${r.p90.toFixed(3)}; es una estadística, no una promesa.`,
        },
      };
    },
  }));
  assert.equal(llamadas.length, 0, "sin clave no debe haber llamadas de red al revisor");
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(out.horizontes[h].determinista, false, `${h}: sin revisor sale el texto del modelo que pasó forma y cifras`);
    assert.equal(out.horizontes[h].revision.motivo, "revisor no disponible", `${h}: el motivo deja constancia del revisor caído`);
    assert.equal(out.horizontes[h].revision.ok, null, `${h}: no hay aprobación del revisor`);
  }
});

test("sin NVIDIA_API_KEY y con una cifra inventada, ningún horizonte sale del modelo: cae a la versión determinista", async (t) => {
  const llamadas = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    llamadas.push(String(url));
    throw new Error("red no permitida en tests");
  });
  const out = await conSinClaveNIM(() => lecturaDolar(DATOS, {
    askJSON: async () => ({
      model: "llm-test",
      out: {
        al_alza: [{ texto: "El cobre subió 9.99 % en cinco sesiones, un factor que podría presionar al alza.", hechos: ["cobre-5"] }],
        a_la_baja: [],
        resumen: "El rango va entre S/ 3.400 y S/ 3.500; es una estadística.",
      },
    }),
  }));
  assert.equal(llamadas.length, 0, "sin clave no debe haber llamadas de red al revisor");
  for (const h of ["manana", "semana", "mes"]) {
    assert.equal(out.horizontes[h].determinista, true, `${h}: la cifra inventada no llega a publicarse aunque el revisor esté caído`);
  }
});
