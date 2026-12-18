'use strict';

// The global the reCAPTCHA script calls once it has loaded. It has to be a
// property of window: the script is loaded by URL and can only find a callback
// by name.
export const RECAPTCHA_ONLOAD_CALLBACK = 'contactRecaptchaLoaded';
// Render the widget ourselves rather than letting the script look for a
// `.g-recaptcha` element, so the page knows exactly when it is ready.
const RENDER_MODE = 'explicit';
// The script's parameter for the language the checkbox and its puzzles use.
const LANGUAGE_PARAMETER = 'hl';

/**
 * The reCAPTCHA Enterprise checkbox. Loads Google's script on demand, draws the
 * checkbox into a container, and hands out the token it produces once ticked.
 */
export default class RecaptchaWidget {
    #window;
    #document;
    #scriptUrl;
    #siteKey;
    #language;
    #widgetId = null;

    /**
     * @param {Window} window
     * @param {Document} document
     * @param {String} scriptUrl Google's enterprise.js
     * @param {String} siteKey
     * @param {String} language the language code to draw the checkbox in
     */
    constructor(window, document, scriptUrl, siteKey, language) {
        this.#window = window;
        this.#document = document;
        this.#scriptUrl = scriptUrl;
        this.#siteKey = siteKey;
        this.#language = language;
    }

    /**
     * Loads the script and draws the checkbox.
     *
     * @param {HTMLElement} container
     * @return {Promise<void>} settles once the checkbox is drawn, or rejects if
     * the script could not be loaded
     */
    load(container) {
        return new Promise((resolve, reject) => {
            this.#window[RECAPTCHA_ONLOAD_CALLBACK] = () => {
                this.#widgetId = this.#api().render(container, { sitekey: this.#siteKey });
                resolve();
            };

            const url = new URL(this.#scriptUrl);
            url.searchParams.set('onload', RECAPTCHA_ONLOAD_CALLBACK);
            url.searchParams.set('render', RENDER_MODE);
            url.searchParams.set(LANGUAGE_PARAMETER, this.#language);

            const script = this.#document.createElement('script');
            script.src = url.toString();
            script.async = true;
            script.addEventListener('error', () => reject(new Error(`Could not load ${this.#scriptUrl}`)));
            this.#document.head.appendChild(script);
        });
    }

    /**
     * @return {String} the token from a ticked checkbox, or an empty string
     * while it is not ticked
     */
    token() {
        return this.#api().getResponse(this.#widgetId);
    }

    /**
     * Unticks the checkbox. A token can only be checked once, so every
     * submission needs a fresh tick.
     */
    reset() {
        this.#api().reset(this.#widgetId);
    }

    #api() {
        return this.#window.grecaptcha.enterprise;
    }
}
