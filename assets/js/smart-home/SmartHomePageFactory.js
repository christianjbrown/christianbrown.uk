'use strict';

import FloorPlan from './FloorPlan.js';
import MetWeatherTable from './MetWeatherTable.js';
import SmartHomePage from './SmartHomePage.js';
import SmartHomeTemperatureTable from './SmartHomeTemperatureTable.js';

/**
 * Builds a SmartHomePage and its object graph: the one place the page's
 * collaborators are put together.
 */
export default class SmartHomePageFactory {
    #document;
    #clock;
    #tableFactory;
    #climateFetcher;
    #weatherFetcher;

    /**
     * @param {Document} document
     * @param {{now: function(): Number}} clock
     * @param {import('./TableFactory.js').default} tableFactory
     * @param {{fetch: function(): Promise<*>, getGeneratedAtUnix: function(): (Number|null)}} climateFetcher
     *        fetches the indoor readings.
     * @param {{fetch: function(): Promise<*>, getGeneratedAtUnix: function(): (Number|null)}} weatherFetcher
     *        fetches the outdoor weather.
     */
    constructor(document, clock, tableFactory, climateFetcher, weatherFetcher) {
        this.#document = document;
        this.#clock = clock;
        this.#tableFactory = tableFactory;
        this.#climateFetcher = climateFetcher;
        this.#weatherFetcher = weatherFetcher;
    }

    /**
     * @param {String} statusSelector
     * @param {String} roomsSelector
     * @param {String} climateTableSelector
     * @param {String} climateUpdateSelector
     * @param {String} weatherTableSelector
     * @param {String} weatherUpdateSelector
     * @param {Object} catalogue  message catalogue
     *
     * @returns {SmartHomePage}
     *
     * @throws {Error} when a selector matches no element
     */
    create(statusSelector, roomsSelector, climateTableSelector, climateUpdateSelector, weatherTableSelector, weatherUpdateSelector, catalogue) {
        const statusDom = this.#find(statusSelector);
        const floorPlan = new FloorPlan(this.#find(roomsSelector), undefined, undefined, undefined, catalogue);
        const climateTable = this.#table(SmartHomeTemperatureTable, climateTableSelector, climateUpdateSelector, this.#climateFetcher, catalogue);
        const weatherTable = this.#table(MetWeatherTable, weatherTableSelector, weatherUpdateSelector, this.#weatherFetcher, catalogue);

        return new SmartHomePage(statusDom, floorPlan, climateTable, weatherTable, catalogue, this.#clock);
    }

    #table(TableClass, tableSelector, updateSelector, dataFetcher, catalogue) {
        const domTable = this.#find(tableSelector);
        const domUpdateTime = this.#find(updateSelector);

        return this.#tableFactory.create(TableClass, domTable, domUpdateTime, dataFetcher, catalogue);
    }

    /**
     * @param {String} selector
     *
     * @return {HTMLElement}
     */
    #find(selector) {
        const found = this.#document.querySelector(selector);
        if (!(found instanceof HTMLElement)) {
            throw new Error('Found no DOM element matching selector "'+selector+'"')
        }

        return found;
    }
}
