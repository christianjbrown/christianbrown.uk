'use strict';

// Marks a field the function refused, for assistive technology and the stylesheet.
const INVALID_ATTRIBUTE = 'aria-invalid';
const INVALID_VALUE = 'true';
// Pairs each error line with the form field it describes.
const ERROR_FOR_ATTRIBUTE = 'data-error-for';

/**
 * Shows the function's validation errors beside the fields they belong to.
 */
export default class FieldErrors {
    #form;
    #fieldNames;
    #messages;

    /**
     * @param {HTMLFormElement} form
     * @param {Object<String, String>} fieldNames the form field for each field the function names
     * @param {Object<String, Object<String, String>>} messages the wording for each form field and reason
     */
    constructor(form, fieldNames, messages) {
        this.#form = form;
        this.#fieldNames = fieldNames;
        this.#messages = messages;
    }

    /**
     * Shows each error under its field and moves focus to the first one.
     *
     * @param {Array<{field: String, reason: String}>} errors
     * @return {Boolean} false if any error has no field or wording here, so the caller can
     * fall back to a general message instead
     */
    show(errors) {
        const known = errors.map(({ field, reason }) => {
            const name = this.#fieldNames[field];
            return { name, message: this.#messages[name]?.[reason] };
        });
        if (known.length === 0 || known.some(({ message }) => !message)) {
            return false;
        }

        known.forEach(({ name, message }) => {
            const line = this.#errorLine(name);
            line.textContent = message;
            line.hidden = false;
            this.#field(name).setAttribute(INVALID_ATTRIBUTE, INVALID_VALUE);
        });
        this.#field(known[0].name).focus();
        return true;
    }

    /**
     * Takes every error away again.
     */
    clear() {
        this.#form.querySelectorAll(`[${ERROR_FOR_ATTRIBUTE}]`).forEach((line) => {
            line.hidden = true;
            line.textContent = '';
            this.#field(line.getAttribute(ERROR_FOR_ATTRIBUTE)).removeAttribute(INVALID_ATTRIBUTE);
        });
    }

    #field(name) {
        return this.#form.elements.namedItem(name);
    }

    #errorLine(name) {
        return this.#form.querySelector(`[${ERROR_FOR_ATTRIBUTE}="${name}"]`);
    }
}
