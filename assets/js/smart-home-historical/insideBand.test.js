import { describe, it, expect } from 'vitest';
import { rollingExtreme, withRollingBand } from './insideBand.js';

describe('rollingExtreme', () => {
    it('takes the lowest within reach either side', () => {
        expect(rollingExtreme([0, 1, 2, 3], [5, 1, 4, 3], 1, Math.min)).toEqual([1, 1, 1, 3]);
    });

    it('takes the highest within reach either side', () => {
        expect(rollingExtreme([0, 1, 2, 3], [5, 1, 4, 3], 1, Math.max)).toEqual([5, 5, 4, 4]);
    });

    it('skips gaps', () => {
        expect(rollingExtreme([0, 1, 2], [null, 7, null], 1, Math.max)).toEqual([7, 7, 7]);
    });

    it('leaves a point with nothing in reach as a gap', () => {
        expect(rollingExtreme([0, 10], [null, 3], 1, Math.max)).toEqual([null, 3]);
    });

    it('handles no points', () => {
        expect(rollingExtreme([], [], 1, Math.max)).toEqual([]);
    });
});

describe('withRollingBand', () => {
    it('widens the inside band of both metrics and keeps the rest', () => {
        const series = {
            x: [0, 3600, 7200],
            temp: { outside: [1, 2, 3], insideMin: [10, 8, 9], insideMax: [11, 12, 10] },
            humidity: { outside: [4, 5, 6], insideMin: [40, 30, 35], insideMax: [50, 60, 45] },
        };

        const result = withRollingBand(series, 7200);

        expect(result.x).toBe(series.x);
        expect(result.temp.outside).toEqual([1, 2, 3]);
        expect(result.temp.insideMin).toEqual([8, 8, 8]);
        expect(result.temp.insideMax).toEqual([12, 12, 12]);
        expect(result.humidity.insideMin).toEqual([30, 30, 30]);
        expect(result.humidity.insideMax).toEqual([60, 60, 60]);
    });
});
