// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
    // GitHub Pages serves this repo at https://tobbytukaywan.github.io/CSE134B-HW6/
    // To host at a domain root instead, remove `base`.
    site: 'https://tobbytukaywan.github.io',
    base: '/CSE134B-HW6',
});
