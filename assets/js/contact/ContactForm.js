'use strict';

import { SEND_RESULT } from './ContactSender.js';
import { cleanLine, cleanText } from './clean.js';

/**
 * What the status line says at each step.
 */
export const CONTACT_MESSAGES = Object.freeze({
    sending: 'Sending your message...',
    notTicked: 'Please tick the reCAPTCHA box first.',
    notHuman: 'reCAPTCHA did not accept that. Please tick the box again.',
    invalid: 'Please fix the fields marked in red.',
    duplicate: 'You have already sent this message.',
    rateLimited: 'You have sent a lot of messages. Please try again later.',
    timedOut: 'This is taking too long. Please try again.',
    failed: 'Sorry, your message did not send. Please try again.',
    unavailable: 'Sorry, the form could not load. Please try again later.',
});

// What the status line says after each refusal the function can give.
const MESSAGE_BY_RESULT = Object.freeze({
    [SEND_RESULT.NOT_HUMAN]: CONTACT_MESSAGES.notHuman,
    [SEND_RESULT.INVALID]: CONTACT_MESSAGES.invalid,
    [SEND_RESULT.DUPLICATE]: CONTACT_MESSAGES.duplicate,
    [SEND_RESULT.RATE_LIMITED]: CONTACT_MESSAGES.rateLimited,
    [SEND_RESULT.TIMED_OUT]: CONTACT_MESSAGES.timedOut,
    [SEND_RESULT.FAILED]: CONTACT_MESSAGES.failed,
});

// The status line's data-state, which the stylesheet colours.
export const STATUS_STATE_ERROR = 'error';
const STATUS_STATE_ATTRIBUTE = 'data-state';


// The email's subject line, ahead of the sender's name.
export const SUBJECT_PREFIX = 'Contact form message from ';

// The form's own field names.
const FIELD_NAME = 'name';
const FIELD_EMAIL = 'email';
const FIELD_MESSAGE = 'message';
const FIELDS = Object.freeze([FIELD_NAME, FIELD_EMAIL, FIELD_MESSAGE]);
const EMPTY = '';

/**
 * The contact page's form: waits for the reCAPTCHA checkbox, then sends each
 * filled-in form along with its token. A sent message empties the form and
 * replaces the page with the confirmation, so Back cannot return to it full; a
 * refused one is explained beside its fields or in the status line, with
 * everything typed left in place.
 */
export default class ContactForm {
    #form;
    #button;
    #status;
    #fieldErrors;
    #recaptcha;
    #sender;
    #replacePage;
    #onRestore;
    #sentUrl;

    /**
     * @param {HTMLFormElement} form
     * @param {HTMLButtonElement} button
     * @param {HTMLElement} status
     * @param {FieldErrors} fieldErrors
     * @param {RecaptchaWidget} recaptcha
     * @param {ContactSender} sender
     * @param {Function} replacePage swaps this page for a URL in the history
     * @param {Function} onRestore calls back when the browser brings the page
     * back from its back/forward cache
     * @param {String} sentUrl the confirmation page
     */
    constructor(form, button, status, fieldErrors, recaptcha, sender, replacePage, onRestore, sentUrl) {
        this.#form = form;
        this.#button = button;
        this.#status = status;
        this.#fieldErrors = fieldErrors;
        this.#recaptcha = recaptcha;
        this.#sender = sender;
        this.#replacePage = replacePage;
        this.#onRestore = onRestore;
        this.#sentUrl = sentUrl;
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
        this.#onRestore(() => this.#empty());

        try {
            await this.#recaptcha.load(recaptchaContainer);
            this.#button.disabled = false;
        } catch {
            this.#say(CONTACT_MESSAGES.unavailable, STATUS_STATE_ERROR);
        }
    }

    /**
     * Sends the form as it stands. The browser has already checked the fields
     * by the time the submit event fires; the function checks them again.
     *
     * @return {Promise<void>}
     */
    async submit() {
        this.#fieldErrors.clear();
        const captcha = this.#recaptcha.token();
        if (!captcha) {
            this.#say(CONTACT_MESSAGES.notTicked, STATUS_STATE_ERROR);
            return;
        }

        const name = cleanLine(this.#value(FIELD_NAME));
        this.#button.disabled = true;
        this.#say(CONTACT_MESSAGES.sending);

        const { result, errors } = await this.#sender.send({
            subject: SUBJECT_PREFIX + name,
            body: cleanText(this.#value(FIELD_MESSAGE)),
            name,
            email: cleanLine(this.#value(FIELD_EMAIL)),
            captcha,
        });

        if (result === SEND_RESULT.SENT) {
            this.#empty();
            this.#replacePage(this.#sentUrl);
            return;
        }

        // A token is good for one check only, so every retry needs a fresh tick.
        this.#recaptcha.reset();
        this.#button.disabled = false;
        const shown = result === SEND_RESULT.INVALID && this.#fieldErrors.show(errors);
        const message = result === SEND_RESULT.INVALID && !shown ? CONTACT_MESSAGES.failed : MESSAGE_BY_RESULT[result];
        this.#say(message, STATUS_STATE_ERROR);
    }

    // Back to a blank form, so nothing sent can be sent again from it.
    #empty() {
        FIELDS.forEach((name) => {
            this.#form.elements.namedItem(name).value = EMPTY;
        });
        this.#fieldErrors.clear();
        this.#recaptcha.reset();
        this.#say(EMPTY);
    }

    #value(name) {
        return this.#form.elements.namedItem(name).value;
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
