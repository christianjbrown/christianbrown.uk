'use strict';

// The caption above the chart: the dates on screen and how they are bucketed,
// for example "4 Nov to 4 Dec · hourly". Dates read in the home's own timezone,
// like the axis.

const TIME_ZONE = 'Europe/London';
const MILLIS_PER_SECOND = 1000;

/**
 * @param {String} locale
 * @param {import('./zoomWindow.js').TimeWindow} window
 * @param {String} granularityLabel  the localised "hourly" or "daily".
 * @return {String}
 */
export function formatRangeLabel(locale, window, granularityLabel) {
    const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: TIME_ZONE });
    const range = format.formatRange(new Date(window.min * MILLIS_PER_SECOND), new Date(window.max * MILLIS_PER_SECOND));

    return range + ' · ' + granularityLabel;
}

const MINUTE_SECONDS = 60;
const HOUR_SECONDS = 3600;
const DAY_SECONDS = 86400;
const RAW_SLICES = 0;

/**
 * How the data on screen was read, in words: every reading, hourly, daily, or
 * per a slice of some other length ("per 3 hours").
 *
 * @param {String} locale
 * @param {{raw: String, hourly: String, daily: String, perSlice: String}} words  the catalogue's granularity block.
 * @param {Number} sliceSeconds  0 for every reading, otherwise each slice's length.
 * @return {String}
 */
export function describeSlices(locale, words, sliceSeconds) {
    if (sliceSeconds === RAW_SLICES) {
        return words.raw;
    }
    if (sliceSeconds === HOUR_SECONDS) {
        return words.hourly;
    }
    if (sliceSeconds === DAY_SECONDS) {
        return words.daily;
    }

    return words.perSlice.replace('{size}', formatSliceLength(locale, sliceSeconds));
}

// "3 hours", "30 minutes" or "2 days", in the visitor's language.
function formatSliceLength(locale, sliceSeconds) {
    const [unit, size] = sliceSeconds % DAY_SECONDS === 0
        ? ['day', sliceSeconds / DAY_SECONDS]
        : sliceSeconds % HOUR_SECONDS === 0
            ? ['hour', sliceSeconds / HOUR_SECONDS]
            : ['minute', sliceSeconds / MINUTE_SECONDS];

    return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(size);
}
