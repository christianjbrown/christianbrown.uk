import { describe, it, expect, beforeEach, vi } from 'vitest';
import ContactForm, { STATUS_STATE_ERROR, SUBJECT_PREFIX } from './ContactForm.js';
import EN_GB from '../i18n/messages.en-GB.js';

const CONTACT_MESSAGES = EN_GB.contact.status;
import { SEND_RESULT } from './ContactSender.js';

describe('ContactForm', () => {
    const SENT_URL = '/contact/sent/';
    let form, button, status, container, fieldErrors, recaptcha, sender, navigate, onRestore, contactForm;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="f">
                <input name="name" value="\u00a0 Sam\u200b ">
                <input name="email" value=" sam@example.net\ufeff">
                <textarea name="message">Hello there</textarea>
                <button id="b" disabled>Send</button>
            </form>
            <p id="s"></p>
            <div id="r"></div>`;
        form = document.getElementById('f');
        button = document.getElementById('b');
        status = document.getElementById('s');
        container = document.getElementById('r');
        fieldErrors = { show: vi.fn(() => true), clear: vi.fn() };
        recaptcha = {
            load: vi.fn(() => Promise.resolve()),
            token: vi.fn(() => 'token'),
            reset: vi.fn(),
        };
        sender = { send: vi.fn(() => Promise.resolve({ result: SEND_RESULT.SENT, errors: [] })) };
        navigate = vi.fn();
        onRestore = vi.fn();
        contactForm = new ContactForm(form, button, status, fieldErrors, recaptcha, sender, navigate, onRestore, SENT_URL, CONTACT_MESSAGES);
    });

    function refuse(result, errors = []) {
        sender.send.mockReturnValue(Promise.resolve({ result, errors }));
    }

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
        await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith(SENT_URL));

        expect(event.defaultPrevented).toBe(true);
    });

    it('clears old errors, sends the cleaned fields with the token, empties the form and moves on', async () => {
        form.elements.namedItem('message').value = ' Hello there\r\n';
        await contactForm.submit();

        expect(fieldErrors.clear).toHaveBeenCalled();
        expect(sender.send).toHaveBeenCalledWith({
            subject: SUBJECT_PREFIX + 'Sam',
            body: 'Hello there',
            name: 'Sam',
            email: 'sam@example.net',
            captcha: 'token',
        });
        expect(navigate).toHaveBeenCalledWith(SENT_URL);
        expect(form.elements.namedItem('name').value).toBe('');
        expect(form.elements.namedItem('message').value).toBe('');
        expect(recaptcha.reset).toHaveBeenCalled();
        expect(status.textContent).toBe('');
        expect(status.hasAttribute('data-state')).toBe(false);
    });

    it('empties itself when the browser brings it back', async () => {
        await contactForm.start(container);
        status.textContent = CONTACT_MESSAGES.sending;
        const restored = onRestore.mock.calls[0][0];
        form.elements.namedItem('message').value = 'Sent already';
        restored();

        expect(form.elements.namedItem('message').value).toBe('');
        expect(fieldErrors.clear).toHaveBeenCalled();
        expect(recaptcha.reset).toHaveBeenCalled();
        expect(status.textContent).toBe('');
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
        [SEND_RESULT.DUPLICATE, CONTACT_MESSAGES.duplicate],
        [SEND_RESULT.RATE_LIMITED, CONTACT_MESSAGES.rateLimited],
        [SEND_RESULT.TIMED_OUT, CONTACT_MESSAGES.timedOut],
        [SEND_RESULT.FAILED, CONTACT_MESSAGES.failed],
    ])('after %s, keeps what was typed, resets the checkbox and says so', async (result, message) => {
        refuse(result);
        await contactForm.submit();

        expect(navigate).not.toHaveBeenCalled();
        expect(form.elements.namedItem('message').value).toBe('Hello there');
        expect(recaptcha.reset).toHaveBeenCalled();
        expect(button.disabled).toBe(false);
        expect(fieldErrors.show).not.toHaveBeenCalled();
        expect(status.textContent).toBe(message);
        expect(status.getAttribute('data-state')).toBe(STATUS_STATE_ERROR);
    });

    it('shows refused fields beside the fields', async () => {
        const errors = [{ field: 'email', reason: 'invalid' }];
        refuse(SEND_RESULT.INVALID, errors);
        await contactForm.submit();

        expect(fieldErrors.show).toHaveBeenCalledWith(errors);
        expect(status.textContent).toBe(CONTACT_MESSAGES.invalid);
    });

    it('falls back to the general message when it cannot place the errors', async () => {
        fieldErrors.show.mockReturnValue(false);
        refuse(SEND_RESULT.INVALID, [{ field: 'subject', reason: 'too_long' }]);
        await contactForm.submit();

        expect(status.textContent).toBe(CONTACT_MESSAGES.failed);
    });
});
