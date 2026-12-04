import { describe, it, expect } from 'vitest';
import { formatRangeLabel, describeSlices } from './rangeLabel.js';

const WORDS = { raw: 'every reading', hourly: 'hourly', daily: 'daily', perSlice: 'per {size}' };
const HOUR = 3600;
const DAY = 86400;

describe('formatRangeLabel', () => {
    it('shows the dates then the granularity', () => {
        const window = { min: Date.UTC(2026, 10, 4, 12) / 1000, max: Date.UTC(2026, 11, 4, 12) / 1000 };

        const label = formatRangeLabel('en-GB', window, 'hourly');

        expect(label).toContain('4');
        expect(label).toContain('Nov');
        expect(label).toContain('Dec');
        expect(label.endsWith(' · hourly')).toBe(true);
    });

    it('reads dates in London time', () => {
        // 23:30 UTC on 30 June is already 1 July in London (BST).
        const at = Date.UTC(2026, 5, 30, 23, 30) / 1000;

        expect(formatRangeLabel('en-GB', { min: at, max: at }, 'x')).toContain('1 Jul');
    });
});

describe('describeSlices', () => {
    it('says every reading for no slicing', () => {
        expect(describeSlices('en-GB', WORDS, 0)).toBe('every reading');
    });

    it('says hourly for hour slices', () => {
        expect(describeSlices('en-GB', WORDS, HOUR)).toBe('hourly');
    });

    it('says daily for day slices', () => {
        expect(describeSlices('en-GB', WORDS, DAY)).toBe('daily');
    });

    it('spells out whole-hour slices', () => {
        expect(describeSlices('en-GB', WORDS, 3 * HOUR)).toBe('per 3 hours');
    });

    it('spells out whole-day slices', () => {
        expect(describeSlices('en-GB', WORDS, 2 * DAY)).toBe('per 2 days');
    });

    it('spells out minute slices', () => {
        expect(describeSlices('en-GB', WORDS, 1800)).toBe('per 30 minutes');
    });
});
