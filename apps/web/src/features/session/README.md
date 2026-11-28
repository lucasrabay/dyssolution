# session

Owned by the **core** pair.

The measuring part of the app: camera check, calibration, the dot check that picks the estimator, and the reading itself. It will expose one component:

```tsx
<ReadingSession text={text} onDone={(record) => …} />
```

`text` is a `ReadingText` and `record` is a `SessionRecord`, both from `@dyssolution/gaze`. The rest of the app needs to know nothing else about gaze.
