"""Load a DysDetect export into pymovements.

Copied from the dysdetect prototype. It has never been run: treat it as a
starting point, not as working code.

Usage:
    pip install "pymovements==0.28.0"
    python research/notebooks/load_session.py path/to/dysdetect-YYYY-MM-DD-HH-MM-SS.zip mediapipe

The export stores gaze in CSS pixels of the browser viewport. pymovements
converts pixels to degrees of visual angle from the *screen* geometry, so the
samples are first shifted by the viewport's position on the screen (zero when
the session was recorded in fullscreen).

Webcam samples are not evenly spaced (about 30 Hz with jitter) and invalid
samples (blink, no face) are null. Resample before using pymovements methods
that assume a constant sampling rate.
"""

from __future__ import annotations

import json
import sys
import tempfile
import zipfile
from pathlib import Path

import polars as pl
import pymovements as pm


def open_export(path: Path) -> Path:
    """Return a folder with the export files, unzipping if needed."""
    if path.is_dir():
        return path
    folder = Path(tempfile.mkdtemp(prefix='dysdetect-'))
    with zipfile.ZipFile(path) as archive:
        archive.extractall(folder)
    return folder


def load_session(path: str | Path, provider: str) -> tuple[pm.Gaze, pl.DataFrame, pl.DataFrame, dict]:
    """Load one provider's samples as a pymovements Gaze, plus fixations, AOIs and metadata."""
    folder = open_export(Path(path))
    session = json.loads((folder / 'session.json').read_text(encoding='utf-8'))
    screen = session['screen']

    # Achieved sampling rate of this provider (median over the recordings).
    rates = [
        recording['providers'][provider]['sampling']['hz']
        for recording in session['recordings']
        if recording['providers'].get(provider, {}).get('sampling', {}).get('hz')
    ]
    sampling_rate = sorted(rates)[len(rates) // 2] if rates else None

    experiment = pm.Experiment(
        screen_width_px=screen['width_px'],
        screen_height_px=screen['height_px'],
        screen_width_cm=screen['width_cm'],
        screen_height_cm=screen['height_cm'],
        distance_cm=screen['distance_cm'],
        origin='upper left',
        sampling_rate=sampling_rate,
    )

    # Viewport pixels -> screen pixels, per recording.
    origins = pl.DataFrame(
        [
            {
                'task': recording['task'],
                'passage': recording['passage'],
                'origin_x': float(recording['viewport_origin_on_screen_px']['x']),
                'origin_y': float(recording['viewport_origin_on_screen_px']['y']),
            }
            for recording in session['recordings']
        ],
        schema={'task': pl.Utf8, 'passage': pl.Utf8, 'origin_x': pl.Float64, 'origin_y': pl.Float64},
    )
    schema = {
        'x_px': pl.Float64,
        'y_px': pl.Float64,
        'x_smooth_px': pl.Float64,
        'y_smooth_px': pl.Float64,
        'task': pl.Utf8,
        'passage': pl.Utf8,
    }
    samples = (
        pl.read_csv(folder / f'samples_{provider}.csv', schema_overrides=schema)
        .join(origins, on=['task', 'passage'], how='left', nulls_equal=True)
        .with_columns(
            (pl.col('x_px') + pl.col('origin_x')).alias('x_px'),
            (pl.col('y_px') + pl.col('origin_y')).alias('y_px'),
        )
        .drop('origin_x', 'origin_y')
    )

    gaze = pm.Gaze(
        samples=samples,
        experiment=experiment,
        trial_columns=['task', 'passage'],
        time_column='time_ms',
        time_unit='ms',
        pixel_columns=['x_px', 'y_px'],
    )
    gaze.pix2deg()  # adds a 'position' column in degrees of visual angle

    # Fixations detected in the browser (I-DT) and the word / line boxes, both
    # still in viewport pixels like the raw export. `line_index` is the line
    # under the assignment the session used (session['parameters']['pipeline']
    # ['lineAssignment']); the two columns after it give the line by counting
    # return sweeps and by gaze height (schema 2 and later).
    events_path = folder / f'events_{provider}.csv'
    header = events_path.read_text(encoding='utf-8').split('\n', 1)[0].split(',')
    line_columns = [c for c in ('line_index', 'line_index_sweeps', 'line_index_height') if c in header]
    fixations = pl.read_csv(
        events_path,
        schema_overrides={'passage': pl.Utf8, **{column: pl.Int64 for column in line_columns}},
    )
    aois = pl.read_csv(folder / 'aois.csv', schema_overrides={'passage': pl.Utf8})
    return gaze, fixations, aois, session


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    gaze, fixations, aois, session = load_session(sys.argv[1], sys.argv[2])

    print(f"Screen: {session['screen']['width_px']} x {session['screen']['height_px']} px, "
          f"{session['screen']['width_cm']} cm wide, viewed from {session['screen']['distance_cm']} cm")
    print(f"Line spacing: {session['text']['line_spacing_deg']:.2f} deg")
    print(gaze.samples.head())

    reading = fixations.filter(pl.col('task') == 'reading')
    if reading.height:
        print(f"Reading fixations: {reading.height}, mean duration {reading['duration_ms'].mean():.0f} ms")
        print(reading.group_by('line_index').agg(pl.col('duration_ms').sum().alias('dwell_ms')).sort('line_index'))
    print(f"AOIs: {aois.filter(pl.col('kind') == 'word').height} word boxes, "
          f"{aois.filter(pl.col('kind') == 'line').height} line boxes")


if __name__ == '__main__':
    main()
