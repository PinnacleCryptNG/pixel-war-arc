/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Absolute http(s) Aomi origin. Empty uses https://aomi.chat. */
  readonly VITE_AOMI_BASE_URL?: string
  /** Agent slug, publisher/name. Empty uses aomi/main. */
  readonly VITE_AOMI_AGENT?: string
  /** Optional agent key. Empty keeps public guest mode. */
  readonly VITE_AOMI_API_KEY?: string
}
