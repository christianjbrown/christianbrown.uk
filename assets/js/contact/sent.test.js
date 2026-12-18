import { describe, it, expect } from 'vitest';
import EN_GB from '../i18n/messages.en-GB.js';

describe('sent page entry point', () => {
    it('puts the page in the visitor\'s language', async () => {
        document.body.innerHTML = `
            <span id="contact-sent-heading"></span>
            <p id="contact-sent-thanks"></p>`;

        await import('./sent.js');

        expect(document.getElementById('contact-sent-heading').textContent).toBe(EN_GB.contact.sentHeading);
        expect(document.getElementById('contact-sent-thanks').textContent).toBe(EN_GB.contact.sentThanks);
    });
});
