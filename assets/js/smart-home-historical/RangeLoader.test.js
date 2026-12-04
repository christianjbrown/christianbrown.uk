import { describe, it, expect, vi } from 'vitest';
import RangeLoader from './RangeLoader.js';

const SETTINGS = { rangeDelayMs: 250, rangePadSecs: 1000, rangeSnapSecs: 3600, maxRangeSecs: 100_000 };

function fakeTimers() {
    let next = 1;
    const pending = new Map();
    return {
        setTimeout: vi.fn((fn, ms) => { const id = next++; pending.set(id, { fn, ms }); return id; }),
        clearTimeout: vi.fn((id) => { pending.delete(id); }),
        fire() { const [id, { fn }] = [...pending][0]; pending.delete(id); fn(); },
        count: () => pending.size,
    };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup(fetchRange = vi.fn(() => Promise.resolve({ sliceSeconds: 0, points: [] }))) {
    const timers = fakeTimers();
    const loader = new RangeLoader(fetchRange, SETTINGS, timers);
    return { timers, loader, fetchRange, onLoaded: vi.fn(), onFailed: vi.fn() };
}

describe('RangeLoader', () => {
    it('waits for the window to settle, then pads and snaps to the hour', async () => {
        const { timers, loader, fetchRange, onLoaded, onFailed } = setup();

        loader.request({ min: 10_000, max: 20_000 }, onLoaded, onFailed);

        expect(timers.setTimeout).toHaveBeenCalledWith(expect.any(Function), 250);
        expect(fetchRange).not.toHaveBeenCalled();
        timers.fire();
        await flush();

        // floor(9000 / 3600) * 3600 = 7200, ceil(21000 / 3600) * 3600 = 21600
        expect(fetchRange).toHaveBeenCalledWith(7200, 21_600);
        expect(onLoaded).toHaveBeenCalledWith({ sliceSeconds: 0, points: [] });
        expect(onFailed).not.toHaveBeenCalled();
    });

    it('restarts the wait when the window changes again', async () => {
        const { timers, loader, fetchRange, onLoaded, onFailed } = setup();

        loader.request({ min: 10_000, max: 20_000 }, onLoaded, onFailed);
        loader.request({ min: 50_000, max: 60_000 }, onLoaded, onFailed);

        expect(timers.clearTimeout).toHaveBeenCalledTimes(1);
        expect(timers.count()).toBe(1);
        timers.fire();
        await flush();
        expect(fetchRange).toHaveBeenCalledTimes(1);
        expect(fetchRange).toHaveBeenCalledWith(46_800, 61_200);
    });

    it('caps the range at the longest the endpoint reads', async () => {
        const { timers, loader, fetchRange, onLoaded, onFailed } = setup();

        loader.request({ min: 0, max: 1_000_000 }, onLoaded, onFailed);
        timers.fire();
        await flush();

        const to = Math.ceil(1_001_000 / 3600) * 3600;
        expect(fetchRange).toHaveBeenCalledWith(to - 100_000, to);
    });

    it('serves a repeated window from the cache', async () => {
        const { timers, loader, fetchRange, onLoaded, onFailed } = setup();

        loader.request({ min: 10_000, max: 20_000 }, onLoaded, onFailed);
        timers.fire();
        await flush();
        loader.request({ min: 10_100, max: 20_100 }, onLoaded, onFailed);
        timers.fire();
        await flush();

        expect(fetchRange).toHaveBeenCalledTimes(1);
        expect(onLoaded).toHaveBeenCalledTimes(2);
    });

    it('drops a failed request from the cache and reports it', async () => {
        const fetchRange = vi.fn()
            .mockRejectedValueOnce(new Error('boom'))
            .mockResolvedValueOnce({ sliceSeconds: 0, points: [] });
        const { timers, loader, onLoaded, onFailed } = setup(fetchRange);

        loader.request({ min: 10_000, max: 20_000 }, onLoaded, onFailed);
        timers.fire();
        await flush();
        expect(onFailed).toHaveBeenCalledTimes(1);
        expect(onLoaded).not.toHaveBeenCalled();

        loader.request({ min: 10_000, max: 20_000 }, onLoaded, onFailed);
        timers.fire();
        await flush();
        expect(fetchRange).toHaveBeenCalledTimes(2);
        expect(onLoaded).toHaveBeenCalledTimes(1);
    });

    it('ignores an older request that answers late', async () => {
        const resolvers = [];
        const fetchRange = vi.fn(() => new Promise((resolve) => { resolvers.push(resolve); }));
        const { timers, loader, onLoaded, onFailed } = setup(fetchRange);
        const older = { onLoaded: vi.fn(), onFailed: vi.fn() };

        loader.request({ min: 10_000, max: 20_000 }, older.onLoaded, older.onFailed);
        timers.fire();
        loader.request({ min: 50_000, max: 60_000 }, onLoaded, onFailed);
        timers.fire();
        resolvers[0]({ sliceSeconds: 1, points: [] });
        resolvers[1]({ sliceSeconds: 2, points: [] });
        await flush();

        expect(older.onLoaded).not.toHaveBeenCalled();
        expect(onLoaded).toHaveBeenCalledWith({ sliceSeconds: 2, points: [] });
    });

    it('does not report an older request that fails late', async () => {
        const rejecters = [];
        const fetchRange = vi.fn(() => new Promise((_, reject) => { rejecters.push(reject); }));
        const { timers, loader, onLoaded, onFailed } = setup(fetchRange);
        const older = { onLoaded: vi.fn(), onFailed: vi.fn() };

        loader.request({ min: 10_000, max: 20_000 }, older.onLoaded, older.onFailed);
        timers.fire();
        loader.request({ min: 50_000, max: 60_000 }, onLoaded, onFailed);
        timers.fire();
        rejecters[0](new Error('late'));
        await flush();

        expect(older.onFailed).not.toHaveBeenCalled();
        expect(onFailed).not.toHaveBeenCalled();
    });
});
