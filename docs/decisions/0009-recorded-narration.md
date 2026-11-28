# 0009. The spoken instructions are recorded by a team member

Date: 2026-11-28 · Status: proposed, needs one reviewer from each pair

## Context

The app speaks three instructions during the readings. Until now it used an on-device synthetic voice. Testers found it creepy, and even the best local voice (Luciana on macOS) still sounds synthetic. A soft human voice suits children better.

The repository rule says no recording of a real person goes into git (CONTRIBUTING rule 7, `.gitignore`). That rule protects participants. It did not consider narration recorded on purpose for the product.

## Decision

1. **Narration may be committed** under `apps/web/public/audio/<lang>/<cue-id>.mp3` when all of these hold:
   - it is an adult team member reading the product's own instructions;
   - that person agreed in writing (a comment on the pull request is enough) and can withdraw: then the files are deleted and the synthetic voice comes back;
   - the files hold only the instruction text.
2. **Participants' audio stays out**, as before: the microphone is analysed in the browser and never recorded or stored (docs/privacy.md is unchanged).
3. **One tool:** `npm run voice` lists the lines to record and `npm run voice -- <file> <cue-id>` imports one. It trims the silence, evens out the loudness, saves a mono 96 kbit/s MP3 and regenerates `apps/web/src/lib/audio/recorded.ts`, which the player reads.
4. **Fallback:** a cue with no recording uses the on-device voice, never a novelty or network voice (`pickVoice` in `lib/audio/cues.ts`). Silence is better than a bad voice.
5. Once this is accepted, CONTRIBUTING rule 7 gets one line: "except narration under decision 0009".

## Why

- A human voice is warmer and easier to follow than any voice the browsers ship, and costs about two minutes of recording.
- The files are served by our own server, so there are no third-party requests at run time.
- Not chosen:
  - **cloud TTS** (sends text to a third party, needs an account);
  - **a downloaded neural voice model** (hundreds of MB, licence to check per voice);
  - **stock recordings** (nobody has recorded our sentences).

## Consequences

- The narration must be re-recorded whenever an instruction's text changes. `npm run voice` shows what is missing.
- If the narrator leaves the team or withdraws, the files are deleted.
