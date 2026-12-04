import { describe, it, expect, vi } from 'vitest';
import SharedFetcher from './SharedFetcher.js';

function deferredFetcher() {
    const pending = [];
    return {
        pending,
        fetch: vi.fn(() => new Promise((resolve, reject) => pending.push({ resolve, reject }))),
        getGeneratedAtUnix: () => 1_700_000_000,
    };
}

describe('SharedFetcher', () => {
    it('gives every caller the same request while it is in flight', async () => {
        const inner = deferredFetcher();
        const shared = new SharedFetcher(inner);

        const first = shared.fetch();
        const second = shared.fetch();
        inner.pending[0].resolve({ indoor: [] });

        expect(first).toBe(second);
        await expect(first).resolves.toEqual({ indoor: [] });
        expect(inner.fetch).toHaveBeenCalledTimes(1);
    });

    it('fetches anew once the last request has settled, even after a failure', async () => {
        const inner = deferredFetcher();
        const shared = new SharedFetcher(inner);

        const failed = shared.fetch();
        inner.pending[0].reject(new Error('Could not connect to API'));
        await expect(failed).rejects.toThrow('Could not connect to API');

        const retried = shared.fetch();
        inner.pending[1].resolve('fresh');
        await expect(retried).resolves.toBe('fresh');
        expect(inner.fetch).toHaveBeenCalledTimes(2);
    });

    it('reports when the origin generated the response', () => {
        expect(new SharedFetcher(deferredFetcher()).getGeneratedAtUnix()).toBe(1_700_000_000);
    });
});
