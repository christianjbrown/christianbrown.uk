'use strict';

import { SEND_RESULT } from './ContactSender.js';

/**
 * What the status line says at each step.
 */
export const CONTACT_MESSAGES = Object.freeze({
    sending: 'Sending your message...',
    sent: 'Thanks, your message is on its way.',
    notTicked: 'Please tick the reCAPTCHA box first.',
    notHuman: 'reCAPTCHA did not accept that. Please tick the box again.',
    failed: 'Sorry, your message did not send. Please try again.',
    unavailable: 'Sorry, the form could not load. Please try again later.',
});

// The status line's data-state, which the stylesheet colours.
export const STATUS_STATE_ERROR = 'error';
const STATUS_STATE_ATTRIBUTE = 'data-state';

// The email's subject line, ahead of the sender's name.
export const SUBJECT_PREFIX = 'Contact form message from ';

/**
 * The contact page's form: waits for the reCAPTCHA checkbox, then sends each
 * filled-in form along with its token and reports how it went.
 */
export default class ContactForm {
    #form;
    #button;
    #status;
    #recaptcha;
    #sender;

    /**
     * @param {HTMLFormElement} form
     * @param {HTMLButtonElement} button
     * @param {HTMLElement} status
     * @param {RecaptchaWidget} recaptcha
     * @param {ContactSender} sender
     */
    constructor(form, button, status, recaptcha, sender) {
        this.#form = form;
        this.#button = button;
        this.#status = status;
        this.#recaptcha = recaptcha;
        this.#sender = sender;
    }

    /**
     * Draws the checkbox into its container and enables Send once it is there.
     *
     * @param {HTMLElement} recaptchaContainer
     * @return {Promise<void>}
     */
    async start(recaptchaContainer) {
        this.#form.addEventListener('submit', (event) => {
            event.preventDefault();
            void this.submit();
        });

        try {
            await this.#recaptcha.load(recaptchaContainer);
            this.#button.disabled = false;
        } catch {
            this.#say(CONTACT_MESSAGES.unavailable, STATUS_STATE_ERROR);
        }
    }

    /**
     * Sends the form as it stands. The browser has already checked the fields
     * by the time the submit event fires.
     *
     * @return {Promise<void>}
     */
    async submit() {
        const captcha = this.#recaptcha.token();
        if (!captcha) {
            this.#say(CONTACT_MESSAGES.notTicked, STATUS_STATE_ERROR);
            return;
        }

        const fields = this.#form.elements;
        const name = fields.namedItem('name').value.trim();
        this.#button.disabled = true;
        this.#say(CONTACT_MESSAGES.sending);

        const result = await this.#sender.send({
            subject: SUBJECT_PREFIX + name,
            body: fields.namedItem('message').value,
            name,
            email: fields.namedItem('email').value.trim(),
            captcha,
        });

        if (result === SEND_RESULT.SENT) {
            this.#form.hidden = true;
            this.#say(CONTACT_MESSAGES.sent);
            return;
        }

        this.#recaptcha.reset();
        this.#button.disabled = false;
        this.#say(result === SEND_RESULT.NOT_HUMAN ? CONTACT_MESSAGES.notHuman : CONTACT_MESSAGES.failed, STATUS_STATE_ERROR);
    }

    #say(text, state = null) {
        this.#status.textContent = text;
        if (state) {
            this.#status.setAttribute(STATUS_STATE_ATTRIBUTE, state);
        } else {
            this.#status.removeAttribute(STATUS_STATE_ATTRIBUTE);
        }
    }
}
