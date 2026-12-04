import { describe, it, expect, afterEach } from 'vitest';

import { smartHomeUrl } from './apiConfig.js';

const PROD_URL = 'https://cdn.christianbrown.uk/get-smart-home';
const DEV_URL = 'http://127.0.0.1:8080';

function injectApiConfig({ useLocal = false } = {}) {
    document.getElementById('api-config')?.remove();
    const el = document.createElement('script');
    el.type = 'application/json';
    el.id = 'api-config';
    el.textContent = JSON.stringify({
        smartHome: { urlProd: PROD_URL, urlDev: DEV_URL, useLocal },
    });
    document.body.appendChild(el);
}

afterEach(() => {
    document.body.innerHTML = '';
});

describe('apiConfig', () => {
    it('returns the production url when the use-local flag is off', () => {
        injectApiConfig();

        expect(smartHomeUrl()).toBe(PROD_URL);
    });

    it('returns the dev url when the use-local flag is on', () => {
        injectApiConfig({ useLocal: true });

        expect(smartHomeUrl()).toBe(DEV_URL);
    });

    it('throws a helpful error when the config block is missing', () => {
        expect(() => smartHomeUrl()).toThrow('Missing API config');
    });
});
