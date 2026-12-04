'use strict';

import DataFetcher from '../DataFetcher.js';
import SectionFetcher from '../SectionFetcher.js';
import { HISTORICAL_CONTRACT } from './contract.js';

const BUNDLE_HISTORY_KEY = 'history';
const BUNDLE_ROUTE_KEY = 'historyRoute';

/**
 * Builds the function the climate history chart calls to get a fetcher for one
 * route. The page's combined response already carries one route's history, so
 * that route is read from it (sharing the page's request); any other route is
 * fetched from `<historyUrl>/<route>`. Both are validated against the historical contract.
 *
 * @param {{fetch: function(): Promise<Object>, getGeneratedAtUnix: function(): (Number|null)}} bundleFetcher
 * @param {String} historyUrl  the base URL of the history routes.
 *
 * @return {function(String): {fetch: function(): Promise<Array>}}
 */
export default function createHistoricalFetcher(bundleFetcher, historyUrl) {
    const fromBundle = new SectionFetcher(bundleFetcher, BUNDLE_HISTORY_KEY, HISTORICAL_CONTRACT);
    // Which route the combined response carries, once a response has said. Until
    // then a route asks the combined response first; after, only that route does.
    let bundleRoute = null;

    return (route) => ({
        async fetch() {
            if (bundleRoute === null || bundleRoute === route) {
                const bundle = await bundleFetcher.fetch();
                bundleRoute = bundle[BUNDLE_ROUTE_KEY];
                if (bundleRoute === route) {
                    return fromBundle.read(bundle);
                }
            }

            return new DataFetcher(historyUrl + '/' + route, HISTORICAL_CONTRACT).fetch();
        },
    });
}
