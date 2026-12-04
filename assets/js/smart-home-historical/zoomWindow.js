'use strict';

// Pure maths for the chart's visible time window. A window is `{min, max}` in
// Unix seconds; `bounds` is the span the loaded data covers, and no window ever
// leaves it or gets shorter than `minSpan`.

/**
 * @typedef {{min: Number, max: Number}} TimeWindow
 */

/**
 * @param {TimeWindow} window
 * @return {Number} its length in seconds.
 */
export function spanOf(window) {
    return window.max - window.min;
}

/**
 * Fits a window inside the bounds: no shorter than `minSpan`, no longer than the
 * bounds, and slid back inside them if it hangs over either end.
 *
 * @param {TimeWindow} window
 * @param {TimeWindow} bounds
 * @param {Number}     minSpan
 * @return {TimeWindow}
 */
export function clampWindow(window, bounds, minSpan) {
    const span = Math.min(Math.max(spanOf(window), minSpan), spanOf(bounds));
    const min = Math.min(Math.max(window.min, bounds.min), bounds.max - span);

    return { min, max: min + span };
}

/**
 * Scales a window around an anchor time, which stays where it is on screen. A
 * factor below 1 zooms in, above 1 zooms out.
 *
 * @param {TimeWindow} window
 * @param {Number}     anchor   Unix seconds.
 * @param {Number}     factor
 * @param {TimeWindow} bounds
 * @param {Number}     minSpan
 * @return {TimeWindow}
 */
export function zoomAround(window, anchor, factor, bounds, minSpan) {
    return clampWindow({
        min: anchor - (anchor - window.min) * factor,
        max: anchor + (window.max - anchor) * factor,
    }, bounds, minSpan);
}

/**
 * Slides a window along by `delta` seconds, keeping its length.
 *
 * @param {TimeWindow} window
 * @param {Number}     delta
 * @param {TimeWindow} bounds
 * @param {Number}     minSpan
 * @return {TimeWindow}
 */
export function panBy(window, delta, bounds, minSpan) {
    return clampWindow({ min: window.min + delta, max: window.max + delta }, bounds, minSpan);
}

/**
 * Where a button zoom holds still: the window's newer edge, so zooming in leans
 * towards the most recent readings rather than the middle.
 *
 * @param {TimeWindow} window
 * @return {Number}
 */
export function zoomAnchor(window) {
    return window.max;
}
