import { describe, it, expect, vi } from 'vitest';
import ContactSender, { SEND_RESULT } from './ContactSender.js';

const ENDPOINT = 'https://functions.test/email-me';
const TIMEOUT_MS = 45000;
const SUBMISSION = { subject: 'S', body: 'B', name: 'N', email: 'e@x.y', captcha: 'token' };
const SIGNAL = new AbortController().signal;

function sender(fetch) {
    return new ContactSender(fetch, ENDPOINT, (ms) => (ms === TIMEOUT_MS ? SIGNAL : null), TIMEOUT_MS);
}

function answer(status, body = null) {
    return () => Promise.resolve({
        ok: status < 300,
        status,
        json: () => (body instanceof Error ? Promise.reject(body) : Promise.resolve(body)),
    });
}

describe('ContactSender', () => {
    it('posts the submission as JSON with the timeout signal', async () => {
        const fetch = vi.fn(answer(204));

        expect(await sender(fetch).send(SUBMISSION)).toEqual({ result: SEND_RESULT.SENT, errors: [] });
        expect(fetch).toHaveBeenCalledWith(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(SUBMISSION),
            signal: SIGNAL,
        });
    });

    it.each([
        [403, SEND_RESULT.NOT_HUMAN],
        [409, SEND_RESULT.DUPLICATE],
        [429, SEND_RESULT.RATE_LIMITED],
        [502, SEND_RESULT.FAILED],
    ])('reads a %i as %s', async (status, result) => {
        expect(await sender(answer(status)).send(SUBMISSION)).toEqual({ result, errors: [] });
    });

    it('passes on the fields a 422 names', async () => {
        const errors = [{ field: 'email', reason: 'invalid' }];

        expect(await sender(answer(422, { errors })).send(SUBMISSION)).toEqual({ result: SEND_RESULT.INVALID, errors });
    });

    it('treats a 422 with no list as one with no errors', async () => {
        expect(await sender(answer(422, {})).send(SUBMISSION)).toEqual({ result: SEND_RESULT.INVALID, errors: [] });
    });

    it('treats a 422 it cannot read as a failure', async () => {
        expect(await sender(answer(422, new SyntaxError('bad json'))).send(SUBMISSION)).toEqual({ result: SEND_RESULT.FAILED, errors: [] });
    });

    it('reports running out of time', async () => {
        const fetch = () => Promise.reject(new DOMException('timed out', 'TimeoutError'));

        expect((await sender(fetch).send(SUBMISSION)).result).toBe(SEND_RESULT.TIMED_OUT);
    });

    it('reports a network error as a failure', async () => {
        const fetch = () => Promise.reject(new TypeError('offline'));

        expect((await sender(fetch).send(SUBMISSION)).result).toBe(SEND_RESULT.FAILED);
    });
});
