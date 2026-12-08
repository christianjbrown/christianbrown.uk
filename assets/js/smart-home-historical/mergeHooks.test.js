import { describe, it, expect } from 'vitest';
import { mergeHooks } from './mergeHooks.js';

describe('mergeHooks', () => {
    it('keeps every callback for a shared hook, in order, and the others as they are', () => {
        const first = () => {};
        const second = () => {};
        const select = () => {};
        const cursor = () => {};

        expect(mergeHooks({ ready: [first], setSelect: [select] }, { ready: [second], setCursor: [cursor] })).toEqual({
            ready: [first, second],
            setSelect: [select],
            setCursor: [cursor],
        });
    });

    it('gives nothing for nothing', () => {
        expect(mergeHooks()).toEqual({});
    });
});
