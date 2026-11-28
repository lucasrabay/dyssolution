# Research

Owned by the core pair.

| Folder | What goes in it |
|---|---|
| `findings/` | One file per answered research question, named after its ID: `A1-signal-at-webcam-quality.md`. Copy `TEMPLATE.md`. |
| `test-runs/` | The test log: every run of the app (automated, simulated readers, people trying it), what came out and what to fix. `README.md` is the log. |
| `answers-2026-11-28.md` | The team's literature answers to A1–G5, in Portuguese. Source for the files in `findings/`; not a finding itself. |
| `sources/` | Seven literature dossiers (279 cited sources, each opened and tagged). Start with `sources/README.md`: the key studies, what they change, and corrections to `evidence.md`. |
| `notebooks/` | Python analysis of exported sessions. |
| `sessions/` | Data of real people's sessions. **Ignored by git**: share them outside the repository. While developing, the app saves a `dyssolution-sessao-….json` file to the downloads folder at the end of each session (decision 0008); collect those here. Write the monitor's size and anything unusual in the file's `note` field. |

The questions and their IDs (A1 to H3) are in the team's research questions doc: https://claude.ai/artifact/VdMMi4osXfs4ZpJf4v7rTn. Seven of them decide whether the product works as conceived and come first: A1, A2, B1, C1, E1, G1 and G2.

A finding is finished when it says what changes in the product. If the answer changes what the product may claim, update `docs/claims.md` in the same pull request.
