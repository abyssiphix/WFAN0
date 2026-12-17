"""Export only aggregate statistics from the matched SO-101 goal-time probe.

Run offline with NumPy. The input directory holds results.tar and
results/summary.json from the frozen 12,200-step trace. The second argument
is a JSON array of the checkpoint's 18 action_head.goal_gates scalars.
No images, window identifiers, trajectories, seeds or model tensors are exported.
"""
from pathlib import Path
import argparse
import hashlib
import io
import json
import tarfile

import numpy as np


def aggregate(folder, gates):
    summary = json.loads((folder / "results/summary.json").read_text(encoding="utf8"))
    checkpoint = "716f4ffe71da8d41980f261c2f83caaa3496661efe86e9d23515005f44b1a349"
    assert summary["checks"]["weight"] == checkpoint
    assert len(gates) == 18 and np.isfinite(gates).all()
    with tarfile.open(folder / "results.tar", "r") as archive:
        def read(name):
            return archive.extractfile("run/" + name).read()

        meta = json.loads(read("manifest.json"))
        assert meta["sha256"] == checkpoint and meta["step"] == 12200
        ids = np.array([r["episode_id"] for r in meta["samples"]])
        groups = [ids == demo for demo in sorted(set(ids))]
        assert sorted(int(mask.sum()) for mask in groups) == [14]*4 + [15]*4
        tensors = []
        for i in range(len(ids)):
            with np.load(io.BytesIO(read(f"raw/pool_{i:03}.npz")), allow_pickle=False) as z:
                tensors.append([z[k] for k in ("goals", "actions", "target", "seeds")])
    goals, actions, targets, seeds = [np.stack(values) for values in zip(*tensors)]
    goals = goals.astype(np.float64)
    actions = actions.astype(np.float64)
    assert goals.shape == (116, 32, 1024) and actions.shape == (116, 6, 8, 32, 12)
    assert len(set(seeds.flat)) == 928 and targets.shape == (116, 32, 12)

    def avg(x):
        return np.mean([x[mask].mean(0) for mask in groups], axis=0)

    norms = np.linalg.norm(goals, axis=-1)
    unit = goals / norms[..., None]
    cos = avg(unit @ unit.swapaxes(1, 2))
    assert np.allclose(cos.diagonal(), 1) and np.allclose(cos, cos.T)
    l2 = np.linalg.norm(goals[:, -1] - goals[:, 0], axis=-1)
    first_last = float(avg(l2))
    mean_norm = float(avg(norms.mean(-1)))
    g = summary["goals"]
    assert abs(cos[0, -1] - g["first_last_cos"]["mean"]) < 1.e-10
    assert abs(100 * avg(l2 / norms[:, 0]) - g["first_last_rel_pct"]["mean"]) < 1.e-8
    assert abs(mean_norm - g["mean_g_norm"]) < 1.e-8

    # h'_l,i = h + tanh(gate_l) * goal_i, before the downstream transformation.
    # Compute in float64 from the saved outputs, without the BF16 addition rounding.
    detail = [[round(float(gate), 7), round(float(abs(gate) * mean_norm), 6),
               round(float(abs(gate) * first_last), 7)] for gate in np.tanh(gates)]
    delta = np.abs(actions - actions[:, :1]).mean(axis=(2, 3, 4))
    err = np.abs(actions - targets[:, None, None]).mean(axis=(2, 3, 4))
    assert meta["groups"] == ["native", "constant_080", "constant_005",
                              "constant_160", "reverse", "no_pool"]
    rows = {}
    for i, key in enumerate(meta["groups"]):
        ref = summary["ablation"][key]
        shift, mae = float(avg(delta[:, i])), float(avg(err[:, i]))
        assert abs(shift - ref["action_shift"]["mean"]) < 1.e-10
        assert abs(mae - ref["mae"]["mean"]) < 1.e-10
        rows[key] = dict(shift=round(shift, 10), mae=round(mae, 10),
                         deltaMAE=round(mae-float(avg(err[:, 0])), 10),
                         demoBootstrap95=[round(n, 10) for n in ref["delta_mae"]["ci95"]])

    digest = hashlib.sha256((folder / "results.tar").read_bytes()).hexdigest()
    return dict(step=12200, demos=8, windows=116, drawsPerWindow=8, dimensions=12,
                checkpointSHA256=checkpoint, archiveSHA256=digest,
                aggregation="Compute within window, average within demo, give each demo equal weight.",
                nearMassPct=round(summary["spatial"]["mass"][0], 8),
                nearTVPct=round(summary["spatial"]["first_last_tv"]["mean"], 8),
                meanNorm=round(mean_norm, 7), firstLastL2=round(first_last, 8),
                relativeL2Pct=round(g["first_last_rel_pct"]["mean"], 8),
                betweenWindowL2Pct=round(g["other_window_same_demo_rel_pct"], 8),
                betweenWindowCosine=round(g["other_window_same_demo_cos"], 10),
                noiseShift=round(summary["noise_reference"]["mean"], 10),
                gateColumns=["tanh(gate)", "mean added L2", "position 1 vs 32 added L2"],
                gates=detail, variants=rows, cosine=cos.round(11).tolist())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run_dir", type=Path)
    parser.add_argument("gate_json", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    result = aggregate(args.run_dir, json.loads(args.gate_json.read_text(encoding="utf8")))
    args.output.write_text(json.dumps(result, allow_nan=False, indent=2) + "\n", encoding="utf8")
