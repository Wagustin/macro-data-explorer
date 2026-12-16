// Recolecta fallos reales de GitHub Actions para medir los modelos decisionales (no corre en producción).
// Uso: node eval/decisiones/recolectar.mjs > eval/decisiones/casos.jsonl
import { execFileSync } from "node:child_process";
import { clasificarFallo, clasificarWatchdog, extractoLog, recortarExtracto, redactar } from "../../scripts/vigia.mjs";

const REPO = "Wagustin/macro-data-explorer";
const gh = (args) => execFileSync("gh", args, { encoding: "utf8", maxBuffer: 64 << 20 });
const limpiar = (t) => redactar(t).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[correo]");
const runs = JSON.parse(gh(["run", "list", "-R", REPO, "--status", "failure", "--limit", "200", "--json", "databaseId,workflowName,createdAt"]));
const porWf = new Map();
for (const r of runs) {
  const tope = r.workflowName === "Watchdog" ? 14 : 4;
  const l = porWf.get(r.workflowName) || [];
  if (l.length < tope) { l.push(r); porWf.set(r.workflowName, l); }
}
for (const r of [...porWf.values()].flat()) {
  try {
    const { jobs = [], workflowName } = JSON.parse(gh(["run", "view", String(r.databaseId), "-R", REPO, "--json", "jobs,workflowName"]));
    const job = jobs.find((j) => j.conclusion === "failure") || jobs[0];
    const paso = job?.steps?.find((s) => s.conclusion === "failure")?.name ?? "";
    const wfPath = JSON.parse(gh(["api", `repos/${REPO}/actions/runs/${r.databaseId}`, "--jq", "{path}"])).path;
    const wf = wfPath.split("/").pop();
    const log = job?.databaseId ? gh(["api", `repos/${REPO}/actions/jobs/${job.databaseId}/logs`]) : "";
    const logTail = limpiar(recortarExtracto(extractoLog(log), { errores: 20, final: 40, maxChars: 4000 }));
    const reglas = wf === "watchdog.yml" && /Comprobar la web/i.test(paso)
      ? clasificarWatchdog(logTail).map((d) => d.codigo).join(",")
      : clasificarFallo({ workflowPath: wf, stepName: paso, logTail });
    console.log(JSON.stringify({ runId: r.databaseId, fecha: r.createdAt, workflow: wf, nombre: workflowName, paso, reglas, logTail }));
  } catch (e) { console.error(`run ${r.databaseId}: ${e.message.slice(0, 200)}`); }
}
