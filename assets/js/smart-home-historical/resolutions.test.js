import { describe, it, expect } from 'vitest';
import { ROUTES } from './resolutions.js';

describe('resolutions', () => {
    it('names the two fixed history routes', () => {
        expect(ROUTES).toEqual({ bundle: 'hourly-1-month', overview: 'daily-12-month' });
    });

    it('is frozen', () => {
        expect(Object.isFrozen(ROUTES)).toBe(true);
    });
});
