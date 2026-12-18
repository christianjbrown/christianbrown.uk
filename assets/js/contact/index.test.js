import { describe, it, expect, vi } from 'vitest';
import { FIELD_NAMES } from './fieldMessages.js';
import EN_GB from '../i18n/messages.en-GB.js';

const { formCtor, start, senderCtor, widgetCtor, errorsCtor } = vi.hoisted(() => ({
    errorsCtor: vi.fn(),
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
vi.mock('./FieldErrors.js', () => ({
    default: class {
        constructor(...args) {
            errorsCtor(...args);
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
                {"endpoint": "https://functions.test/email-me", "siteKey": "key", "scriptUrl": "https://recaptcha.test/enterprise.js", "sentUrl": "/contact/sent/", "timeoutMs": 45000}
            </script>
            <h2 id="contact-heading">Contact</h2>
            <form id="contact-form"><button id="contact-send"></button></form>
            <p id="contact-status"></p>
            <div id="contact-recaptcha"></div>`;
        window.fetch = vi.fn(() => Promise.resolve('response'));

        await import('./index.js');

        expect(widgetCtor).toHaveBeenCalledWith(window, document, 'https://recaptcha.test/enterprise.js', 'key', EN_GB.contact.recaptchaLanguage);
        expect(document.getElementById('contact-send').textContent).toBe(EN_GB.contact.send);
        const [fetch, endpoint, timeoutSignal, timeoutMs] = senderCtor.mock.calls[0];
        expect(endpoint).toBe('https://functions.test/email-me');
        expect(timeoutMs).toBe(45000);
        expect(timeoutSignal(45000)).toBeInstanceOf(AbortSignal);
        expect(errorsCtor).toHaveBeenCalledWith(document.getElementById('contact-form'), FIELD_NAMES, EN_GB.contact.fields);
        expect(await fetch('url', { method: 'POST' })).toBe('response');
        expect(window.fetch).toHaveBeenCalledWith('url', { method: 'POST' });
        expect(formCtor.mock.calls[0].slice(0, 3)).toEqual([
            document.getElementById('contact-form'),
            document.getElementById('contact-send'),
            document.getElementById('contact-status'),
        ]);
        const [, , , , , , navigate, onRestore, sentUrl, messages] = formCtor.mock.calls[0];
        expect(messages).toBe(EN_GB.contact.status);
        const restored = vi.fn();
        onRestore(restored);
        window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: false }));
        expect(restored).not.toHaveBeenCalled();
        window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
        expect(restored).toHaveBeenCalled();
        expect(sentUrl).toBe('/contact/sent/');
        const assign = vi.fn();
        const realLocation = window.location;
        Object.defineProperty(window, 'location', { configurable: true, value: { replace: assign } });
        navigate('/contact/sent/');
        Object.defineProperty(window, 'location', { configurable: true, value: realLocation });
        expect(assign).toHaveBeenCalledWith('/contact/sent/');
        expect(start).toHaveBeenCalledWith(document.getElementById('contact-recaptcha'));
    });
});
