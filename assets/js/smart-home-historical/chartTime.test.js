import { describe, it, expect } from 'vitest';
import { formatAxisTick, formatPoint, formatDay, makeAxisValues, makePointValue, makeReadoutTime, DAY_INCRS } from './chartTime.js';

const MIDNIGHT = Date.UTC(2026, 6, 20) / 1000; // 2026-07-20 00:00 UTC → 01:00 BST
const AFTERNOON = Date.UTC(2026, 6, 20, 14, 0) / 1000; // 14:00 UTC → 15:00 BST
const DAY = 86400;

// The chart displays UK wall-clock time. July is BST (UTC+1), so a 14:00 UTC
// reading reads 15:00.
describe('chartTime', () => {
    it('formats a date tick in the locale (day before month, never American)', () => {
        expect(formatAxisTick('en-GB', MIDNIGHT, false)).toBe('20 Jul');
        expect(formatAxisTick('en-GB', MIDNIGHT, false)).not.toMatch(/^\d+\//);
    });

    it('formats a time tick in 24-hour UK time (BST) for en-GB', () => {
        expect(formatAxisTick('en-GB', AFTERNOON, true)).toBe('15:00');
    });

    it('switches to GMT (no offset) for a winter reading', () => {
        // Same 14:00 UTC wall time, but in January the UK is on GMT, so it reads
        // 14:00 rather than 15:00 — Europe/London applies DST per-timestamp.
        const winterAfternoon = Date.UTC(2026, 0, 15, 14, 0) / 1000; // 2026-01-15 14:00 UTC
        expect(formatAxisTick('en-GB', winterAfternoon, true)).toBe('14:00');
    });

    it('respects a non-English locale', () => {
        expect(formatAxisTick('de-DE', MIDNIGHT, false)).not.toBe(formatAxisTick('en-GB', MIDNIGHT, false));
    });

    it('formats the full point readout for the legend', () => {
        const readout = formatPoint('en-GB', AFTERNOON);
        expect(readout).toContain('20 Jul 2026');
        expect(readout).toContain('15:00');
    });

    it('shows time within a day only on the hourly view', () => {
        // Hourly, sub-day tick spacing → time (in BST).
        expect(makeAxisValues('en-GB', true)(null, [AFTERNOON], 0, 0, 3600)).toEqual(['15:00']);
        // Hourly, day-spaced ticks → date.
        expect(makeAxisValues('en-GB', true)(null, [MIDNIGHT], 0, 0, DAY)).toEqual(['20 Jul']);
        // Daily → always a date, even when uPlot offers a sub-day increment.
        expect(makeAxisValues('en-GB', false)(null, [AFTERNOON], 0, 0, 3600)).toEqual(['20 Jul']);
    });

    it('builds a point-value callback that blanks a null cursor', () => {
        const value = makePointValue('en-GB');
        expect(value(null, AFTERNOON)).toContain('15:00');
        expect(value(null, null)).toBe('');
    });

    it('restricts daily ticks to day-or-longer spacings', () => {
        expect(DAY_INCRS[0]).toBe(DAY);
        expect(DAY_INCRS.every((incr) => incr >= DAY)).toBe(true);
    });
});

describe('hover readout time', () => {
    it('shows the date and the home time for hourly slices, in BST in summer', () => {
        expect(makeReadoutTime('en-GB', true)(AFTERNOON)).toBe('20 Jul 2026, 15:00');
    });

    it('shows GMT in winter, whatever timezone the viewer is in', () => {
        const winterAfternoon = Date.UTC(2026, 0, 15, 14, 0) / 1000;
        expect(makeReadoutTime('en-GB', true)(winterAfternoon)).toBe('15 Jan 2026, 14:00');
    });

    it('shows the date alone for daily slices', () => {
        expect(makeReadoutTime('en-GB', false)(MIDNIGHT)).toBe('20 Jul 2026');
        expect(formatDay('en-GB', MIDNIGHT)).toBe('20 Jul 2026');
    });
});
