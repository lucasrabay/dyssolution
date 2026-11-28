# session

Owned by the **core** pair.

The measuring part of the app: camera check, calibration, the dot check that picks the estimator, and the reading itself. It will expose one component:

```tsx
<ReadingSession request={request} onDone={(record) => …} />
```

`request` is a `SessionRequest` (the texts to read, each silently or aloud) and `record` is a `SessionRecord`, both from `@dyssolution/gaze`. The rest of the app needs to know nothing else about gaze.

## What is here today

| File | What it is |
|---|---|
| `providers.ts` | Registers the estimators a session can run. The WebGazer import in it is the one line to delete if WebGazer is dropped. |
| `EstimatorCheck.tsx` | A development page, not a product screen: http://localhost:5273/?check=1. It turns the camera on, starts every estimator and shows what each produces. `?check=1&test=1` adds the simulated estimator, which is what `npm run e2e` uses. Delete it when `ReadingSession` covers the same ground. |
