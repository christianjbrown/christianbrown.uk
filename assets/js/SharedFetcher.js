'use strict';

/**
 * Lets several readers share one fetch: while a request is in flight, every
 * caller gets the same promise, so the page's indoor, weather and chart parts
 * all come from the one response. The next call after it settles fetches anew.
 */
export default class SharedFetcher {
    #dataFetcher;
    #inFlight = null;

    /**
     * @param {{fetch: function(): Promise<*>, getGeneratedAtUnix: function(): (Number|null)}} dataFetcher
     */
    constructor(dataFetcher) {
        this.#dataFetcher = dataFetcher;
    }

    /**
     * @return {Promise<*>} the response data, shared with any caller already waiting on it.
     */
    fetch() {
        if (this.#inFlight === null) {
            this.#inFlight = this.#dataFetcher.fetch().finally(() => {
                this.#inFlight = null;
            });
        }

        return this.#inFlight;
    }

    /**
     * @return {Number|null} when the origin generated the last successful response.
     */
    getGeneratedAtUnix() {
        return this.#dataFetcher.getGeneratedAtUnix();
    }
}
