import { describe, it, expect } from 'vitest';
import { cleanLine, cleanText } from './clean.js';

describe('cleanLine', () => {
    it.each([
        ['  Sam  ', 'Sam'],
        ['\u00a0Sam\u00a0Smith\u3000', 'Sam Smith'],
        ['\u200b\ufeffSam\u2060', 'Sam'],
        ['Sam\r\nBcc: x', 'Sam Bcc: x'],
        ['Sam\u202eevil\u0007', 'Samevil'],
        ['\u200dSam\u200d', 'Sam'],
        ['👨\u200d👩\u200d👧 Family', '👨\u200d👩\u200d👧 Family'],
        ['Sam\u180eSmith', 'Sam Smith'],
        ['\t \n', ''],
        ['\u2066sam@example.net\u2069', 'sam@example.net'],
    ])('cleans %j to %j', (input, output) => {
        expect(cleanLine(input)).toBe(output);
    });
});

describe('cleanText', () => {
    it.each([
        [' \n Hello\r\nthere\rfriend \u200b', 'Hello\nthere\nfriend'],
        ['Keep  inner spacing\tand tabs', 'Keep  inner spacing\tand tabs'],
        ['Line\u2028two\u2029three', 'Line\ntwo\nthree'],
        ['No\u0000 nulls\u001b[31m or\u202e bidi', 'No nulls[31m or bidi'],
        ['\u200d\u200c', ''],
    ])('cleans %j to %j', (input, output) => {
        expect(cleanText(input)).toBe(output);
    });
});
