import test from "node:test";
import assert from "node:assert/strict";
import { latestOfficial, latestRevision } from "../api/status.js";

// /api/status: el bloque de un factor del boletín toma la fecha de la serie más atrasada.
test("latestOfficial: con series, la fecha es la del factor más atrasado; sin ellas, la más reciente", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    series: {
      PEN: { serie: [["2026-12-04", 3.47], ["2026-12-07", 3.47]] },
      COBRE: { serie: [["2026-12-01", 5.5], ["2026-12-02", 5.4]] },
      WTI: { serie: [["2026-12-04", 83]] },
    },
  }), { status: 200 });
  try {
    assert.equal((await latestOfficial("bcrp-daily", 96)).observationDate, "2026-12-07");
    const cobre = await latestOfficial("bcrp-daily", 144, { series: ["COBRE", "WTI"] });
    assert.equal(cobre.observationDate, "2026-12-02");
    assert.equal(cobre.staleAfterHours, 144);
    const falta = await latestOfficial("bcrp-daily", 144, { series: ["COBRE", "NO_EXISTE"] });
    assert.equal(falta.observationDate, null, "una serie que falta no se da por al día");
    assert.equal(falta.ageHours, null);
  } finally {
    globalThis.fetch = original;
  }
});

// /api/status: el bloque revision cuenta las historias que un segundo modelo revisó (ok true o false).
test("latestRevision: 3 historias (ok true, ok false, ok null) dan revisadas 2 y pct 67", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    actualizado: "2026-12-22T10:00:00Z",
    historias: [
      { titulo: "a", revision: { modelo: "m", ok: true, motivo: "" } },
      { titulo: "b", revision: { modelo: "m", ok: false, motivo: "cifra" } },
      { titulo: "c", revision: { modelo: null, ok: null, motivo: "revisor no disponible" } },
    ],
  }), { status: 200 });
  try {
    const rev = await latestRevision();
    assert.deepEqual(rev, { actualizado: "2026-12-22T10:00:00Z", historias: 3, revisadas: 2, pct: 67 });
  } finally {
    globalThis.fetch = original;
  }
});

test("latestRevision: sin red devuelve digest_unreachable", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("offline"); };
  try {
    assert.deepEqual(await latestRevision(), { error: "digest_unreachable" });
  } finally {
    globalThis.fetch = original;
  }
});
