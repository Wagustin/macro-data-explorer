"""Qué factores acompañan al sol: medición fuera de muestra (diciembre de 2026).

Respaldo de FACTORES en scripts/dolar-lectura.js. Para cada factor se mide, por periodo
(2012-2018, donde se fijó el umbral; 2019-2022 y 2023-2026, fuera de muestra):
  - CONTEMP: variación del factor en 5 sesiones frente a la del sol en la MISMA ventana
    (correlación r, % de días con el factor sobre el umbral, acierto de signo y z con
    n efectivo = n/5 por el solapamiento de las ventanas).
  - FWD1 / FWD5: el mismo dato, con su rezago real de publicación a las 06:00 de Lima,
    frente al cambio del sol en el siguiente cierre y en los 5 siguientes.
Además: volatilidad en feriados de EE. UU., días después de una reunión de la Fed y
signo en la regularización del impuesto a la renta.

Uso: python research/factores-dolar/medir.py DIR
DIR recibe las descargas que no están en data/official (Dow Jones del BCRP, PTAX y TRM);
se bajan una sola vez con el User-Agent del proyecto. Necesita pandas.
"""
import json, math, os, re, sys, urllib.request
import pandas as pd, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OFF = os.path.join(ROOT, "data", "official")
DIR = sys.argv[1] if len(sys.argv) > 1 else "/tmp/factores-dolar"
UA = "PerDataBot/1.0 (+https://perdata.site)"
os.makedirs(DIR, exist_ok=True)
FUENTES = {
    "dow.json": "https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PD04721XD/json/2012-01-01/2026-12-31",
    "ptax.json": "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial='01-01-2012'&@dataFinalCotacao='12-31-2026'&$format=json&$select=cotacaoVenda,dataHoraCotacao",
    "trm.json": "https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde&$where=vigenciadesde%3E%3D'2011-12-01'&$order=vigenciadesde&$limit=50000",
    "fomc.html": "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
}
for nombre, url in FUENTES.items():
    destino = os.path.join(DIR, nombre)
    if not os.path.exists(destino):
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=120) as r:
            open(destino, "wb").write(r.read())

MES = {"Ene": 1, "Feb": 2, "Mar": 3, "Abr": 4, "May": 5, "Jun": 6, "Jul": 7, "Ago": 8, "Set": 9, "Sep": 9, "Oct": 10, "Nov": 11, "Dic": 12}
def s(pares):
    x = pd.Series({pd.Timestamp(d): float(v) for d, v in pares}).sort_index()
    return x[~x.index.duplicated()]
def bcrp(archivo):
    out = []
    for p in json.load(open(os.path.join(DIR, archivo)))["periods"]:
        v = p["values"][0]
        if v in ("n.d.", ""): continue
        d, m, y = p["name"].split(".")
        out.append((f"20{y}-{MES[m]:02d}-{int(d):02d}", v))
    return s(out)
def dia_operacion(vigencia):  # la TRM vigente el día D se fija con las operaciones del día hábil anterior
    d = pd.Timestamp(vigencia[:10]) - pd.Timedelta(days=1)
    while d.weekday() >= 5: d -= pd.Timedelta(days=1)
    return str(d.date())

daily = json.load(open(os.path.join(OFF, "bcrp-daily.json")))["series"]
ctx = json.load(open(os.path.join(OFF, "bcrp-contexto.json")))["series"]
fed = json.load(open(os.path.join(OFF, "fed-fx-rates.json")))["series"]
pen = s(daily["PEN"]["serie"])
brl = s([(x["dataHoraCotacao"][:10], x["cotacaoVenda"]) for x in json.load(open(os.path.join(DIR, "ptax.json")))["value"]])
cop = s([(dia_operacion(x["vigenciadesde"]), x["valor"]) for x in json.load(open(os.path.join(DIR, "trm.json")))])
# nombre: (serie, signo esperado del dólar cuando el factor sube, rezago de publicación en sesiones, tipo, umbrales)
FAC = {
    "COBRE": (s(daily["COBRE"]["serie"]), -1, 2, "pct", [1, 2, 3, 4]),
    "ORO": (s(daily["ORO"]["serie"]), -1, 2, "pct", [2, 3]),
    "WTI": (s(daily["WTI"]["serie"]), -1, 2, "pct", [3, 5]),
    "DOW": (bcrp("dow.json"), -1, 2, "suma", [1, 2, 3]),
    "UST10_pb": (s(fed["UST10Y"]), +1, 1, "pb", [10, 15, 20]),
    "DXY_amplio": (s(fed["DXY_AMPLIO"]), +1, 7, "pct", [0.5, 1, 1.5]),
    "USDMXN_H10": (s(fed["USDMXN"]), +1, 7, "pct", [1, 2, 3]),
    "USDBRL_PTAX": (brl, +1, 0, "pct", [1, 1.5, 2, 3]),
    "USDCOP_TRM": (cop, +1, 0, "pct", [1, 1.5, 2, 3]),
    "INTERV_BCRP": (s(ctx["INTERVENCION_BCRP"]["serie"]), -1, 1, "suma", [100, 300, 500]),
}
def cambio5(x, tipo):
    if tipo == "pct": return (x / x.shift(5) - 1) * 100
    if tipo == "pb": return (x - x.shift(5)) * 100
    return x.rolling(5).sum()
PER = lambda d: "2012-18" if d.year <= 2018 else ("2019-22" if d.year <= 2022 else "2023-26")
fwd1 = (pen.shift(-1) / pen - 1) * 100
fwd5 = (pen.shift(-5) / pen - 1) * 100

def mide(x, y, signo, umbral):
    df = pd.concat([x, y], axis=1, keys=["x", "y"], sort=True).dropna()
    df = df[df.y != 0]
    out = []
    for per, g in df.groupby(df.index.map(PER)):
        act = g[g.x.abs() >= umbral]
        hit = (np.sign(act.x) * signo == np.sign(act.y)).mean() if len(act) else float("nan")
        z = (hit - 0.5) / math.sqrt(0.25 / max(1, len(act) / 5)) if len(act) else float("nan")
        out.append(f"{per}: r={g.x.corr(g.y):+.2f} act={len(act) / len(g) * 100:4.1f}% acierto={hit * 100:4.1f}% z={z:+.1f}")
    return " | ".join(out)

for k, (x, signo, rezago, tipo, umbrales) in FAC.items():
    comun = pen.index.intersection(x.index)
    xc = cambio5(x.reindex(comun), tipo)
    pc = (pen.reindex(comun) / pen.reindex(comun).shift(5) - 1) * 100
    xp = cambio5(x, tipo).reindex(pen.index, method="ffill").shift(rezago)
    for u in umbrales:
        print(f"{k} umbral {u}\n  CONTEMP {mide(xc, pc, signo, u)}\n  FWD1    {mide(xp, fwd1, signo, u)}\n  FWD5    {mide(xp, fwd5, signo, u)}")

# Días con algún factor sobre el umbral (con los rezagos reales a las 06:00)
activo = lambda x, tipo, rez, u: cambio5(x, tipo).reindex(pen.index, method="ffill").shift(rez).abs() >= u
alguno = activo(FAC["COBRE"][0], "pct", 2, 3) | activo(brl, "pct", 0, 2) | activo(cop, "pct", 0, 2)
print("Días con algún factor (cobre 3 %, real 2 %, peso 2 %):", {p: float(round(g.mean() * 100, 1)) for p, g in alguno.groupby(alguno.index.map(PER))})

# Calendario
d1 = ((pen / pen.shift(1) - 1) * 100).dropna(); a = d1.abs()
def nth(y, m, wd, n):
    d = pd.Timestamp(y, m, 1)
    while d.weekday() != wd: d += pd.Timedelta(days=1)
    return d + pd.Timedelta(days=7 * (n - 1))
def last(y, m, wd):
    d = (pd.Timestamp(y, m, 1) + pd.offsets.MonthEnd(0))
    while d.weekday() != wd: d -= pd.Timedelta(days=1)
    return d
def obs(d): return d + pd.Timedelta(days=1) if d.weekday() == 6 else (d - pd.Timedelta(days=1) if d.weekday() == 5 else d)
fus = set()
for y in range(2012, 2027):
    fus |= {obs(pd.Timestamp(y, 1, 1)), nth(y, 1, 0, 3), nth(y, 2, 0, 3), last(y, 5, 0), obs(pd.Timestamp(y, 7, 4)), nth(y, 9, 0, 1), nth(y, 11, 3, 4), obs(pd.Timestamp(y, 12, 25))}
    if y >= 2022: fus.add(obs(pd.Timestamp(y, 6, 19)))
m = a.index.isin(fus)
print(f"Feriado EE. UU. con Lima abierta: n={m.sum()} |var| media {a[m].mean():.3f} % frente a {a[~m].mean():.3f} %;",
      {p: f"{a[m & (a.index.map(PER) == p)].mean():.3f} vs {a[~m & (a.index.map(PER) == p)].mean():.3f}" for p in ["2012-18", "2019-22", "2023-26"]})
h = open(os.path.join(DIR, "fomc.html"), encoding="utf-8", errors="replace").read()
anios = [(mm.start(), mm.group(1)) for mm in re.finditer(r"(\d{4}) FOMC Meetings", h)]
MESES = {n: i + 1 for i, n in enumerate(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])}
fomc = []
for i, (pos, y) in enumerate(anios):
    seg = h[pos: anios[i + 1][0] if i + 1 < len(anios) else len(h)]
    for mo, dd in re.findall(r"fomc-meeting__month[^>]*>\s*<strong>([^<]+)</strong>.*?fomc-meeting__date[^>]*>([^<]+)<", seg, re.S):
        if "notation" in dd: continue
        fomc.append(pd.Timestamp(int(y), MESES[mo.split("/")[-1][:3]], int(re.findall(r"\d+", dd)[-1])))
idx = a.index[a.index >= "2021-01-01"]
sig = {idx[idx > f][0] for f in fomc if (idx > f).any() and f <= idx[-1]}
ms = idx.isin(sig)
print(f"Día siguiente a la Fed (2021-2026): n={ms.sum()} |var| media {a.reindex(idx)[ms].mean():.3f} % frente a {a.reindex(idx)[~ms].mean():.3f} %")
for p in ["2012-18", "2019-22", "2023-26"]:
    g = d1[d1.index.map(PER) == p]
    reg = g[((g.index.month == 3) & (g.index.day >= 15)) | ((g.index.month == 4) & (g.index.day <= 15))]
    print(f"Regularización del IR {p}: media {reg.mean():+.4f} % frente a {g.drop(reg.index).mean():+.4f} %")
