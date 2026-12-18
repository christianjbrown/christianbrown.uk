import { describe, it, expect, beforeEach } from 'vitest';
import FieldErrors from './FieldErrors.js';
import { FIELD_NAMES } from './fieldMessages.js';
import EN_GB from '../i18n/messages.en-GB.js';

const FIELD_MESSAGES = EN_GB.contact.fields;

describe('FieldErrors', () => {
    let form, errors;

    beforeEach(() => {
        document.body.innerHTML = `
            <form>
                <input name="name"><p data-error-for="name" hidden></p>
                <input name="email"><p data-error-for="email" hidden></p>
                <textarea name="message"></textarea><p data-error-for="message" hidden></p>
            </form>`;
        form = document.querySelector('form');
        errors = new FieldErrors(form, FIELD_NAMES, FIELD_MESSAGES);
    });

    const line = (name) => form.querySelector(`[data-error-for="${name}"]`);
    const field = (name) => form.elements.namedItem(name);

    it('shows each error under its field and focuses the first', () => {
        const shown = errors.show([
            { field: 'email', reason: 'invalid' },
            { field: 'body', reason: 'missing' },
        ]);

        expect(shown).toBe(true);
        expect(line('email').hidden).toBe(false);
        expect(line('email').textContent).toBe(FIELD_MESSAGES.email.invalid);
        expect(line('message').textContent).toBe(FIELD_MESSAGES.message.missing);
        expect(field('email').getAttribute('aria-invalid')).toBe('true');
        expect(line('name').hidden).toBe(true);
        expect(document.activeElement).toBe(field('email'));
    });

    it.each([
        ['no errors', []],
        ['an unknown field', [{ field: 'subject', reason: 'too_long' }]],
        ['an unknown reason', [{ field: 'body', reason: 'invalid' }]],
    ])('shows nothing for %s', (_, list) => {
        expect(errors.show(list)).toBe(false);
        expect(form.querySelectorAll('[data-error-for]:not([hidden])')).toHaveLength(0);
    });

    it('clears every error', () => {
        errors.show([{ field: 'name', reason: 'missing' }]);
        errors.clear();

        expect(line('name').hidden).toBe(true);
        expect(line('name').textContent).toBe('');
        expect(field('name').hasAttribute('aria-invalid')).toBe(false);
    });
});
