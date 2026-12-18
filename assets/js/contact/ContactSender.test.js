import { describe, it, expect, vi } from 'vitest';
import ContactSender, { SEND_RESULT } from './ContactSender.js';

const ENDPOINT = 'https://functions.test/email-me';
const SUBMISSION = { subject: 'S', body: 'B', name: 'N', email: 'e@x.y', captcha: 'token' };

describe('ContactSender', () => {
    it('posts the submission as JSON', async () => {
        const fetch = vi.fn(() => Promise.resolve({ ok: true, status: 204 }));

        expect(await new ContactSender(fetch, ENDPOINT).send(SUBMISSION)).toBe(SEND_RESULT.SENT);
        expect(fetch).toHaveBeenCalledWith(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(SUBMISSION),
        });
    });

    it('reports a refused reCAPTCHA token', async () => {
        const fetch = () => Promise.resolve({ ok: false, status: 403 });

        expect(await new ContactSender(fetch, ENDPOINT).send(SUBMISSION)).toBe(SEND_RESULT.NOT_HUMAN);
    });

    it('reports any other refusal as a failure', async () => {
        const fetch = () => Promise.resolve({ ok: false, status: 502 });

        expect(await new ContactSender(fetch, ENDPOINT).send(SUBMISSION)).toBe(SEND_RESULT.FAILED);
    });

    it('reports a network error as a failure', async () => {
        const fetch = () => Promise.reject(new TypeError('offline'));

        expect(await new ContactSender(fetch, ENDPOINT).send(SUBMISSION)).toBe(SEND_RESULT.FAILED);
    });
});
