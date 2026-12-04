import { describe, it, expect } from 'vitest';
import { spanOf, clampWindow, zoomAround, panBy, zoomAnchor } from './zoomWindow.js';

const BOUNDS = { min: 0, max: 1000 };
const MIN_SPAN = 10;

describe('zoomWindow', () => {
    it('measures a window', () => {
        expect(spanOf({ min: 100, max: 350 })).toBe(250);
    });

    describe('clampWindow', () => {
        it('leaves a window inside the bounds alone', () => {
            expect(clampWindow({ min: 100, max: 200 }, BOUNDS, MIN_SPAN)).toEqual({ min: 100, max: 200 });
        });

        it('stretches a window shorter than the minimum', () => {
            expect(clampWindow({ min: 100, max: 102 }, BOUNDS, MIN_SPAN)).toEqual({ min: 100, max: 110 });
        });

        it('shrinks a window longer than the bounds to the bounds', () => {
            expect(clampWindow({ min: -50, max: 5000 }, BOUNDS, MIN_SPAN)).toEqual(BOUNDS);
        });

        it('slides a window back in from the start', () => {
            expect(clampWindow({ min: -40, max: 60 }, BOUNDS, MIN_SPAN)).toEqual({ min: 0, max: 100 });
        });

        it('slides a window back in from the end', () => {
            expect(clampWindow({ min: 950, max: 1050 }, BOUNDS, MIN_SPAN)).toEqual({ min: 900, max: 1000 });
        });
    });

    describe('zoomAround', () => {
        it('keeps the anchor fixed when zooming in', () => {
            expect(zoomAround({ min: 100, max: 300 }, 200, 0.5, BOUNDS, MIN_SPAN)).toEqual({ min: 150, max: 250 });
        });

        it('zooms out around the anchor', () => {
            expect(zoomAround({ min: 400, max: 500 }, 500, 2, BOUNDS, MIN_SPAN)).toEqual({ min: 300, max: 500 });
        });

        it('stays inside the bounds', () => {
            expect(zoomAround({ min: 100, max: 300 }, 100, 100, BOUNDS, MIN_SPAN)).toEqual(BOUNDS);
        });
    });

    describe('panBy', () => {
        it('slides the window and keeps its length', () => {
            expect(panBy({ min: 100, max: 200 }, 50, BOUNDS, MIN_SPAN)).toEqual({ min: 150, max: 250 });
        });

        it('stops at the bounds', () => {
            expect(panBy({ min: 100, max: 200 }, -500, BOUNDS, MIN_SPAN)).toEqual({ min: 0, max: 100 });
        });
    });

    it('anchors button zooms on the newest edge', () => {
        expect(zoomAnchor({ min: 100, max: 200 })).toBe(200);
    });
});
