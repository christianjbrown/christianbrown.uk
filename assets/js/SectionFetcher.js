'use strict';

import JsonPayloadContractValidator from './JsonPayloadContractValidator.js';

/**
 * Reads one part of a combined response, so a table can be handed a fetcher
 * for just its own data. The part is validated against its contract, and a part
 * that is missing or null is an error, as a failed request would be.
 */
export default class SectionFetcher {
    #fetcher;
    #key;
    #contract;
    #timestampKey;
    #generatedAtUnix = null;

    /**
     * @param {{fetch: function(): Promise<Object>, getGeneratedAtUnix: function(): (Number|null)}} fetcher
     *        fetches the combined response.
     * @param {String}      key           the part of the response this reads.
     * @param {Object}      contract      the contract the part must meet; one with no `type` is not checked.
     * @param {String|null} timestampKey  a key in the response holding when this part was
     *        generated, when that differs from when the response was; null to use the response's.
     */
    constructor(fetcher, key, contract = {}, timestampKey = null) {
        this.#fetcher = fetcher;
        this.#key = key;
        this.#contract = contract;
        this.#timestampKey = timestampKey;
    }

    /**
     * @return {Promise<*>} the part, from a fresh combined response.
     *
     * @throws Error when the request fails, the response has no such part, or it does not meet its contract.
     */
    async fetch() {
        return this.read(await this.#fetcher.fetch());
    }

    /**
     * Reads the part out of a combined response already in hand.
     *
     * @param {Object} response
     *
     * @return {Promise<*>} the part.
     *
     * @throws Error when the response has no such part, or it does not meet its contract.
     */
    async read(response) {
        const section = response[this.#key];
        if (section === null || section === undefined) {
            throw new Error('Fetched data okay, but it has no ' + this.#key + ' yet');
        }

        if (this.#contract.type) {
            await new JsonPayloadContractValidator().validateValue(section, this.#contract, this.#key);
        }

        this.#generatedAtUnix = this.#timestampKey === null
            ? this.#fetcher.getGeneratedAtUnix()
            : response[this.#timestampKey];

        return section;
    }

    /**
     * @return {Number|null} when this part was generated, as of the last successful fetch.
     */
    getGeneratedAtUnix() {
        return this.#generatedAtUnix;
    }
}
