import { describe, it, expect } from 'vitest';
import { ZOOM_SETTINGS } from './zoomSettings.js';

describe('ZOOM_SETTINGS', () => {
    it('is frozen', () => {
        expect(Object.isFrozen(ZOOM_SETTINGS)).toBe(true);
    });

    it('holds the zoom tunables', () => {
        expect(ZOOM_SETTINGS).toEqual({
            bandWindowSecs: 86400,
            rangeDelayMs: 250,
            rangePadSecs: 43200,
            rangeSnapSecs: 3600,
            maxRangeSecs: 366 * 86400,
            dailySliceSecs: 86400,
            minSpanSecs: 21600,
            buttonZoomFactor: 2,
            wheelZoomRate: 0.01,
            minSelectPx: 10,
        });
    });

    it('pads a range by half the band so the band is right at the edges', () => {
        expect(ZOOM_SETTINGS.rangePadSecs).toBe(ZOOM_SETTINGS.bandWindowSecs / 2);
    });
});
