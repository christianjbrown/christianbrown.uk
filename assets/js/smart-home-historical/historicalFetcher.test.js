import { describe, it, expect, vi, beforeEach } from 'vitest';

const { dataFetcherCtor, dataFetcherFetch } = vi.hoisted(() => ({
    dataFetcherCtor: vi.fn(),
    dataFetcherFetch: vi.fn(() => Promise.resolve([{ date: '2026-01-01' }])),
}));

vi.mock('../DataFetcher.js', () => ({
    default: class {
        constructor(...args) {
            dataFetcherCtor(...args);
        }

        fetch() {
            return dataFetcherFetch();
        }
    },
}));

import createHistoricalFetcher, { createRangeFetcher } from './historicalFetcher.js';
import { HISTORICAL_CONTRACT, RANGE_CONTRACT } from './contract.js';

const HISTORY_URL = 'https://api.test/get-smart-home/history';
const BUCKET = {
    date: '2026-07-19', hour: 9,
    insideMaxTemp: 24.1, insideMinTemp: 19.3, insideMinHumidity: 41.2, insideMaxHumidity: 58.7,
    outsideMaxTemp: 22.6, outsideMinTemp: 11.8, outsideMinHumidity: 44, outsideMaxHumidity: 89,
};

function bundleFetcher() {
    return {
        fetch: vi.fn(() => Promise.resolve({ historyRoute: 'hourly-1-month', history: [BUCKET] })),
        getGeneratedAtUnix: () => 1_700_000_000,
    };
}

beforeEach(() => {
    dataFetcherCtor.mockClear();
    dataFetcherFetch.mockClear();
});

describe('createHistoricalFetcher', () => {
    it('reads the route the shared response carries from it', async () => {
        const bundle = bundleFetcher();
        const fetcherFor = createHistoricalFetcher(bundle, HISTORY_URL);

        await expect(fetcherFor('hourly-1-month').fetch()).resolves.toEqual([BUCKET]);
        expect(bundle.fetch).toHaveBeenCalledTimes(1);
        expect(dataFetcherCtor).not.toHaveBeenCalled();
    });

    it('fetches any other route from the history URL, once it knows which route the response carries', async () => {
        const bundle = bundleFetcher();
        const fetcherFor = createHistoricalFetcher(bundle, HISTORY_URL);

        await expect(fetcherFor('daily-1-month').fetch()).resolves.toEqual([{ date: '2026-01-01' }]);
        await fetcherFor('daily-3-month').fetch();

        expect(bundle.fetch).toHaveBeenCalledTimes(1);
        expect(dataFetcherCtor).toHaveBeenNthCalledWith(1, HISTORY_URL + '/daily-1-month', HISTORICAL_CONTRACT);
        expect(dataFetcherCtor).toHaveBeenNthCalledWith(2, HISTORY_URL + '/daily-3-month', HISTORICAL_CONTRACT);
    });

    it('goes back to the shared response for its own route', async () => {
        const bundle = bundleFetcher();
        const fetcherFor = createHistoricalFetcher(bundle, HISTORY_URL);

        await fetcherFor('daily-1-month').fetch();
        await expect(fetcherFor('hourly-1-month').fetch()).resolves.toEqual([BUCKET]);

        expect(bundle.fetch).toHaveBeenCalledTimes(2);
    });
});

describe('createRangeFetcher', () => {
    it('reads a window from the range route, validated against the range contract', async () => {
        const fetchRange = createRangeFetcher(HISTORY_URL);

        await expect(fetchRange(1000, 2000)).resolves.toEqual([{ date: '2026-01-01' }]);

        expect(dataFetcherCtor).toHaveBeenCalledWith(HISTORY_URL + '/range/1000/2000', RANGE_CONTRACT);
    });
});
