import { describe, it, expect } from 'vitest';
import ContactPageLocaliser from './ContactPageLocaliser.js';
import DE_DE from '../i18n/messages.de-DE.js';

describe('ContactPageLocaliser', () => {
    const contact = DE_DE.contact;

    it('puts the contact page in the visitor\'s language', () => {
        document.body.innerHTML = `
            <h2 id="contact-heading">Contact</h2>
            <p id="contact-intro">Send me a message</p>
            <span id="contact-label-name">Name</span>
            <span id="contact-label-email">Email</span>
            <span id="contact-label-message">Message</span>
            <button id="contact-send">Send</button>`;

        new ContactPageLocaliser(document).localise(contact);

        expect(document.getElementById('contact-heading').textContent).toBe(contact.heading);
        expect(document.getElementById('contact-intro').textContent).toBe(contact.intro);
        expect(document.getElementById('contact-label-name').textContent).toBe(contact.nameLabel);
        expect(document.getElementById('contact-label-email').textContent).toBe(contact.emailLabel);
        expect(document.getElementById('contact-label-message').textContent).toBe(contact.messageLabel);
        expect(document.getElementById('contact-send').textContent).toBe(contact.send);
    });

    it('puts the sent page in the visitor\'s language and skips what it lacks', () => {
        document.body.innerHTML = `
            <h2><span id="contact-sent-heading">Message sent</span></h2>
            <p id="contact-sent-thanks">Thanks</p>`;

        new ContactPageLocaliser(document).localise(contact);

        expect(document.getElementById('contact-sent-heading').textContent).toBe(contact.sentHeading);
        expect(document.getElementById('contact-sent-thanks').textContent).toBe(contact.sentThanks);
    });
});
