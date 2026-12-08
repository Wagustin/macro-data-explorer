import test from "node:test";
import assert from "node:assert/strict";
import { latestOfficial } from "../api/status.js";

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
