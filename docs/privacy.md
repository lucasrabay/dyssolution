# Privacy

The app points a camera at a person, often a child, to learn something about how they read. That makes the data sensitive before any law is considered. These rules hold until a decision record changes them, and changing this file needs one reviewer from each pair.

## Rules

1. **Video stays in the browser.** Camera frames are analysed on the device and never sent to the server or to anyone else.
2. **Video is never stored.** No frames, screenshots or images of the person are written to disk, in the browser or elsewhere.
3. **The session record holds measures only.** `SessionRecord` has no video and no raw gaze samples. Raw samples stay in the browser's memory for the length of the session.
4. **The server learns as little as possible.** A request for a generated text carries what the text needs (topic, length, level) and nothing that identifies the reader.
5. **Real recordings stay out of git.** Exported sessions go in `research/sessions/`, which git ignores, and are shared outside the repository.
6. **The browser talks only to its own address.** No third-party scripts, fonts, analytics or model downloads at run time.

## Not decided yet

| Question | Who answers it |
|---|---|
| What Brazilian data-protection law (LGPD) requires for children's data and for data derived from a webcam, including consent | Research question H1 |
| Whether session records are stored on the server at all, for how long, and tied to what identity | A decision record, after H1 |
| What the language-model provider keeps of the text requests | Product, when the text route is built |

Until the first two are answered, session records are not sent to the server.
