/**
 * Optional GA4: set VITE_GA_MEASUREMENT_ID in Vercel (or `.env.local`).
 * Vite only exposes variables prefixed with VITE_ to the client bundle.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.async = true;
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(el);
  });
}

export function initOptionalGa4(): void {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
  if (!id) return;

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  };

  void loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`)
    .then(() => {
      const send = window.gtag;
      if (!send) return;
      send("js", new Date());
      send("config", id);
    })
    .catch(() => {
      /** ignore — offline or blocked trackers */
    });
}
