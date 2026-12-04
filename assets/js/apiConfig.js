'use strict';

// The live-data API endpoint, resolved from _config.yml at build time. The
// global layout serialises it into every page as an inert JSON
// <script id="api-config"> block — inert (type="application/json", not
// executable) so it satisfies the strict `script-src 'self'` CSP. It
// carries its production and dev URLs plus a `useLocal` flag: when the
// flag is set the dev URL is used, otherwise production. Defaults are
// production, so a local `jekyll serve` still talks to the live CDN until the flag
// is flipped in _config.yml.

const CONFIG_ELEMENT_ID = 'api-config';

function readApiConfig() {
    const el = document.getElementById(CONFIG_ELEMENT_ID);
    if (!el) {
        throw new Error(`Missing API config: expected an inert JSON <script id="${CONFIG_ELEMENT_ID}"> in the page`);
    }

    return JSON.parse(el.textContent);
}

function resolveUrl(name) {
    const api = readApiConfig()[name];

    return api.useLocal ? api.urlDev : api.urlProd;
}

/**
 * @return {String} the smart home endpoint: its bare URL answers with everything
 * the page shows, and `<url>/history/<route>` with one view of the chart.
 */
export function smartHomeUrl() {
    return resolveUrl('smartHome');
}
