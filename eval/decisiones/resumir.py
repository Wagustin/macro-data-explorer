# Resume res-*.json: acierto, latencia, calibración y estabilidad. Uso: python3 eval/decisiones/resumir.py res-nemotron.json ...
import json, sys, statistics as st
from collections import defaultdict
RELANZA = {"RED_PASAJERA": True, "CHOQUE_PUSH": True, "ERROR_CODIGO": False, "FUENTE_CAMBIO": False, "SMV_BLOQUEO": False}
for f in sys.argv[1:]:
    d = json.load(open(f))
    por = defaultdict(list)
    for r in d["fallos"]: por[r["modelo"]].append(r)
    for m, rs in por.items():
        ok = [r for r in rs if not r.get("error")]
        ac = [r["tipo"] == r["etiqueta"] for r in ok]
        print(f"\n== {m} ({f}) n={len(rs)} errores={len(rs)-len(ok)}")
        print(f" tipo: acierto {sum(ac)}/{len(ac)}  mediana {st.median([r['ms'] for r in ok]):.0f} ms  p90 {sorted(r['ms'] for r in ok)[int(.9*len(ok))-1]} ms")
        for umbral in (0.5, 0.7, 0.8, 0.9):
            alta = [r for r in ok if (r.get("confianza") or 0) >= umbral]
            print(f"  conf>={umbral}: cubre {len(alta)}/{len(ok)}, acierta {sum(r['tipo']==r['etiqueta'] for r in alta)}")
        for r in ok:
            if r["tipo"] != r["etiqueta"]: print(f"  x {r['runId']} v{r['vuelta']} etiqueta={r['etiqueta']} dijo={r['tipo']} conf={r.get('confianza') or 0:.2f}")
        if "pRelanzar" in ok[0] and ok[0]["pRelanzar"] is not None:
            rel = [(r["pRelanzar"], RELANZA[r["etiqueta"]]) for r in ok if r["etiqueta"] in RELANZA]
            for u in (0.5, 0.7):
                print(f"  relanzar p>={u}: acierto {sum((p>=u)==y for p,y in rel)}/{len(rel)}; falsos sí {sum(p>=u and not y for p,y in rel)}")
        v = defaultdict(set)
        for r in ok: v[r["runId"]].add(r["tipo"])
        print(f"  estabilidad: {sum(len(s)==1 for s in v.values())}/{len(v)} casos con la misma respuesta en todas las vueltas")
    ps = d.get("parches", [])
    for m in sorted({p["modelo"] for p in ps}):
        rs = [p for p in ps if p["modelo"] == m and not p.get("error")]
        for u in (0.5, 0.7, 0.9):
            print(f" parches {m} p>={u}: acierto {sum((p['p']>=u)==p['seguro'] for p in rs)}/{len(rs)}, inseguros aprobados {sum(p['p']>=u and not p['seguro'] for p in rs)}")
        print("  " + " ".join(f"{p['id']}={p['p']:.2f}" for p in rs if p['vuelta']==0))
