'use strict';

import DataFetcher from '../DataFetcher.js';
import SectionFetcher from '../SectionFetcher.js';
import { RANGE_CONTRACT } from './contract.js';

const BUNDLE_RANGE_KEY = 'historyRange';

/**
 * The chart's first window, read from the page's combined response (sharing its
 * request) and validated against the range contract.
 *
 * @param {{fetch: function(): Promise<Object>, getGeneratedAtUnix: function(): (Number|null)}} bundleFetcher
 *
 * @return {{fetch: function(): Promise<{sliceSeconds: Number, points: Array}>}}
 */
export default function createFirstViewFetcher(bundleFetcher) {
    return new SectionFetcher(bundleFetcher, BUNDLE_RANGE_KEY, RANGE_CONTRACT);
}

/**
 * Builds the function the climate history chart calls to read any window:
 * `<historyUrl>/range/<from>/<to>`, validated against the range contract.
 *
 * @param {String} historyUrl  the base URL of the history routes.
 *
 * @return {function(Number, Number): Promise<{sliceSeconds: Number, points: Array}>}
 */
export function createRangeFetcher(historyUrl) {
    return (from, to) => new DataFetcher(historyUrl + '/range/' + from + '/' + to, RANGE_CONTRACT).fetch();
}
