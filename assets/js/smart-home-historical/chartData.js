'use strict';

// Turns the range endpoint's points into the column-oriented arrays uPlot
// expects. Each point carries its Unix time `t`; the eight metric fields are
// always present but may be null for a side that reported nothing there. We
// build both a temperature and a humidity trio (each: an outside line plus an
// inside min/max band); the chart plots one metric at a time. Each side mirrors
// the temperature choice of using the *max* outside field. A null becomes a gap
// in the line.

/**
 * @param {*} value
 * @return {Number|null} the value, or null when absent (a line gap).
 */
function orNull(value) {
    return typeof value === 'number' ? value : null;
}

/**
 * One metric's three columns: an outside line and the inside min/max that form
 * the band.
 *
 * @typedef {{outside: Array, insideMin: Array, insideMax: Array}} MetricColumns
 */

/**
 * @param {Object[]} buckets  the range response's points, earliest first.
 * @return {{x: Number[], temp: MetricColumns, humidity: MetricColumns}}
 */
export function bucketsToSeries(buckets) {
    const x = [];
    const temp = { outside: [], insideMin: [], insideMax: [] };
    const humidity = { outside: [], insideMin: [], insideMax: [] };

    for (const bucket of buckets) {
        x.push(bucket.t);
        temp.outside.push(orNull(bucket.outsideMaxTemp));
        temp.insideMin.push(orNull(bucket.insideMinTemp));
        temp.insideMax.push(orNull(bucket.insideMaxTemp));
        humidity.outside.push(orNull(bucket.outsideMaxHumidity));
        humidity.insideMin.push(orNull(bucket.insideMinHumidity));
        humidity.insideMax.push(orNull(bucket.insideMaxHumidity));
    }

    return { x, temp, humidity };
}
