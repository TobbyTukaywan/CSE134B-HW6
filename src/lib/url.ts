// Prefixes a site-root path (like "/styles.css") with the configured `base`
// from astro.config.mjs, so links and assets work when the site is hosted
// in a subfolder (e.g. GitHub Pages at /CSE134B-HW6/).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path: string): string {
    return `${base}${path}`;
}
