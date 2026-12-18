'use strict';

// The same tidying the email-me function does, so what is sent is what the
// function will keep. Whitespace of any kind, plus the invisible characters
// that act like it: zero-width space, word joiner, byte order mark and the
// Mongolian vowel separator.
const SPACE_LIKE = /[\s\u200b\u2060\ufeff\u180e]/gu;
// Control and invisible formatting characters, bidi overrides included. The
// zero-width joiner and non-joiner stay inside text: emoji sequences need them.
const HIDDEN = /(?![\u200c\u200d])[\p{Cc}\p{Cf}]/gu;
// The same, but keeping line breaks and tabs, for the message.
const HIDDEN_IN_TEXT = /(?![\u200c\u200d\n\t])[\p{Cc}\p{Cf}]/gu;
// What is trimmed from the ends of a field, joiners included.
const EDGE_SPACE = /^[\s\u200b\u2060\ufeff\u180e\u200c\u200d]+|[\s\u200b\u2060\ufeff\u180e\u200c\u200d]+$/gu;
const SPACE_RUN = / +/gu;
// Every line ending, including the Unicode line and paragraph separators.
const LINE_ENDING = /\r\n|\r|\u2028|\u2029/gu;

const SPACE = ' ';
const NEWLINE = '\n';
const NOTHING = '';

/**
 * Tidies a one-line field: any whitespace becomes a single space, hidden
 * characters go, and the ends are trimmed.
 *
 * @param {String} text
 * @return {String}
 */
export function cleanLine(text) {
    return text
        .replace(SPACE_LIKE, SPACE)
        .replace(HIDDEN, NOTHING)
        .replace(SPACE_RUN, SPACE)
        .replace(EDGE_SPACE, NOTHING);
}

/**
 * Tidies the message: line endings become \n, hidden characters go except
 * line breaks and tabs, and the ends are trimmed. Spacing inside is kept.
 *
 * @param {String} text
 * @return {String}
 */
export function cleanText(text) {
    return text
        .replace(LINE_ENDING, NEWLINE)
        .replace(HIDDEN_IN_TEXT, NOTHING)
        .replace(EDGE_SPACE, NOTHING);
}
