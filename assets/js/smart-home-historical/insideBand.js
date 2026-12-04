'use strict';

// Shapes the inside readings so the band means the same thing at every zoom: the
// range over a day. Daily buckets already carry a day's lowest and highest; for
// hourly buckets the band is widened to the lowest and highest over the 24 hours
// centred on each hour.

const METRICS = ['temp', 'humidity'];

/**
 * For each point, the lowest (or highest) of `values` within `halfWidth` seconds
 * either side. `x` is sorted, so the reach slides along with the centre. Gaps
 * are skipped; a point with nothing in reach stays a gap.
 *
 * @param {Number[]}        x
 * @param {(Number|null)[]} values
 * @param {Number}          halfWidth
 * @param {function(...Number): Number} pick  Math.min or Math.max.
 * @return {(Number|null)[]}
 */
export function rollingExtreme(x, values, halfWidth, pick) {
    let low = 0;
    let high = 0;

    return x.map((centre) => {
        while (x[low] < centre - halfWidth) {
            low++;
        }
        while (high < x.length && x[high] <= centre + halfWidth) {
            high++;
        }
        const inReach = values.slice(low, high).filter((value) => value !== null);

        return inReach.length === 0 ? null : pick(...inReach);
    });
}

/**
 * Widens the inside band to the range over `windowSecs` centred on each point.
 *
 * @param {{x: Number[], temp: Object, humidity: Object}} series
 * @param {Number} windowSecs
 * @return {{x: Number[], temp: Object, humidity: Object}}
 */
export function withRollingBand(series, windowSecs) {
    const halfWidth = windowSecs / 2;
    const result = { x: series.x };
    for (const metric of METRICS) {
        const cols = series[metric];
        result[metric] = {
            ...cols,
            insideMin: rollingExtreme(series.x, cols.insideMin, halfWidth, Math.min),
            insideMax: rollingExtreme(series.x, cols.insideMax, halfWidth, Math.max),
        };
    }

    return result;
}
