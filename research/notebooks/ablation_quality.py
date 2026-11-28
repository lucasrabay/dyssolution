"""ETDD70 ablation, step 3: what the pipeline did before any classifier.

Dependencies: Python 3.11+ and pandas, at the exact version in requirements.txt
beside this file (2.3.1).

    python research/notebooks/ablation_quality.py [research/sessions/etdd70/ablation/rows.csv]

Reads the per-child rows written by research/ablation/extract.ts and prints
aggregate tables only (Markdown): the share of readings measurable per
condition and group, the reasons, the line changes found, and the agreement of
our line assignment with the dataset's aoi_line. No per-child value is printed.
"""

from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd

ROWS = Path(sys.argv[1] if len(sys.argv) > 1 else "research/sessions/etdd70/ablation/rows.csv")
ORDER = ["clean250", "r30", "r30_n0.4", "r30_n2", "r30_n0.4_d2", "r30_n0.4_d4", "r30_n2_d2", "r30_n2_d4", "r15_n0.4"]
REASONS = ["check-failed", "low-sample-rate", "too-few-fixations", "line-count-mismatch"]
GROUP = {0: "non-dyslexic", 1: "dyslexic"}


def pct(x: float) -> str:
    return f"{100 * x:.0f}%"


def spread(per_seed: pd.Series) -> str:
    """Mean over seeds, with the range over seeds when it varies."""
    lo, hi, m = per_seed.min(), per_seed.max(), per_seed.mean()
    return pct(m) if lo == hi else f"{pct(m)} ({pct(lo)}–{pct(hi)})"


def measurable_table(df: pd.DataFrame) -> str:
    out = ["| Condition | Pipeline | Limits | Runs | Measurable, all | Non-dyslexic | Dyslexic | " + " | ".join(REASONS) + " |", "|" + "---|" * (7 + len(REASONS))]
    for cond in ORDER:
        for (pipe, lim), g in df[df.condition == cond].groupby(["pipeline", "limits"], sort=False):
            g = g.assign(seed=g.seed.fillna(0), ok=g.status == "measured")
            runs = g.seed.nunique()
            row = [cond, pipe, lim, str(runs), spread(g.groupby("seed").ok.mean())]
            for lab in (0, 1):
                row.append(spread(g[g.label == lab].groupby("seed").ok.mean()))
            for r in REASONS:
                has = g.reasons.fillna("").str.split("|").apply(lambda rs: r in rs)
                row.append(spread(has.groupby(g.seed).mean()))
            out.append("| " + " | ".join(row) + " |")
    return "\n".join(out)


def line_changes_table(df: pd.DataFrame) -> str:
    """Line changes the detector found (before and after setting the exit apart), for the deterministic conditions."""
    out = ["| Condition | Pipeline | Sweeps detected: 5 or fewer | 6 | 7 | 8 or more | Exit sweep set apart | Line changes kept = 6 |", "|---|---|---|---|---|---|---|---|"]
    for cond in ORDER:
        sub = df[(df.condition == cond) & (df.limits == "default")]
        for pipe, g in sub.groupby("pipeline", sort=False):
            g = g.assign(seed=g.seed.fillna(0))
            per = lambda mask: spread(mask.groupby(g.seed).mean())
            s = g.sweepsDetected
            out.append(
                f"| {cond} | {pipe} | {per(s <= 5)} | {per(s == 6)} | {per(s == 7)} | {per(s >= 8)} | {per(g.exitSweep == 1)} | {per(g.lineChangesDetected == 6)} |"
            )
    return "\n".join(out)


def by_group_line_changes(df: pd.DataFrame) -> str:
    out = ["| Condition | Group | Sweeps detected, median (IQR) | Line changes kept = 6 | Exit sweep set apart |", "|---|---|---|---|---|"]
    for cond in ["clean250", "r30", "r30_n0.4", "r30_n2"]:
        g0 = df[(df.condition == cond) & (df.pipeline == "default") & (df.limits == "default")]
        for lab in (0, 1):
            g = g0[g0.label == lab]
            q = g.sweepsDetected.quantile([0.25, 0.5, 0.75])
            out.append(f"| {cond} | {GROUP[lab]} | {q[0.5]:.0f} ({q[0.25]:.0f}–{q[0.75]:.0f}) | {pct((g.lineChangesDetected == 6).mean())} | {pct((g.exitSweep == 1).mean())} |")
    return "\n".join(out)


def agreement_table(df: pd.DataFrame) -> str:
    """Pooled over fixations, and the median over children, for each assignment."""
    out = ["| Condition | Readings | Assignment | Fixations matched to a shipped one with a line | Same line, pooled | Same line, median child (IQR) | Same line, readings whose line count matched |", "|---|---|---|---|---|---|---|"]
    for cond in ["clean250", "r30", "r30_n0.4", "r30_n2", "r30_n2_d4"]:
        g = df[(df.condition == cond) & (df.pipeline == "default") & (df.limits == "default")]
        for name, m, a in [("sweeps (shipped)", "aoiMatchedSweeps", "aoiAgreeSweeps"), ("height", "aoiMatchedHeight", "aoiAgreeHeight")]:
            per = (g[a] / g[m]).dropna()
            q = per.quantile([0.25, 0.5, 0.75])
            ok = g[g.lineChangesDetected == 6]
            out.append(
                f"| {cond} | {len(g)} | {name} | {int(g[m].sum())} | {pct(g[a].sum() / g[m].sum())} | {pct(q[0.5])} ({pct(q[0.25])}–{pct(q[0.75])}) | {pct(ok[a].sum() / ok[m].sum())} |"
            )
    return "\n".join(out)


MEASURES = ["fixationCount", "meanFixationMs", "meanLineStartFixationMs", "regressionCount"]


def measures_table(df: pd.DataFrame) -> str:
    """How the measures move with the degradation, pooled over both groups.

    Median over measured readings, and the Spearman correlation across children
    with the clean value (seeds averaged per child first), on children measured
    in both. Deliberately not split by group: separation is step 4's question.
    """
    base = df[(df.condition == "clean250") & (df.pipeline == "default") & (df.status == "measured")].set_index("subject")
    head = " | ".join(f"{m}: median, ρ with clean" for m in MEASURES)
    out = [f"| Condition | {head} |", "|---|" + "---|" * len(MEASURES)]
    for cond in ORDER:
        g = df[(df.condition == cond) & (df.pipeline == "default") & (df.limits == ("anyRate" if cond == "r15_n0.4" else "default")) & (df.status == "measured")]
        per_child = g.groupby("subject")[MEASURES].mean()
        both = per_child.join(base[MEASURES], rsuffix="_clean", how="inner")
        cells = []
        for m in MEASURES:
            rho = both[m].corr(both[f"{m}_clean"], method="spearman")
            cells.append(f"{g[m].median():.0f}, {rho:.2f}")
        out.append(f"| {cond} | " + " | ".join(cells) + " |")
    return "\n".join(out)


LINE_DWELL = [f"lineDwellMs_{i}" for i in range(1, 8)]


def line_dwell_table(df: pd.DataFrame) -> str:
    """Time on each of the 7 lines against its clean value, pooled over both groups.

    The Spearman correlation across children for each line, as in
    measures_table: seeds averaged per child first, and only children whose
    reading was measured in both conditions. The count of those children is
    shown, since the correlation says nothing about the readings refused.
    """
    base = df[(df.condition == "clean250") & (df.pipeline == "default") & (df.status == "measured")].set_index("subject")
    head = " | ".join(f"Line {i}" for i in range(1, 8))
    out = [f"| Condition | Children measured in both | {head} | Lowest ρ |", "|---|---|" + "---|" * 8]
    for cond in ORDER:
        g = df[(df.condition == cond) & (df.pipeline == "default") & (df.limits == ("anyRate" if cond == "r15_n0.4" else "default")) & (df.status == "measured")]
        per_child = g.groupby("subject")[LINE_DWELL].mean()
        both = per_child.join(base[LINE_DWELL], rsuffix="_clean", how="inner")
        rhos = [both[c].corr(both[f"{c}_clean"], method="spearman") for c in LINE_DWELL]
        cells = " | ".join(f"{r:.2f}" for r in rhos)
        out.append(f"| {cond} | {len(both)} | {cells} | {min(rhos):.2f} |")
    return "\n".join(out)


def selection_table(df: pd.DataFrame) -> str:
    """Does 'measurable' select on reading time? Pooled over groups."""
    out = ["| Condition | Measurable readings | Total reading time, measurable: median (IQR) | Not measurable: median (IQR) |", "|---|---|---|---|"]
    for cond in ["clean250", "r30"]:
        g = df[(df.condition == cond) & (df.pipeline == "default")]
        cells = []
        for ok in (True, False):
            s = g[(g.status == "measured") == ok].totalReadingMs / 1000
            q = s.quantile([0.25, 0.5, 0.75])
            cells.append(f"{q[0.5]:.0f} s ({q[0.25]:.0f}–{q[0.75]:.0f})")
        out.append(f"| {cond} | {(g.status == 'measured').sum()} of {len(g)} | " + " | ".join(cells) + " |")
    return "\n".join(out)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    df = pd.read_csv(ROWS)
    kids = df.drop_duplicates("subject")
    print(f"{kids.subject.nunique()} children ({(kids.label == 0).sum()} non-dyslexic, {(kids.label == 1).sum()} dyslexic), {len(df)} rows\n")
    print("## Share measurable, by condition and group (mean over seeds, range over seeds)\n")
    print(measurable_table(df), "\n")
    print("## Line changes found (7-line text, 6 expected)\n")
    print(line_changes_table(df), "\n")
    print("## Line changes by group\n")
    print(by_group_line_changes(df), "\n")
    print("## Agreement with the dataset's aoi_line (a reference, not ground truth)\n")
    print(agreement_table(df), "\n")
    print("## How the measures move (pooled over groups; r15 under the relaxed rate limit)\n")
    print(measures_table(df), "\n")
    print("## Time on each line: ρ with the clean value (pooled over groups; r15 under the relaxed rate limit)\n")
    print(line_dwell_table(df), "\n")
    print("## Does 'measurable' select on reading time? (pooled over groups)\n")
    print(selection_table(df))


if __name__ == "__main__":
    main()
