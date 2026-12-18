import { describe, it, expect, vi } from 'vitest';

const { formCtor, start, senderCtor, widgetCtor } = vi.hoisted(() => ({
    formCtor: vi.fn(),
    start: vi.fn(() => Promise.resolve()),
    senderCtor: vi.fn(),
    widgetCtor: vi.fn(),
}));

vi.mock('./ContactForm.js', () => ({
    default: class {
        constructor(...args) {
            formCtor(...args);
        }

        start(...args) {
            return start(...args);
        }
    },
}));
vi.mock('./ContactSender.js', () => ({
    default: class {
        constructor(...args) {
            senderCtor(...args);
        }
    },
}));
vi.mock('./RecaptchaWidget.js', () => ({
    default: class {
        constructor(...args) {
            widgetCtor(...args);
        }
    },
}));

describe('contact page entry point', () => {
    it('wires the form from the page config', async () => {
        document.body.innerHTML = `
            <script type="application/json" id="contact-config">
                {"endpoint": "https://functions.test/email-me", "siteKey": "key", "scriptUrl": "https://recaptcha.test/enterprise.js"}
            </script>
            <form id="contact-form"><button id="contact-send"></button></form>
            <p id="contact-status"></p>
            <div id="contact-recaptcha"></div>`;
        window.fetch = vi.fn(() => Promise.resolve('response'));

        await import('./index.js');

        expect(widgetCtor).toHaveBeenCalledWith(window, document, 'https://recaptcha.test/enterprise.js', 'key');
        const [fetch, endpoint] = senderCtor.mock.calls[0];
        expect(endpoint).toBe('https://functions.test/email-me');
        expect(await fetch('url', { method: 'POST' })).toBe('response');
        expect(window.fetch).toHaveBeenCalledWith('url', { method: 'POST' });
        expect(formCtor.mock.calls[0].slice(0, 3)).toEqual([
            document.getElementById('contact-form'),
            document.getElementById('contact-send'),
            document.getElementById('contact-status'),
        ]);
        expect(start).toHaveBeenCalledWith(document.getElementById('contact-recaptcha'));
    });
});
