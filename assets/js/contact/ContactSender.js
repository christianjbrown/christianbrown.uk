'use strict';

// The statuses the email-me function answers with, beyond success.
const HTTP_FORBIDDEN = 403;
const HTTP_CONFLICT = 409;
const HTTP_UNPROCESSABLE = 422;
const HTTP_TOO_MANY_REQUESTS = 429;
// How the submission goes over the wire.
const REQUEST_METHOD = 'POST';
const CONTENT_TYPE_HEADER = 'Content-Type';
const JSON_CONTENT_TYPE = 'application/json';
// The name fetch gives the error when its AbortSignal.timeout runs out.
const TIMEOUT_ERROR_NAME = 'TimeoutError';

/**
 * What became of a submission.
 */
export const SEND_RESULT = Object.freeze({
    SENT: 'sent',
    // The function did not accept the reCAPTCHA token.
    NOT_HUMAN: 'not-human',
    // The function refused one or more fields; the outcome carries which and why.
    INVALID: 'invalid',
    // The same message was sent recently.
    DUPLICATE: 'duplicate',
    // Too many messages from this visitor, or from everyone.
    RATE_LIMITED: 'rate-limited',
    // No answer in time.
    TIMED_OUT: 'timed-out',
    FAILED: 'failed',
});

const RESULT_BY_STATUS = Object.freeze({
    [HTTP_FORBIDDEN]: SEND_RESULT.NOT_HUMAN,
    [HTTP_CONFLICT]: SEND_RESULT.DUPLICATE,
    [HTTP_UNPROCESSABLE]: SEND_RESULT.INVALID,
    [HTTP_TOO_MANY_REQUESTS]: SEND_RESULT.RATE_LIMITED,
});

/**
 * Posts a message to the email-me function, giving up after a timeout.
 */
export default class ContactSender {
    #fetch;
    #endpoint;
    #timeoutSignal;
    #timeoutMs;

    /**
     * @param {Function} fetch
     * @param {String} endpoint
     * @param {Function} timeoutSignal makes an AbortSignal that aborts after the given milliseconds
     * @param {Number} timeoutMs
     */
    constructor(fetch, endpoint, timeoutSignal, timeoutMs) {
        this.#fetch = fetch;
        this.#endpoint = endpoint;
        this.#timeoutSignal = timeoutSignal;
        this.#timeoutMs = timeoutMs;
    }

    /**
     * @param {{subject: String, body: String, name: String, email: String, captcha: String}} submission
     * @return {Promise<{result: String, errors: Array<{field: String, reason: String}>}>} result
     * is one of SEND_RESULT, and errors are the refused fields when it is INVALID
     */
    async send(submission) {
        let response;
        try {
            response = await this.#fetch(this.#endpoint, {
                method: REQUEST_METHOD,
                headers: { [CONTENT_TYPE_HEADER]: JSON_CONTENT_TYPE },
                body: JSON.stringify(submission),
                signal: this.#timeoutSignal(this.#timeoutMs),
            });
        } catch (error) {
            return outcome(error.name === TIMEOUT_ERROR_NAME ? SEND_RESULT.TIMED_OUT : SEND_RESULT.FAILED);
        }

        if (response.ok) {
            return outcome(SEND_RESULT.SENT);
        }
        const result = RESULT_BY_STATUS[response.status] ?? SEND_RESULT.FAILED;
        if (result !== SEND_RESULT.INVALID) {
            return outcome(result);
        }
        try {
            return outcome(result, (await response.json()).errors ?? []);
        } catch {
            return outcome(SEND_RESULT.FAILED);
        }
    }
}

function outcome(result, errors = []) {
    return { result, errors };
}
