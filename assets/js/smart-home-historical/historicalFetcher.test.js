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

import createFirstViewFetcher, { createRangeFetcher } from './historicalFetcher.js';
import { RANGE_CONTRACT } from './contract.js';

const HISTORY_URL = 'https://api.test/get-smart-home/history';
const POINT = {
    t: 1_784_455_200,
    insideMinTemp: 19.3, insideMaxTemp: 24.1, insideMinHumidity: 41.2, insideMaxHumidity: 58.7,
    outsideMinTemp: 11.8, outsideMaxTemp: 22.6, outsideMinHumidity: 44, outsideMaxHumidity: 89,
};
const RANGE = { sliceSeconds: 3600, points: [POINT] };

beforeEach(() => {
    dataFetcherCtor.mockClear();
    dataFetcherFetch.mockClear();
});

describe('createFirstViewFetcher', () => {
    it('reads the window the shared response carries, without a request of its own', async () => {
        const bundle = { fetch: vi.fn(() => Promise.resolve({ historyRange: RANGE })), getGeneratedAtUnix: () => 1_700_000_000 };

        await expect(createFirstViewFetcher(bundle).fetch()).resolves.toEqual(RANGE);
        expect(bundle.fetch).toHaveBeenCalledTimes(1);
        expect(dataFetcherCtor).not.toHaveBeenCalled();
    });

    it('rejects a window that breaks the range contract', async () => {
        const bundle = { fetch: () => Promise.resolve({ historyRange: { points: [] } }), getGeneratedAtUnix: () => null };

        await expect(createFirstViewFetcher(bundle).fetch()).rejects.toThrow();
    });
});

describe('createRangeFetcher', () => {
    it('reads a window from the range route, validated against the range contract', async () => {
        const fetchRange = createRangeFetcher(HISTORY_URL);

        await expect(fetchRange(1000, 2000)).resolves.toEqual([{ date: '2026-01-01' }]);

        expect(dataFetcherCtor).toHaveBeenCalledWith(HISTORY_URL + '/range/1000/2000', RANGE_CONTRACT);
    });
});
