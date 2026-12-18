'use strict';

// The status the email-me function answers with when it does not accept the
// reCAPTCHA token.
const HTTP_FORBIDDEN = 403;

/**
 * What became of a submission.
 */
export const SEND_RESULT = Object.freeze({
    SENT: 'sent',
    // The function did not accept the reCAPTCHA token.
    NOT_HUMAN: 'not-human',
    FAILED: 'failed',
});

/**
 * Posts a message to the email-me function.
 */
export default class ContactSender {
    #fetch;
    #endpoint;

    /**
     * @param {Function} fetch
     * @param {String} endpoint
     */
    constructor(fetch, endpoint) {
        this.#fetch = fetch;
        this.#endpoint = endpoint;
    }

    /**
     * @param {{subject: String, body: String, name: String, email: String, captcha: String}} submission
     * @return {Promise<String>} one of SEND_RESULT
     */
    async send(submission) {
        let response;
        try {
            response = await this.#fetch(this.#endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(submission),
            });
        } catch {
            return SEND_RESULT.FAILED;
        }

        if (response.ok) {
            return SEND_RESULT.SENT;
        }
        return response.status === HTTP_FORBIDDEN ? SEND_RESULT.NOT_HUMAN : SEND_RESULT.FAILED;
    }
}
