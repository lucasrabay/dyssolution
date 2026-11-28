# 0008. Save each session's data to a file on the computer, while developing

Date: 2026-11-28 · Status: proposed; accepted when one person from each pair has approved the pull request

## Context

Nothing a session measured was kept anywhere. The result lived in the tab's memory and was gone on reload; the only thing that survived was the PDF report, if the operator clicked download. During the hackathon several people ran many sessions on their own computers and none of it could be looked at afterwards: no way to see how often gaze was measurable, on which computers, or why not. The limits in `packages/gaze/src/config.ts` rest on three prototype sessions for that reason.

## Decision

When the result screen appears, the browser saves one JSON file with the session's data to the computer's downloads folder, by itself.

- **When.** Only while developing (`npm run dev`), which is how the team runs sessions now, and never for a simulated record (the demo, `?sim=1`). `?save=1` saves in any build and `?save=0` never does. A deployed build does not save, and does not show the option, unless asked.
- **What.** The assessment record the result screen is built from (the setup and each step's result), the session contract's record (the dot check, the screen, every reading with its measures or its reasons), and what the browser says about the computer: screen and window size, pixel ratio, graphics hardware, processor threads. Also the commit the app was built from.
- **What not.** No video, no audio, no raw gaze samples, no name. The file holds what a `SessionRecord` may hold and nothing more (`docs/privacy.md`, rule 3).
- **Where it goes.** Nowhere by itself. Nothing is sent. The file is on the computer of whoever ran the session; they share it with the team outside git, and it is kept in `research/sessions/`, which git ignores (`docs/privacy.md`, rule 5).

The result screen says the file was saved and under what name, and has a button to save it again.

## Why

- **A file, not the server.** `docs/privacy.md` says records are not sent to the server until the data-protection question is answered and a decision is made. A file the operator holds needs no server and no account, and the person who ran the session can see exactly what it contains.
- **By itself, not a button.** The PDF had a button and nobody pressed it. The point is not to lose sessions.
- **Not in the browser's storage.** Keeping records in `localStorage` would leave readers' measures on shared computers with no one aware of it. A file in the downloads folder is visible and is deleted like any other.
- **Development only by default.** This is a research aid for the team's own sessions. A product that writes a file about a reader to a school's computer without being asked is a different decision, and needs the consent wording of research finding H1 first.

## Consequences

- **The team can look at its own sessions:** how often gaze and voice were measurable, on which hardware, with which reasons.
- **The file can hold a reader's age and school year** (they are part of the setup) with the date and time. For adults on the team who agree, that is fine. **Before any session with a child, this needs the consent step H1 describes**, and the files must be handled as data about a child.
- **A second session in the same tab may make the browser ask** whether the page may download several files. Allow it once.
- **Nothing measures the screen yet,** so the file records the assumption (30 cm wide) beside the pixel sizes. On an external monitor the figures in degrees are wrong by the ratio of the real width to 30 cm; the `note` field is there to write the monitor's size in by hand.
- **Revisit before anything is deployed:** whether the option should exist at all outside development, and whether the operator should be asked each time.
