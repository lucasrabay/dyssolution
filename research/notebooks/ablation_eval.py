"""ETDD70 ablation, step 4: does the line-level gaze add to total reading time?

Dependencies: Python 3.11+ and the exact versions in requirements.txt beside
this file (numpy 2.3.1, pandas 2.3.1, scikit-learn 1.7.2).

    python research/notebooks/ablation_eval.py --check      # shuffled labels only (the default); about 35 min
    python research/notebooks/ablation_eval.py --check --shuffles 30 --perm-checks 0   # intervals only, about 5 min
    python research/notebooks/ablation_eval.py --real       # real labels

The real labels were first used on 2026-11-28, on this analysis as committed in
ab27231. From then on the analysis is frozen: a change to it would be made
knowing the results. A new question goes in a separate script, labelled
exploratory.

Reads research/sessions/etdd70/ablation/rows.csv (research/ablation/extract.ts)
and prints aggregate tables only.

Fixed before any real-label run:

  * One row per child per (condition, seed). A model sees one condition only.
  * Models: A = total reading time; B = the gaze measures of the reading as
    gazeResult gives them (fixation count, mean fixation duration, mean first
    fixation of a line, regressions within a line, time on each of the 7
    lines); C = A + B. B on clean250 is the ceiling.
  * Times and counts are log-transformed (log1p for the regression count, which
    can be 0). L2 logistic regression, C = 1, not tuned, so there is nothing
    to tune inside the folds; StandardScaler fitted on each training fold only
    (a Pipeline).
  * RepeatedStratifiedKFold by child: 5 folds x 10 repeats. AUC is the mean
    over repeats; each child's out-of-fold probability is averaged over the
    repeats, and accuracy is at 0.5 on that average.
  * 95% interval: bootstrap over children (1,000 resamples), percentile. Each
    resample is cross-validated again from scratch (5 folds x 2 repeats), with
    every copy of a child kept on one side of each split, so a child is never
    both trained and tested on. The first version resampled the out-of-fold
    predictions without refitting and was too narrow: on shuffled labels it
    contained 0.5 in only 65-87% of runs. --check reports the coverage of this one.
  * Permutation test: labels shuffled across children and the whole
    cross-validation repeated (200 shuffles, 5 x 5 folds); p = (1 + #null >=
    observed) / (1 + 200).
  * Readings that were not measurable have no gaze measures and are not filled
    in. B and C run on the measurable children, and A is run both on all 70
    and on exactly those children ("A, same children"), so A and C are
    compared on the same set. The C - A difference gets a paired bootstrap
    interval over those children: A, B and C share each resample and its splits.
  * Noisy conditions: every seed is evaluated; the table gives the median over
    seeds and the range. The permutation test and bootstrap run on seed 0.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import RepeatedStratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ROWS = Path("research/sessions/etdd70/ablation/rows.csv")
ORDER = ["clean250", "r30", "r30_n0.4", "r30_n2", "r30_n0.4_d2", "r30_n0.4_d4", "r30_n2_d2", "r30_n2_d4", "r15_n0.4"]
A_FEATURES = ["log_totalReadingMs"]
B_FEATURES = [
    "log_fixationCount",
    "log_meanFixationMs",
    "log_meanLineStartFixationMs",
    "log1p_regressionCount",
    *[f"log_lineDwellMs_{i}" for i in range(1, 8)],
]
FOLDS, REPEATS = 5, 10
PERM_FOLDS, PERM_REPEATS, PERMS = 5, 5, 200
BOOT = 1000  # bootstrap resamples, each with the whole cross-validation refitted
BOOT_FOLDS, BOOT_REPEATS = 5, 2  # the cross-validation inside each resample
BOOT_CHECK = 200  # resamples per run in --check: enough to estimate coverage over 100 runs
PERM_CHECKS = 20  # shuffles that also get the permutation test, in --check


# ---------------------------------------------------------------- data


def load(rows: Path) -> pd.DataFrame:
    df = pd.read_csv(rows)
    df["seed"] = df["seed"].fillna(0).astype(int)
    df["log_totalReadingMs"] = np.log(df.totalReadingMs)
    for c in ["fixationCount", "meanFixationMs", "meanLineStartFixationMs", *[f"lineDwellMs_{i}" for i in range(1, 8)]]:
        df[f"log_{c}"] = np.log(df[c].where(df[c] > 0))
    df["log1p_regressionCount"] = np.log1p(df.regressionCount)
    return df


def condition_rows(df: pd.DataFrame, cond: str) -> pd.DataFrame:
    """The rows of one condition, under the limits that decide it in the product (and the relaxed rate for r15)."""
    limits = "anyRate" if cond == "r15_n0.4" else "default"
    g = df[(df.condition == cond) & (df.pipeline == "default") & (df.limits == limits)]
    # The rule that matters for leakage: one row per child per seed.
    assert not g.duplicated(["subject", "seed"]).any(), f"{cond}: a child appears twice in one seed"
    return g


# ---------------------------------------------------------------- evaluation


C_REG = 1.0


def sklearn_model():
    """The reference model. Too slow for 200 permutations x 25 fits x every condition, so fit_predict below does the same fit."""
    return make_pipeline(StandardScaler(), LogisticRegression(C=C_REG, max_iter=1000))


def fit_predict(X_train: np.ndarray, y_train: np.ndarray, X_test: np.ndarray) -> np.ndarray:
    """StandardScaler fitted on the training fold, then L2 logistic regression with
    sklearn's objective (C * log-loss + ||w||^2 / 2, intercept not penalised), by Newton's method.
    check_against_sklearn() confirms it gives the same probabilities."""
    mu = X_train.mean(axis=0)
    sd = X_train.std(axis=0)
    sd[sd == 0] = 1.0
    Z = np.column_stack([np.ones(len(X_train)), (X_train - mu) / sd])
    Zt = np.column_stack([np.ones(len(X_test)), (X_test - mu) / sd])
    reg = np.eye(Z.shape[1]) / C_REG
    reg[0, 0] = 0.0
    w = np.zeros(Z.shape[1])
    for _ in range(50):
        p = 1 / (1 + np.exp(-Z @ w))
        grad = Z.T @ (p - y_train) + reg @ w
        hess = (Z * (p * (1 - p))[:, None]).T @ Z + reg
        step = np.linalg.solve(hess, grad)
        w -= step
        if np.max(np.abs(step)) < 1e-10:
            break
    return 1 / (1 + np.exp(-Zt @ w))


def check_against_sklearn(rng: np.random.Generator) -> float:
    """Largest difference in predicted probability from sklearn's pipeline, on random data shaped like ours."""
    worst = 0.0
    for _ in range(20):
        X = rng.normal(size=(56, 12)) * rng.uniform(0.1, 10, 12) + rng.normal(size=12)
        y = (X[:, 0] + rng.normal(size=56) > 0).astype(int)
        Xt = rng.normal(size=(14, 12))
        ref = sklearn_model().set_params(logisticregression__tol=1e-10).fit(X, y).predict_proba(Xt)[:, 1]
        worst = max(worst, float(np.max(np.abs(ref - fit_predict(X, y, Xt)))))
    return worst


def auc_of(y: np.ndarray, p: np.ndarray) -> float:
    """ROC AUC as the Mann-Whitney statistic, ties counted half (same as roc_auc_score)."""
    pos, neg = p[y == 1], p[y == 0]
    return float(((pos[:, None] > neg[None, :]).sum() + 0.5 * (pos[:, None] == neg[None, :]).sum()) / (len(pos) * len(neg)))


def cross_validated(X: np.ndarray, y: np.ndarray, folds: int, repeats: int, seed: int = 0) -> tuple[float, np.ndarray]:
    """Mean AUC over repeats, and each child's out-of-fold probability averaged over repeats."""
    cv = RepeatedStratifiedKFold(n_splits=folds, n_repeats=repeats, random_state=seed)
    probs = np.zeros((repeats, len(y)))
    for k, (train, test) in enumerate(cv.split(X, y)):
        probs[k // folds, test] = fit_predict(X[train], y[train], X[test])
    aucs = [auc_of(y, p) for p in probs]
    return float(np.mean(aucs)), probs.mean(axis=0)


def grouped_stratified_folds(y: np.ndarray, groups: np.ndarray, folds: int, rng: np.random.Generator) -> list[np.ndarray]:
    """Test masks of a stratified k-fold over groups: every copy of a child falls in the same fold.

    Each child has one label, so stratifying by group is dealing each class's
    distinct children, in random order, round-robin into the folds (from a
    random starting fold, so the folds stay balanced in size). Same guarantee as
    sklearn's StratifiedGroupKFold for this case, at a fraction of its cost.
    """
    fold_of: dict[int, int] = {}
    for label in (0, 1):
        children = rng.permutation(np.unique(groups[y == label]))
        start = int(rng.integers(folds))
        for k, child in enumerate(children):
            fold_of[int(child)] = (start + k) % folds
    assignment = np.array([fold_of[int(g)] for g in groups])
    return [assignment == f for f in range(folds)]


def bootstrap_refit(Xs: dict[str, np.ndarray], y: np.ndarray, rng: np.random.Generator, n_boot: int, diff: tuple[str, str] | None = None):
    """95% bootstrap intervals over children, refitting the whole cross-validation in every resample.

    Children are drawn with replacement; the resample is then cross-validated
    (BOOT_FOLDS folds x BOOT_REPEATS repeats) with every copy of a child kept on
    one side of each split, so a child is never both trained and tested on. All
    models in `Xs` share each resample and its splits, so `diff` = (model,
    reference) gives a paired interval for the difference in AUC.

    Returns {model: (auc_ci, acc_ci)} and the diff interval (or None).
    """
    n = len(y)
    aucs: dict[str, list[float]] = {m: [] for m in Xs}
    accs: dict[str, list[float]] = {m: [] for m in Xs}
    diffs: list[float] = []
    for _ in range(n_boot):
        idx = rng.integers(0, n, n)
        yb = y[idx]
        if min(len(np.unique(idx[yb == c])) for c in (0, 1)) < BOOT_FOLDS:
            continue  # too few distinct children of one group to split
        probs = {m: np.zeros((BOOT_REPEATS, n)) for m in Xs}
        for r in range(BOOT_REPEATS):
            for test in grouped_stratified_folds(yb, idx, BOOT_FOLDS, rng):
                train = ~test
                for m, X in Xs.items():
                    probs[m][r, test] = fit_predict(X[idx][train], yb[train], X[idx][test])
        auc_b = {}
        for m in Xs:
            auc_b[m] = float(np.mean([auc_of(yb, p) for p in probs[m]]))
            aucs[m].append(auc_b[m])
            accs[m].append(float(np.mean((probs[m].mean(axis=0) >= 0.5) == yb)))
        if diff is not None:
            diffs.append(auc_b[diff[0]] - auc_b[diff[1]])
    q = lambda v: tuple(np.percentile(v, [2.5, 97.5])) if v else (np.nan, np.nan)
    return {m: (q(aucs[m]), q(accs[m])) for m in Xs}, (q(diffs) if diff is not None else None)


def permutation_p(X: np.ndarray, y: np.ndarray, observed: float, rng: np.random.Generator) -> float:
    null = []
    for _ in range(PERMS):
        auc, _ = cross_validated(X, rng.permutation(y), PERM_FOLDS, PERM_REPEATS, seed=int(rng.integers(1 << 31)))
        null.append(auc)
    return (1 + sum(a >= observed for a in null)) / (1 + PERMS)


@dataclass
class Result:
    cond: str
    model: str
    n: int
    auc_seeds: list[float]
    auc_ci: tuple[float, float]
    acc: float
    acc_ci: tuple[float, float]
    p: float | None
    diff_ci: tuple[float, float] | None = None
    #: Share of the larger group among these children: what accuracy is to be read against.
    majority: float = np.nan


def enough(y: np.ndarray) -> bool:
    return len(y) >= 2 * FOLDS and min(np.bincount(y, minlength=2)) >= FOLDS


def evaluate_condition(g: pd.DataFrame, labels: pd.Series, rng: np.random.Generator, with_perm: bool, n_boot: int = BOOT) -> list[Result]:
    """A (all), A (same children), B, C for one condition. `labels` is indexed by subject."""
    out: dict[str, Result] = {}
    for seed, s in sorted(g.groupby("seed"), key=lambda kv: kv[0]):
        s = s.set_index("subject").sort_index()
        y_all = labels.loc[s.index].to_numpy()
        measurable = (s.status == "measured") & s[B_FEATURES].notna().all(axis=1)
        sm = s[measurable]
        y_m = labels.loc[sm.index].to_numpy()
        sets = {
            "A, all children": (s[A_FEATURES].to_numpy(), y_all),
            "A, same children": (sm[A_FEATURES].to_numpy(), y_m),
            "B": (sm[B_FEATURES].to_numpy(), y_m),
            "C": (sm[A_FEATURES + B_FEATURES].to_numpy(), y_m),
        }
        first = seed == min(g.seed)
        for name, (X, y) in sets.items():
            if not enough(y):
                continue
            auc, p = cross_validated(X, y, FOLDS, REPEATS)
            if name not in out:
                out[name] = Result(g.condition.iloc[0], name, len(y), [], (np.nan, np.nan), np.nan, (np.nan, np.nan), None)
            out[name].auc_seeds.append(auc)
            if first:
                r = out[name]
                r.n, r.acc = len(y), float(np.mean((p >= 0.5) == y))
                r.majority = float(max(y.mean(), 1 - y.mean()))
                r.p = permutation_p(X, y, auc, rng) if with_perm else None
        if first:
            # Intervals with refitting: A on all children alone; A, B and C on the
            # measurable children together, so C - A is paired.
            if "A, all children" in out:
                cis, _ = bootstrap_refit({"A, all children": sets["A, all children"][0]}, y_all, rng, n_boot)
                out["A, all children"].auc_ci, out["A, all children"].acc_ci = cis["A, all children"]
            same = [m for m in ("A, same children", "B", "C") if m in out]
            if same:
                cis, diff_ci = bootstrap_refit({m: sets[m][0] for m in same}, y_m, rng, n_boot, diff=("C", "A, same children") if "C" in out else None)
                for m in same:
                    out[m].auc_ci, out[m].acc_ci = cis[m]
                if "C" in out:
                    out["C"].diff_ci = diff_ci
    return list(out.values())


def fmt(results: list[Result]) -> str:
    lines = [
        "| Condition | Model | Children | AUC (median over seeds; range) | AUC 95% CI | Accuracy (95% CI) | Larger group | Permutation p | C − A, same children: 95% CI |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for r in results:
        a = np.array(r.auc_seeds)
        auc = f"{np.median(a):.2f}" + (f" ({a.min():.2f}–{a.max():.2f})" if len(a) > 1 else "")
        p = "" if r.p is None else f"{r.p:.3f}"
        d = "" if r.diff_ci is None else f"{r.diff_ci[0]:+.2f} to {r.diff_ci[1]:+.2f}"
        lines.append(
            f"| {r.cond} | {r.model} | {r.n} | {auc} | {r.auc_ci[0]:.2f}–{r.auc_ci[1]:.2f} | {r.acc:.2f} ({r.acc_ci[0]:.2f}–{r.acc_ci[1]:.2f}) | {r.majority:.2f} | {p} | {d} |"
        )
    return "\n".join(lines)


# ---------------------------------------------------------------- modes


def true_labels(df: pd.DataFrame) -> pd.Series:
    return df.drop_duplicates("subject").set_index("subject").label.sort_index()


def shuffled_labels(df: pd.DataFrame, rng: np.random.Generator) -> pd.Series:
    """The real labels permuted across children: same 35/35 split, no link to the data."""
    real = true_labels(df)
    return pd.Series(rng.permutation(real.to_numpy()), index=real.index)


def check(df: pd.DataFrame, shuffles: int, perm_checks: int = PERM_CHECKS, n_boot: int = BOOT_CHECK) -> None:
    """The evaluation on shuffled labels only. It must give chance: AUC near 0.5 and p roughly uniform."""
    rng = np.random.default_rng(20261128)
    print(f"Largest difference in predicted probability from sklearn's StandardScaler + LogisticRegression(C=1): {check_against_sklearn(rng):.1e}\n")
    print(f"## Check on shuffled labels ({shuffles} shuffles; the labels are permuted across children before anything is fitted)\n")
    rows = []
    for k in range(shuffles):
        labels = shuffled_labels(df, rng)
        for cond in ["clean250", "r30_n2"]:
            g = condition_rows(df, cond)
            g = g[g.seed < 1]  # one seed: the check is about the evaluation, not the noise
            for r in evaluate_condition(g, labels, rng, with_perm=(k < perm_checks), n_boot=n_boot):
                inside = r.auc_ci[0] <= 0.5 <= r.auc_ci[1]
                rows.append({"cond": cond, "model": r.model, "auc": r.auc_seeds[0], "acc": r.acc, "majority": r.majority, "p": r.p, "ci_has_half": inside})
        print(f"\rshuffle {k + 1}/{shuffles}", end="", file=sys.stderr)
    print(file=sys.stderr)
    res = pd.DataFrame(rows)
    out = ["| Condition | Model | Mean AUC (SD) | Mean accuracy | Mean larger-group share | 95% CI contains 0.5 | Permutation p < 0.05 | Median p |", "|---|---|---|---|---|---|---|---|"]
    for (cond, m), g in res.groupby(["cond", "model"], sort=False):
        ps = g.p.dropna()
        out.append(
            f"| {cond} | {m} | {g.auc.mean():.3f} ({g.auc.std():.3f}) | {g.acc.mean():.3f} | {g.majority.mean():.3f} | {100 * g.ci_has_half.mean():.0f}% | {(ps < 0.05).sum()} of {len(ps)} | {ps.median():.2f} |"
        )
    print("\n".join(out))

    # Positive control: a planted feature that carries the (shuffled) label must be found.
    print("\n## Positive control: a planted feature built from a shuffled label\n")
    labels = shuffled_labels(df, rng)
    g = condition_rows(df, "clean250").copy()
    g["log_totalReadingMs"] = labels.loc[g.subject].to_numpy() * 1.0 + rng.normal(0, 1.0, len(g))
    r = next(r for r in evaluate_condition(g, labels, rng, with_perm=True, n_boot=n_boot) if r.model == "A, all children")
    print(f"planted d' = 1: AUC {r.auc_seeds[0]:.2f} (95% CI {r.auc_ci[0]:.2f}–{r.auc_ci[1]:.2f}), permutation p {r.p:.3f}; expected AUC about 0.76")


def real(df: pd.DataFrame) -> None:
    rng = np.random.default_rng(20261128)
    labels = true_labels(df)
    results = []
    for cond in ORDER:
        results += evaluate_condition(condition_rows(df, cond), labels, rng, with_perm=True)
        print(f"\r{cond} done", end="", file=sys.stderr)
    print(file=sys.stderr)
    print(fmt(results))


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--rows", type=Path, default=ROWS)
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="shuffled labels only (default)")
    mode.add_argument("--real", action="store_true", help="real labels; run only after the split has been reviewed")
    ap.add_argument("--shuffles", type=int, default=100)
    ap.add_argument("--perm-checks", type=int, default=PERM_CHECKS, help="shuffles that also get the permutation test (0 to check only the intervals)")
    a = ap.parse_args()
    df = load(a.rows)
    if a.real:
        real(df)
    else:
        check(df, a.shuffles, a.perm_checks)


if __name__ == "__main__":
    main()
