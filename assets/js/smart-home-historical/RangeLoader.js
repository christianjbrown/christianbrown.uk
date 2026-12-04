'use strict';

/**
 * Turns the chart's window changes into range requests. A burst of changes (a
 * pinch, a sideways scroll) waits until it settles, so only the window that ends
 * up on screen is fetched. The request is padded so a band that spans a day is
 * right at both edges, snapped out to whole hours so the same view always asks
 * for the same path (which the CDN caches), and remembered so going back is
 * instant. Only the latest request is handed on; an older one that answers late
 * is dropped.
 */
export default class RangeLoader {
    #fetchRange;
    #settings;
    #timers;
    #cache;
    #pending;
    #latestKey;

    /**
     * @param {function(Number, Number): Promise<Object>} fetchRange  reads [from, to) in Unix seconds.
     * @param {{rangeDelayMs: Number, rangePadSecs: Number, rangeSnapSecs: Number, maxRangeSecs: Number}} settings
     * @param {{setTimeout: Function, clearTimeout: Function}} timers
     */
    constructor(fetchRange, settings, timers) {
        this.#fetchRange = fetchRange;
        this.#settings = settings;
        this.#timers = timers;
        this.#cache = new Map();
        this.#pending = null;
        this.#latestKey = null;
    }

    /**
     * Asks for the data behind a window once the window stops changing.
     *
     * @param {{min: Number, max: Number}} window
     * @param {function(Object): void} onLoaded  called with the response.
     * @param {function(): void} onFailed        called if the request fails.
     */
    request(window, onLoaded, onFailed) {
        if (this.#pending !== null) {
            this.#timers.clearTimeout(this.#pending);
        }
        this.#pending = this.#timers.setTimeout(() => {
            this.#pending = null;
            void this.#load(window, onLoaded, onFailed);
        }, this.#settings.rangeDelayMs);
    }

    async #load(window, onLoaded, onFailed) {
        const { from, to } = this.#padded(window);
        const key = from + '/' + to;
        this.#latestKey = key;
        if (!this.#cache.has(key)) {
            this.#cache.set(key, this.#fetchRange(from, to));
        }

        let response;
        try {
            response = await this.#cache.get(key);
        } catch {
            this.#cache.delete(key);
            if (key === this.#latestKey) {
                onFailed();
            }
            return;
        }

        if (key === this.#latestKey) {
            onLoaded(response);
        }
    }

    // The window plus the padding, snapped out to whole hours and kept within
    // the longest range the endpoint reads.
    #padded(window) {
        const { rangePadSecs, rangeSnapSecs, maxRangeSecs } = this.#settings;
        const to = Math.ceil((window.max + rangePadSecs) / rangeSnapSecs) * rangeSnapSecs;
        const from = Math.max(
            Math.floor((window.min - rangePadSecs) / rangeSnapSecs) * rangeSnapSecs,
            to - maxRangeSecs,
        );

        return { from, to };
    }
}
