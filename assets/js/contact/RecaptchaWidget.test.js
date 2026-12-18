import { describe, it, expect, beforeEach, vi } from 'vitest';
import RecaptchaWidget, { RECAPTCHA_ONLOAD_CALLBACK } from './RecaptchaWidget.js';

const SCRIPT_URL = 'https://recaptcha.test/enterprise.js';
const SITE_KEY = 'site-key';
const WIDGET_ID = 7;

describe('RecaptchaWidget', () => {
    let fakeWindow, api, container, widget;

    beforeEach(() => {
        document.head.innerHTML = '';
        api = {
            render: vi.fn(() => WIDGET_ID),
            getResponse: vi.fn(() => 'token'),
            reset: vi.fn(),
        };
        fakeWindow = { grecaptcha: { enterprise: api } };
        container = document.createElement('div');
        widget = new RecaptchaWidget(fakeWindow, document, SCRIPT_URL, SITE_KEY, 'de');
    });

    function loadedScript() {
        return document.head.querySelector('script');
    }

    it('loads the script for explicit rendering with its onload callback', () => {
        void widget.load(container);
        const url = new URL(loadedScript().src);

        expect(url.origin + url.pathname).toBe(SCRIPT_URL);
        expect(url.searchParams.get('onload')).toBe(RECAPTCHA_ONLOAD_CALLBACK);
        expect(url.searchParams.get('render')).toBe('explicit');
        expect(url.searchParams.get('hl')).toBe('de');
        expect(loadedScript().async).toBe(true);
    });

    it('draws the checkbox with the site key once the script calls back', async () => {
        const loaded = widget.load(container);
        fakeWindow[RECAPTCHA_ONLOAD_CALLBACK]();
        await loaded;

        expect(api.render).toHaveBeenCalledWith(container, { sitekey: SITE_KEY });
    });

    it('rejects when the script cannot load', async () => {
        const loaded = widget.load(container);
        loadedScript().dispatchEvent(new Event('error'));

        await expect(loaded).rejects.toThrow(SCRIPT_URL);
    });

    it('reads and resets its own widget', async () => {
        const loaded = widget.load(container);
        fakeWindow[RECAPTCHA_ONLOAD_CALLBACK]();
        await loaded;

        expect(widget.token()).toBe('token');
        expect(api.getResponse).toHaveBeenCalledWith(WIDGET_ID);
        widget.reset();
        expect(api.reset).toHaveBeenCalledWith(WIDGET_ID);
    });
});
