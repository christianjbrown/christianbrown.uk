import { describe, it, expect } from 'vitest';
import { nearestSeries } from './nearestSeries.js';

// A plot whose y position is ten pixels per unit, counted down from 300.
function plot(data, series = data.map(() => ({}))) {
    return { data, series, valToPos: (value) => 300 - value * 10 };
}

describe('nearestSeries', () => {
    const data = [[100, 200], [5, 6], [10, null], [20, 22]];

    it('picks the series whose point is closest to the pointer', () => {
        expect(nearestSeries(plot(data), 0, 250)).toBe(1);
        expect(nearestSeries(plot(data), 0, 190)).toBe(2);
        expect(nearestSeries(plot(data), 0, 0)).toBe(3);
    });

    it('skips a gap at the hovered index', () => {
        expect(nearestSeries(plot(data), 1, 200)).toBe(1);
    });

    it('skips hidden series', () => {
        const series = [{}, { show: false }, {}, {}];
        expect(nearestSeries(plot(data, series), 0, 250)).toBe(2);
    });

    it('gives null when nothing has a value there', () => {
        expect(nearestSeries(plot([[1], [null], [undefined]]), 0, 100)).toBeNull();
    });
});
