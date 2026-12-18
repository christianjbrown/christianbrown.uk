'use strict';

// The function's name for each field, mapped to the form's own.
export const FIELD_NAMES = Object.freeze({
    name: 'name',
    email: 'email',
    body: 'message',
});

// What to say under a field for each reason the function gives.
export const FIELD_MESSAGES = Object.freeze({
    name: Object.freeze({
        missing: 'Please enter your name.',
        invalid: 'Please enter your name on one line.',
        too_long: 'Please shorten your name to 200 characters.',
    }),
    email: Object.freeze({
        missing: 'Please enter your email address.',
        invalid: 'Please enter a real email address, like name@example.com.',
        too_long: 'That email address is too long.',
    }),
    message: Object.freeze({
        missing: 'Please write a message.',
        too_long: 'Please shorten your message to 10,000 characters.',
    }),
});
