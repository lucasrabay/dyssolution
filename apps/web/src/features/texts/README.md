# texts

Owned by the **product** pair.

Choosing the text a person reads, and asking the server for a generated one. Whatever this feature produces is a `ReadingText` from `@dyssolution/gaze`, with fixed line breaks, ready to hand to the session.

The analysis counts line changes, so a text has limits on line count and line length. The core pair provides the function that checks them.
