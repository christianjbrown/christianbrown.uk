'use strict';

import {
    CONTACT_HEADING_ID,
    CONTACT_INTRO_ID,
    CONTACT_NAME_LABEL_ID,
    CONTACT_EMAIL_LABEL_ID,
    CONTACT_MESSAGE_LABEL_ID,
    CONTACT_SEND_ID,
    CONTACT_SENT_HEADING_ID,
    CONTACT_SENT_THANKS_ID,
} from './index.const.js';

// Each piece of page text, by element id, and the catalogue entry it shows.
const TEXT_BY_ID = Object.freeze({
    [CONTACT_HEADING_ID]: 'heading',
    [CONTACT_INTRO_ID]: 'intro',
    [CONTACT_NAME_LABEL_ID]: 'nameLabel',
    [CONTACT_EMAIL_LABEL_ID]: 'emailLabel',
    [CONTACT_MESSAGE_LABEL_ID]: 'messageLabel',
    [CONTACT_SEND_ID]: 'send',
    [CONTACT_SENT_HEADING_ID]: 'sentHeading',
    [CONTACT_SENT_THANKS_ID]: 'sentThanks',
});

/**
 * Swaps the English the build renders on the contact page and the sent page
 * for the visitor's language. Text a page does not have is skipped, so one
 * localiser serves both.
 */
export default class ContactPageLocaliser {
    #document;

    /**
     * @param {Document} document
     */
    constructor(document) {
        this.#document = document;
    }

    /**
     * @param {Object} messages the catalogue's contact section
     */
    localise(messages) {
        Object.entries(TEXT_BY_ID).forEach(([id, key]) => {
            const element = this.#document.getElementById(id);
            if (element) {
                element.textContent = messages[key];
            }
        });
    }
}
