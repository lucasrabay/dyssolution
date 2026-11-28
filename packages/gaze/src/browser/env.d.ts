// The browser entry is bundled by Vite, which provides import.meta.env. Only
// BASE_URL is used. Declared here so the package needs no dependency on Vite.

interface ImportMetaEnv {
  readonly BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
