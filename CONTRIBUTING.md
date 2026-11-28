# How we work

Four people, two pairs, one repository. These rules exist so the pairs do not block or break each other. Change them when they get in the way; a rule nobody follows is worse than no rule.

## Who owns what

| Pair | People | Owns |
|---|---|---|
| **Core**: research, gaze and measures | `lucasrabay`, _add name_ | `packages/gaze/`, `packages/gaze-webgazer/`, `apps/web/src/features/session/`, `e2e/`, `research/`, `docs/claims.md` |
| **Product**: app, features and server | _add name_, _add name_ | the rest of `apps/web/`, `apps/api/`, deployment |

Owning a folder means you decide what goes in it and you review changes to it. Anyone may change any folder.

When one product person moves to marketing, they own a new `marketing/` folder (pitch, demo script, screenshots), and a core person reviews the remaining product engineer's pull requests.

## The rules

1. **`main` always runs.** Work on a short branch named `core/…`, `product/…`, `research/…` or `docs/…`, open a pull request, and merge when CI is green. Run `npm run check` before you open it.
2. **Your pair partner reviews.** Typos and docs can merge without review. If nobody has reviewed by the next day, merge on green CI and say so in the group chat.
3. **Three files need one person from each pair:** `packages/gaze/src/contract.ts`, `docs/privacy.md` and `docs/claims.md`. They are what the two halves promise each other and what the product promises its users.
4. **Apps import the gaze package only through its entries**, `@dyssolution/gaze`, `@dyssolution/gaze/testing` and, in the browser only, `@dyssolution/gaze/browser`. Never reach into its `src/` folders: that code changes without notice.
5. **Write decisions down.** Anything about the licence, the estimators, data leaving the browser, product claims, or a contract change that breaks the other side gets a short file in `docs/decisions/`. The template is in that folder.
6. **Write findings down.** Each answered research question gets a file in `research/findings/`, from the template there.
7. **Never commit** secrets, recordings of real people, or images of people. `.env` and `research/sessions/` are ignored by git for this reason.
8. **Language.** Code, comments and docs in English. Text on screen in Brazilian Portuguese.
9. **One issue per task**, labelled `core`, `product`, `research` or `contract`. Assign yourself when you start, so nobody else does the same thing.

## Small conventions

- TypeScript is strict and imports carry the file extension (`./thing.ts`).
- Tests sit next to the code as `thing.test.ts` and run with `npm test`.
- Dependencies are pinned to exact versions. Say why in the pull request when you add one.
- Commit messages are a short sentence in the imperative: "Add the health route".
