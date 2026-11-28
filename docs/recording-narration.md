# Recording the narration

The app speaks three short instructions during the readings. Decision 0009 says they are recorded by a team member, an adult who agrees to it.

## What to read

Run `npm run voice` to get the current list. Today it is:

| Cue | Say |
|---|---|
| `reading.oral.intro` | Vamos ler em voz alta. Leia do seu jeito, sem pressa. Quando terminar, aperte Enter. |
| `reading.oral.next` | Muito bem! Vamos para o próximo texto. |
| `reading.silent.intro` | Agora leia só com os olhos, sem falar. Quando terminar, aperte Enter. |

## How to record

- **The room:** a quiet one with soft things around (a bedroom beats a kitchen). Turn off fans and the air conditioning.
- **The phone:** use its voice recorder, held about 20 cm from your mouth, a little to the side so breath doesn't hit the microphone.
- **The voice:** speak slowly, softly and warmly, smiling a little, as if to a child sitting next to you. Don't act or exaggerate.
- **Takes:** record each line as its own file. Leave a second of silence before and after (the tool trims it), and do two or three takes, keeping the best.

## How to add it

The easy way is the studio:

```sh
npm run voice -- studio        # open http://127.0.0.1:5299
```

The page shows each line in large text.
- **Record:** click **Gravar** (or press Space), read, then click **Parar**.
- **Check:** listen back, and **Regravar** if needed.
- **Save:** **Salvar no app** trims and evens the take and puts it in the app.

The badge turns **gravado**, and the next line is highlighted.

Raw takes stay in `.narration/` (ignored by git); only the MP3 under `apps/web/public/audio/pt/` is committed.

Or import a file you recorded elsewhere:

```sh
npm run voice -- ~/Downloads/oral-intro.m4a reading.oral.intro
npm run voice          # shows which lines are [gravado]
```

Needs `ffmpeg` (`brew install ffmpeg`). Commit the MP3 files and `apps/web/src/lib/audio/recorded.ts` together. In the pull request, the narrator writes that they agree to their voice being in the app.
