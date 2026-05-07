/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GA_MEASUREMENT_ID?: string;
  readonly VITE_APP_ENV?: string;
  /** Set to "false" or "0" after launch to restore paid gates (Stripe etc.). */
  readonly VITE_UNLOCK_ALL_PRO?: string;
}
