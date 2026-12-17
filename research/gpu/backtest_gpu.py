# PerData Engine research on Kaggle GPUs (launched by research/gpu/lanzar.mjs, which puts a
# CONFIG = {...} line on top of this file). Reads the monthly history from the private dataset,
# rebuilds the same cuts as scripts/backtest_models.py and writes /kaggle/working/<model>.json in
# the same contract: forecasts["SYM|t"] = 48 x [P10, P25, P50, P75, P90].
#   sonda     install the candidate packages, print versions, licenses and APIs (no forecasts)
#   zeroshot  forecast every cut with each model in CONFIG["modelos"]
#   finetune  fine-tune per temporal fold, forecast only the cuts after each fold's cutoff
import glob
import json
import os
import subprocess
import sys
import time

T0 = time.time()
OUT = "/kaggle/working" if os.path.isdir("/kaggle/working") else os.getcwd()
MAX_H, MIN_CONTEXT, STEP = 48, 36, 6
QUANTILES = [0.1, 0.25, 0.5, 0.75, 0.9]
CONFIG = globals().get("CONFIG", {"tarea": "sonda", "modelos": []})
RESUMEN = {"config": CONFIG, "corridas": []}


def log(*a):
    print(f"[{time.time() - T0:7.0f} s]", *a, flush=True)


def sh(cmd):
    log("$", cmd)
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    tail = (r.stdout + r.stderr).strip().splitlines()[-6:]
    for line in tail:
        print("   ", line[:300])
    return r.returncode == 0


def pip(spec):
    import shlex
    return sh(f"{sys.executable} -m pip install -q " + " ".join(shlex.quote(x) for x in spec.split()))


def gpu_info():
    try:
        return subprocess.run("nvidia-smi --query-gpu=name,memory.total --format=csv,noheader", shell=True,
                              capture_output=True, text=True).stdout.strip()
    except Exception:
        return "sin nvidia-smi"


def load_history():
    files = glob.glob("/kaggle/input/**/history-120.json", recursive=True) or glob.glob("history-120.json")
    if not files:
        raise SystemExit("No encuentro history-120.json en /kaggle/input")
    with open(files[0], encoding="utf-8") as f:
        return json.load(f)


def origins(history):
    """Same as scripts/backtest_models.py: [(sym, t, context, dates)] with the open month dropped."""
    import numpy as np
    out = []
    for sym, series in sorted(history.items()):
        series = series[:-1]
        closes = [float(x["close"]) for x in series]
        for t in range(MIN_CONTEXT, len(closes), STEP):
            out.append((sym, t, np.array(closes[:t], dtype=np.float32), series[t - 1]["date"][:7]))
    return out


def save(name, items, q, parcial=False, extra=None):
    import numpy as np
    out = {}
    for (sym, t, *_), qs in zip(items, q):
        qs = np.sort(np.asarray(qs, dtype=np.float64), axis=-1)
        out[f"{sym}|{t}"] = [[round(float(v), 6) for v in row] for row in qs]
    data = {"model": name, "quantiles": QUANTILES, "forecasts": out}
    if parcial:
        data["parcial"] = True
    if extra:
        data["meta"] = extra
    with open(os.path.join(OUT, f"{name}.json"), "w") as f:
        json.dump(data, f)
    log(f"{name}: {len(out)} cortes guardados")


# ---------------------------------------------------------------- sonda
SONDA_PAQUETES = ["toto-models", "tirex-ts", "granite-tsfm", "cisco-tsm"]
SONDA_MODELOS = ["google/timesfm-2.5-200m-pytorch", "amazon/chronos-2", "amazon/chronos-bolt-base", "Datadog/Toto-2.0-22m",
                 "Datadog/Toto-2.0-313m", "thuml/sundial-base-128m", "NX-AI/TiRex-2", "NX-AI/TiRex",
                 "ibm-granite/granite-timeseries-ttm-r3", "ibm-granite/granite-timeseries-ttm-r2",
                 "cisco-ai/cisco-time-series-model-1.0", "Lefei/VisionTSpp"]


def sonda():
    import importlib
    import inspect
    log("python", sys.version.split()[0], "gpu:", gpu_info())
    sh(f"{sys.executable} -c 'import torch; print(torch.__version__, torch.cuda.is_available())'")
    for p in SONDA_PAQUETES:
        RESUMEN.setdefault("pip", {})[p] = pip(p)
    sh(f"{sys.executable} -m pip list 2>/dev/null | grep -iE 'torch|chronos|timesfm|toto|tirex|granite|transformers|peft|accelerate|numpy|cisco' | tr '\\n' ';'")
    from huggingface_hub import HfApi
    api = HfApi()
    for m in SONDA_MODELOS:
        try:
            info = api.model_info(m)
            card = info.card_data.to_dict() if info.card_data else {}
            lic = card.get("license"), card.get("license_name")
            log("HF", m, "licencia:", lic, "modificado:", str(info.last_modified)[:10])
            RESUMEN.setdefault("hf", {})[m] = {"license": lic}
        except Exception as e:
            log("HF", m, "ERROR", type(e).__name__, str(e)[:120])
    # Usage snippets of the model cards (python blocks only) and the files of the packages without docs here
    import re
    from huggingface_hub import hf_hub_download
    for m in ["Datadog/Toto-2.0-22m", "NX-AI/TiRex-2", "thuml/sundial-base-128m", "ibm-granite/granite-timeseries-ttm-r3",
              "cisco-ai/cisco-time-series-model-1.0"]:
        try:
            text = open(hf_hub_download(m, "README.md"), encoding="utf-8").read()
            blocks = re.findall(r"```(?:python|py)\n(.*?)```", text, re.S)
            print(f"===== {m}: {len(blocks)} bloques")
            for b in blocks[:4]:
                print(b[:1500])
                print("-----")
        except Exception as e:
            log("card", m, "ERROR", str(e)[:150])
    sh(f"{sys.executable} -m pip show -f toto-2 | grep -E '__init__|^Location' | head -20")
    sh(f"{sys.executable} -m pip show -f tirex-ts | grep -E '__init__|^Location' | head -10")


# ---------------------------------------------------------------- zero-shot runners
# Each runner takes a list of 1-D float32 contexts and returns an array (N, 48, 5) of P10 P25 P50 P75 P90.
def device():
    import torch
    return "cuda" if torch.cuda.is_available() else "cpu"


def deciles_to_5(q):
    """(N, H, 9) deciles 0.1 ... 0.9 -> (N, H, 5) with P25/P75 as the mean of the neighbouring deciles."""
    import numpy as np
    q = np.asarray(q)
    return np.stack([q[..., 0], (q[..., 1] + q[..., 2]) / 2, q[..., 4], (q[..., 6] + q[..., 7]) / 2, q[..., 8]], axis=-1)


def run_timesfm(ctx, model=None):
    import numpy as np
    from timesfm import TimesFM_2p5_200M_torch, ForecastConfig
    if model is None:
        model = TimesFM_2p5_200M_torch.from_pretrained("google/timesfm-2.5-200m-pytorch")
    # same flags as production (scripts/chronos_batch.py and backtest_models.py); bigger batches on GPU
    model.compile(ForecastConfig(max_context=128, max_horizon=128, normalize_inputs=True,
                                 use_continuous_quantile_head=True, fix_quantile_crossing=True,
                                 infer_is_positive=True, per_core_batch_size=64))
    res = []
    for b in range(0, len(ctx), 256):
        _, q = model.forecast(horizon=MAX_H, inputs=ctx[b:b + 256])
        res.append(deciles_to_5(np.asarray(q)[:, :, 1:10]))
    return np.concatenate(res, axis=0)


def _chronos(ctx, repo, pipe=None):
    import numpy as np
    import torch
    from chronos import BaseChronosPipeline
    if pipe is None:
        pipe = BaseChronosPipeline.from_pretrained(repo, device_map=device())
    res = []
    for b in range(0, len(ctx), 256):
        q, _ = pipe.predict_quantiles([torch.tensor(c) for c in ctx[b:b + 256]], prediction_length=MAX_H, quantile_levels=QUANTILES)
        for item in q:
            res.append(np.asarray(item.float().cpu() if hasattr(item, "cpu") else item, dtype=np.float32).reshape(MAX_H, len(QUANTILES)))
    return np.stack(res)


def run_chronos2(ctx):
    return _chronos(ctx, "amazon/chronos-2")


def run_chronos_bolt_base(ctx):
    return _chronos(ctx, "amazon/chronos-bolt-base")


def run_tirex2(ctx):
    import numpy as np
    import torch
    from tirex2 import TimeseriesType, load_model
    model = load_model("NX-AI/TiRex-2", device=device())
    res = []
    for b in range(0, len(ctx), 256):
        ts = [TimeseriesType(target=torch.tensor(c).unsqueeze(0), past_covariates=None, future_covariates=None) for c in ctx[b:b + 256]]
        for f in model.forecast(ts, prediction_length=MAX_H, output_type="numpy"):
            res.append(deciles_to_5(np.asarray(f)[0].T))  # (1, 9, H) -> (H, 9) -> (H, 5)
    return np.stack(res)


def by_length(ctx, fn):
    """Runs fn(batch of equal-length contexts as a (B, L) tensor) -> (B, H, 5) and puts results back in order."""
    import numpy as np
    import torch
    out = [None] * len(ctx)
    lengths = sorted({len(c) for c in ctx})
    for L in lengths:
        idx = [i for i, c in enumerate(ctx) if len(c) == L]
        for b in range(0, len(idx), 128):
            part = idx[b:b + 128]
            q = fn(torch.tensor(np.stack([ctx[i] for i in part])))
            for i, row in zip(part, q):
                out[i] = row
    return np.stack(out)


def _toto(ctx, repo):
    import numpy as np
    import torch
    from toto2 import Toto2Model
    model = Toto2Model.from_pretrained(repo).to(device()).eval()

    def fn(x):
        # the context must be a whole number of 32-step patches: pad on the left with the first value, masked out
        pad = (-x.shape[1]) % 32
        mask = torch.cat([torch.zeros(x.shape[0], pad, dtype=torch.bool), torch.ones_like(x, dtype=torch.bool)], dim=1)
        x = torch.cat([x[:, :1].expand(-1, pad), x], dim=1)
        x, mask = x.to(device())[:, None, :], mask.to(device())[:, None, :]
        with torch.no_grad():
            q = model.forecast({"target": x, "target_mask": mask,
                                "series_ids": torch.zeros(x.shape[0], 1, dtype=torch.long, device=x.device)},
                               horizon=MAX_H, decode_block_size=768, has_missing_values=pad > 0)
        q = torch.as_tensor(q).float().cpu().numpy()[:, :, 0, :]  # (9, B, H)
        return deciles_to_5(np.transpose(q, (1, 2, 0)))
    return by_length(ctx, fn)


def run_toto2_22m(ctx):
    return _toto(ctx, "Datadog/Toto-2.0-22m")


def run_toto2_313m(ctx):
    return _toto(ctx, "Datadog/Toto-2.0-313m")


# name -> (pip requirements, runner name, licence of the weights). Only permissive licences here.
ZEROSHOT = {
    "timesfm": ("timesfm==3.0.2", "run_timesfm", "Apache-2.0"),
    "chronos2": ("chronos-forecasting>=2.3", "run_chronos2", "Apache-2.0"),
    "chronos_bolt_base": ("chronos-forecasting>=2.3", "run_chronos_bolt_base", "Apache-2.0"),
    "tirex2": ("tirex-2", "run_tirex2", "Apache-2.0"),
    "toto2_22m": ("toto-models", "run_toto2_22m", "Apache-2.0"),
    "toto2_313m": ("toto-models", "run_toto2_313m", "Apache-2.0"),
}


def zeroshot(names):
    """Each model runs in its own process (its own pip set, memory freed after)."""
    for name in names:
        if name not in ZEROSHOT:
            log(f"{name}: modelo desconocido, se omite")
            continue
        req = ZEROSHOT[name][0]
        ok_pip = pip(req) if req else True
        t = time.time()
        env = {**os.environ, "PERDATA_SOLO": name, **(ZEROSHOT[name][3] if len(ZEROSHOT[name]) > 3 else {})}
        ok = ok_pip and subprocess.run([sys.executable, __file__], env=env).returncode == 0
        RESUMEN["corridas"].append({"modelo": name, "ok": ok, "segundos": round(time.time() - t), "licencia": ZEROSHOT[name][2]})
        log(f"{name}: {'ok' if ok else 'FALLÓ'} en {time.time() - t:.0f} s")


def solo(name):
    import numpy as np
    items = origins(load_history())
    limite = CONFIG.get("limite")
    if limite:
        items = items[:: max(1, len(items) // limite)][:limite]
    ctx = [c for _, _, c, _ in items]
    t = time.time()
    q = globals()[ZEROSHOT[name][1]](ctx)
    secs = time.time() - t
    q = np.asarray(q, dtype=np.float64)
    assert q.shape == (len(items), MAX_H, 5), q.shape
    save(name, items, q, parcial=bool(limite), extra={"segundos_pronostico": round(secs), "gpu": gpu_info(), "licencia": ZEROSHOT[name][2]})


# ---------------------------------------------------------------- fine-tuning
# Three temporal folds. Fold k trains only on closes before its cutoff C_k (the last VAL months of that
# span are held out for early stopping) and forecasts only the cuts whose origin month is in
# [C_k, C_k+1): every target it is scored on is after everything it was trained on.
FOLDS = ["2022-01", "2023-07", "2025-01"]
VAL, P_TRAIN, MIN_PAST = 24, 24, 12


def fold_data(history, cutoff):
    """(train series, validation (context, target) pairs) with closes before cutoff only."""
    import numpy as np
    train, val = [], []
    for sym, series in sorted(history.items()):
        closes = np.array([float(x["close"]) for x in series[:-1] if x["date"][:7] < cutoff], dtype=np.float32)
        if len(closes) >= MIN_PAST + P_TRAIN + VAL:
            train.append(closes[:-VAL])
            val.append((closes[:-VAL], closes[-VAL:]))
    return train, val


def fold_items(items, k):
    lo, hi = FOLDS[k], FOLDS[k + 1] if k + 1 < len(FOLDS) else "9999-99"
    return [it for it in items if lo <= it[3] < hi]


def finetune_chronos2(train, val, mode):
    from chronos import BaseChronosPipeline
    from transformers import EarlyStoppingCallback, TrainerCallback
    pipe = BaseChronosPipeline.from_pretrained("amazon/chronos-2", device_map=device())
    curve = []

    class Curve(TrainerCallback):
        def on_evaluate(self, args, state, control, metrics=None, **kw):
            curve.append((state.global_step, round(float(metrics.get("eval_loss", float("nan"))), 5)))
    # Validation pairs: Chronos-2 validation takes the last prediction_length points of each series as target
    val_inputs = [__import__("numpy").concatenate([c, t]) for c, t in val]
    lr = 1e-5 if mode == "lora" else 1e-6
    ft = pipe.fit(inputs=train, prediction_length=P_TRAIN, validation_inputs=val_inputs, finetune_mode=mode,
                  learning_rate=lr, num_steps=CONFIG.get("pasos", 1000), batch_size=64, min_past=MIN_PAST, output_dir=f"/tmp/c2-{mode}",
                  callbacks=[EarlyStoppingCallback(early_stopping_patience=4), Curve()],
                  eval_steps=CONFIG.get("cada", 50), save_steps=CONFIG.get("cada", 50), logging_steps=CONFIG.get("cada", 50))
    return ft, {"lr": lr, "curva_val": curve}


def tfm_quantiles(mod, values, masks):
    """Differentiable copy of TimesFM 2.5 compiled decode (production flags, horizon <= 128):
    normalize_inputs, flip invariance, continuous quantile head. Returns (B, 128, 10) in the
    normalized space plus (mu, sigma) to undo it."""
    import torch
    from timesfm.torch import util
    revin = util.revin
    mu = torch.mean(values, dim=-1, keepdim=True)
    sigma = torch.std(values, dim=-1, keepdim=True)
    x = revin(values, mu, sigma, reverse=False)

    def prefill(inputs):
        B = inputs.shape[0]
        pi = inputs.reshape(B, -1, mod.p)
        pm = masks.reshape(B, -1, mod.p)
        n = torch.zeros(B, device=inputs.device)
        m = torch.zeros(B, device=inputs.device)
        sd = torch.zeros(B, device=inputs.device)
        pmu, psd = [], []
        for i in range(pi.shape[1]):
            (n, m, sd), _ = util.update_running_stats(n, m, sd, pi[:, i], pm[:, i])
            pmu.append(m)
            psd.append(sd)
        cmu, csd = torch.stack(pmu, dim=1), torch.stack(psd, dim=1)
        normed = torch.where(pm, 0.0, revin(pi, cmu, csd, reverse=False))
        (_, _, out, qs), _ = mod(normed, pm, None)
        pf = torch.reshape(revin(out, cmu, csd, reverse=True), (B, -1, mod.o, mod.q))[:, -1]
        qs = torch.reshape(revin(qs, cmu, csd, reverse=True), (B, -1, mod.os, mod.q))[:, -1]
        return pf, qs

    def flip(t):
        return torch.cat([t[..., :1], torch.flip(t[..., 1:], dims=(-1,))], dim=-1)
    pf, qs = prefill(x)
    fpf, fqs = prefill(-x)
    pf = (pf - flip(fpf)) / 2
    qs = (qs - flip(fqs)) / 2
    H = pf.shape[1]
    cols = [pf[..., 0]] + [qs[:, :H, i] - qs[:, :H, 5] + pf[..., 5] if i != 5 else pf[..., 5] for i in range(1, 10)]
    return torch.stack(cols, dim=-1), mu, sigma


def pad128(ctx):
    import numpy as np
    v, m = [], []
    for c in ctx:
        c = np.asarray(c[-128:], dtype=np.float32)
        v.append(np.pad(c, (128 - len(c), 0)))
        m.append(np.array([True] * (128 - len(c)) + [False] * len(c)))
    return np.stack(v), np.stack(m)


def tfm_loss(mod, ctx, targets):
    """Pinball loss of the deciles (normalized by each context's mean/std, as the model sees it)."""
    import numpy as np
    import torch
    dev = next(mod.parameters()).device
    v, m = pad128(ctx)
    H = max(len(t) for t in targets)
    y = np.full((len(targets), H), np.nan, dtype=np.float32)
    for i, t in enumerate(targets):
        y[i, :len(t)] = t
    v, m, y = (torch.tensor(a, device=dev) for a in (v, m, y))
    q, mu, sigma = tfm_quantiles(mod, v, m)
    yn = (y - mu) / torch.where(sigma < 1e-6, 1.0, sigma)
    levels = torch.tensor([0.1 * i for i in range(1, 10)], device=dev)
    pred = q[:, :H, 1:10]
    diff = yn[..., None] - pred
    loss = torch.maximum(levels * diff, (levels - 1) * diff)
    ok = ~torch.isnan(yn)[..., None].expand_as(loss)
    return loss[ok].mean()


def finetune_timesfm(train, val, patience=4, lr=1e-4, batch=64, seed=0):
    steps, every = CONFIG.get("pasos", 600), CONFIG.get("cada", 50)
    import numpy as np
    import torch
    from peft import LoraConfig, inject_adapter_in_model
    from timesfm import TimesFM_2p5_200M_torch
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    tfm = TimesFM_2p5_200M_torch.from_pretrained("google/timesfm-2.5-200m-pytorch", torch_compile=False)
    mod = tfm.model
    # check that the differentiable copy reproduces the production forecast before training
    run_timesfm_check(tfm, [c for c, _ in val[:16]])
    inject_adapter_in_model(LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05, target_modules=["qkv_proj", "attn.out"]), mod)
    for n, prm in mod.named_parameters():
        prm.requires_grad = "lora_" in n
    params = [prm for prm in mod.parameters() if prm.requires_grad]
    opt = torch.optim.AdamW(params, lr=lr, weight_decay=0.0)
    # (series, end of context): at least 24 months of context and 12 of target inside the training span
    windows = [(s, e) for s in train for e in range(MIN_PAST * 2, len(s) - MIN_PAST + 1)]

    def val_loss():
        mod.eval()
        with torch.no_grad():
            return float(np.mean([tfm_loss(mod, [c for c, _ in val[i:i + 64]], [t for _, t in val[i:i + 64]]).item()
                                  for i in range(0, len(val), 64)]))
    best = (val_loss(), 0, {n: p.detach().clone() for n, p in mod.named_parameters() if p.requires_grad})
    curve, bad = [(0, round(best[0], 5))], 0
    for step in range(1, steps + 1):
        mod.train()
        pick = rng.integers(0, len(windows), batch)
        ctx = [windows[i][0][:windows[i][1]] for i in pick]
        tgt = [windows[i][0][windows[i][1]:windows[i][1] + P_TRAIN] for i in pick]
        loss = tfm_loss(mod, ctx, tgt)
        opt.zero_grad()
        loss.backward()
        opt.step()
        if step % every == 0:
            vl = val_loss()
            curve.append((step, round(vl, 5)))
            if vl < best[0] - 1e-5:
                best, bad = (vl, step, {n: p.detach().clone() for n, p in mod.named_parameters() if p.requires_grad}), 0
            else:
                bad += 1
                if bad >= patience:
                    break
    with torch.no_grad():
        for n, p in mod.named_parameters():
            if n in best[2]:
                p.copy_(best[2][n])
    mod.eval()
    return tfm, {"lr": lr, "mejor_paso": best[1], "curva_val": curve, "ventanas": len(windows)}


def run_timesfm_check(tfm, ctx):
    import numpy as np
    import torch
    q_prod = run_timesfm(ctx, model=tfm)
    v, m = pad128(ctx)
    dev = next(tfm.model.parameters()).device
    with torch.no_grad():
        q, mu, sigma = tfm_quantiles(tfm.model, torch.tensor(v, device=dev), torch.tensor(m, device=dev))
        q = (q * sigma[..., None] + mu[..., None]).cpu().numpy()[:, :MAX_H, 1:10]
    scale = np.array([np.abs(c).mean() for c in ctx])[:, None, None]
    q = np.maximum(q, 0)  # production clamps to zero when the context is positive (all our series are)
    diff = np.max(np.abs(deciles_to_5(np.sort(q, axis=-1)) - q_prod) / scale)
    log(f"control TimesFM: diferencia máxima copia diferenciable vs producción = {diff:.2e} (en escala de la serie)")
    RESUMEN.setdefault("control_timesfm", []).append(float(diff))


def finetune(names):
    pip("chronos-forecasting>=2.3 peft timesfm==3.0.2")
    # Kaggle's image ships an old torchao that makes peft refuse to build LoRA layers
    sh(f"{sys.executable} -m pip uninstall -y -q torchao")
    import numpy as np
    history = load_history()
    items = origins(history)
    for name in names:
        t = time.time()
        allq, allitems, meta = [], [], []
        for k, cutoff in enumerate(FOLDS):
            train, val = fold_data(history, cutoff)
            test = fold_items(items, k)[:CONFIG.get("limite") or None]
            log(f"{name} pliegue {k}: corte {cutoff}, {len(train)} series de entrenamiento, {len(test)} cortes a pronosticar")
            if not test:
                continue
            ctx = [c for _, _, c, _ in test]
            if name.startswith("chronos2_ft_"):
                ft, info = finetune_chronos2(train, val, name.split("_")[-1])
                q = _chronos(ctx, None, pipe=ft)
            elif name == "timesfm_ft_lora":
                ft, info = finetune_timesfm(train, val)
                q = run_timesfm(ctx, model=ft)
            else:
                raise SystemExit(f"fine-tuning desconocido {name}")
            log(f"{name} pliegue {k}: {info}")
            meta.append({"corte": cutoff, "series": len(train), **info})
            allq.append(q)
            allitems += test
        secs = time.time() - t
        save(name, allitems, np.concatenate(allq), parcial=True, extra={"segundos": round(secs), "pliegues": meta, "gpu": gpu_info()})
        RESUMEN["corridas"].append({"modelo": name, "ok": True, "segundos": round(secs)})


# ---------------------------------------------------------------- main
def main():
    tarea = CONFIG.get("tarea", "sonda")
    log("tarea", tarea, "modelos", CONFIG.get("modelos"), "gpu:", gpu_info())
    RESUMEN["gpu"] = gpu_info()
    try:
        if tarea == "sonda":
            sonda()
        elif tarea == "zeroshot":
            zeroshot(CONFIG.get("modelos") or [])
        elif tarea == "finetune":
            finetune(CONFIG.get("modelos") or [])
        else:
            raise SystemExit(f"tarea desconocida {tarea}")
    finally:
        RESUMEN["segundos_total"] = round(time.time() - T0)
        with open(os.path.join(OUT, "resumen.json"), "w") as f:
            json.dump(RESUMEN, f, indent=1)
        log(f"DURACION_TOTAL {RESUMEN['segundos_total']} s")


if __name__ == "__main__":
    if os.environ.get("PERDATA_SOLO"):
        solo(os.environ["PERDATA_SOLO"])
    else:
        main()
