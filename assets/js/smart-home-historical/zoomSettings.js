'use strict';

const HOUR_SECONDS = 3600;
const DAY_SECONDS = 86400;

// How the climate history chart zooms. Tunables, kept together so the chart is
// handed one settings object rather than reaching for loose numbers.
export const ZOOM_SETTINGS = Object.freeze({
    // On the hourly view the inside band spans this long around each hour, so it
    // means a day's range at every zoom.
    bandWindowSecs: 24 * HOUR_SECONDS,
    // How long the window has to stay still before its data is fetched.
    rangeDelayMs: 250,
    // A range request reaches this far either side of the window, so a band that
    // spans a day is right at both edges.
    rangePadSecs: 12 * HOUR_SECONDS,
    // Range requests start and end on whole hours, as the endpoint asks.
    rangeSnapSecs: HOUR_SECONDS,
    // The longest range the endpoint reads.
    maxRangeSecs: 366 * DAY_SECONDS,
    // Data in slices shorter than this gets the band that spans a day.
    dailySliceSecs: DAY_SECONDS,
    // The shortest window anyone can zoom into.
    minSpanSecs: 6 * HOUR_SECONDS,
    // How much one press of the zoom buttons halves or doubles the window by.
    buttonZoomFactor: 2,
    // How strongly a pinch or ctrl/cmd + scroll zooms, per pixel of scroll.
    wheelZoomRate: 0.01,
    // A drag shorter than this many pixels is a click, not a range to zoom to.
    minSelectPx: 10,
});
