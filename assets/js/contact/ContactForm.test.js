import { describe, it, expect, beforeEach, vi } from 'vitest';
import ContactForm, { CONTACT_MESSAGES, STATUS_STATE_ERROR, SUBJECT_PREFIX } from './ContactForm.js';
import { SEND_RESULT } from './ContactSender.js';

describe('ContactForm', () => {
    let form, button, status, container, recaptcha, sender, contactForm;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="f">
                <input name="name" value="  Sam  ">
                <input name="email" value=" sam@example.net ">
                <textarea name="message">Hello there</textarea>
                <button id="b" disabled>Send</button>
            </form>
            <p id="s"></p>
            <div id="r"></div>`;
        form = document.getElementById('f');
        button = document.getElementById('b');
        status = document.getElementById('s');
        container = document.getElementById('r');
        recaptcha = {
            load: vi.fn(() => Promise.resolve()),
            token: vi.fn(() => 'token'),
            reset: vi.fn(),
        };
        sender = { send: vi.fn(() => Promise.resolve(SEND_RESULT.SENT)) };
        contactForm = new ContactForm(form, button, status, recaptcha, sender);
    });

    it('enables Send once the checkbox has loaded', async () => {
        await contactForm.start(container);

        expect(recaptcha.load).toHaveBeenCalledWith(container);
        expect(button.disabled).toBe(false);
    });

    it('says the form is unavailable when the checkbox cannot load', async () => {
        recaptcha.load.mockReturnValue(Promise.reject(new Error('blocked')));
        await contactForm.start(container);

        expect(button.disabled).toBe(true);
        expect(status.textContent).toBe(CONTACT_MESSAGES.unavailable);
        expect(status.getAttribute('data-state')).toBe(STATUS_STATE_ERROR);
    });

    it('sends on submit instead of letting the browser post the form', async () => {
        await contactForm.start(container);
        const event = new Event('submit', { cancelable: true });
        form.dispatchEvent(event);
        await vi.waitFor(() => expect(status.textContent).toBe(CONTACT_MESSAGES.sent));

        expect(event.defaultPrevented).toBe(true);
    });

    it('sends the trimmed fields with the token and hides the form', async () => {
        await contactForm.submit();

        expect(sender.send).toHaveBeenCalledWith({
            subject: SUBJECT_PREFIX + 'Sam',
            body: 'Hello there',
            name: 'Sam',
            email: 'sam@example.net',
            captcha: 'token',
        });
        expect(form.hidden).toBe(true);
        expect(status.textContent).toBe(CONTACT_MESSAGES.sent);
        expect(status.hasAttribute('data-state')).toBe(false);
    });

    it('asks for a tick before sending anything', async () => {
        recaptcha.token.mockReturnValue('');
        await contactForm.submit();

        expect(sender.send).not.toHaveBeenCalled();
        expect(status.textContent).toBe(CONTACT_MESSAGES.notTicked);
        expect(status.getAttribute('data-state')).toBe(STATUS_STATE_ERROR);
    });

    it.each([
        [SEND_RESULT.NOT_HUMAN, CONTACT_MESSAGES.notHuman],
        [SEND_RESULT.FAILED, CONTACT_MESSAGES.failed],
    ])('after %s, keeps the form, resets the checkbox and says so', async (result, message) => {
        sender.send.mockReturnValue(Promise.resolve(result));
        await contactForm.submit();

        expect(form.hidden).toBe(false);
        expect(recaptcha.reset).toHaveBeenCalled();
        expect(button.disabled).toBe(false);
        expect(status.textContent).toBe(message);
        expect(status.getAttribute('data-state')).toBe(STATUS_STATE_ERROR);
    });
});
