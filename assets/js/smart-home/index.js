'use strict';

import uPlot from '../vendor/uPlot.esm.js';
import SmartHomePageFactory from './SmartHomePageFactory.js';
import TableFactory from './TableFactory.js';
import SystemClock from '../Clock.js';
import { smartHomeUrl } from '../apiConfig.js';
import DataFetcher from '../DataFetcher.js';
import SharedFetcher from '../SharedFetcher.js';
import SectionFetcher from '../SectionFetcher.js';
import { CLIMATE_CONTRACT } from './SmartHomeTemperatureTable.js';
import { MET_WEATHER_CONTRACT } from './MetWeatherTable.js';
import ClimateHistoryChart from '../smart-home-historical/ClimateHistoryChart.js';
import ZoomGestures from '../smart-home-historical/ZoomGestures.js';
import HoverReadout from '../smart-home-historical/HoverReadout.js';
import { ZOOM_SETTINGS } from '../smart-home-historical/zoomSettings.js';
import createFirstViewFetcher, { createRangeFetcher } from '../smart-home-historical/historicalFetcher.js';
import RangeLoader from '../smart-home-historical/RangeLoader.js';
import Cookie from '../Cookie.js';
import { applyLocale, setText, setAttr } from '../Locale.js';
import { catalogueFor } from '../i18n/catalogue.js';
import {
    SMART_HOME_TITLE_SELECTOR,
    ROOMS_HEADING_SELECTOR,
    HISTORICAL_HEADING_SELECTOR,
    HOW_IT_WORKS_HEADING_SELECTOR,
    STATUS_LINE_SELECTOR,
    ROOMS_SECTION_SELECTOR,
    HOME_TEMP_TABLE_SELECTOR,
    HOME_TEMP_TABLE_UPDATE_TIME_SELECTOR,
    WEATHER_TABLE_SELECTOR,
    WEATHER_TABLE_UPDATE_TIME_SELECTOR,
} from './index.const.js';
import {
    CHART_SELECTOR,
    STATUS_SELECTOR,
    ZOOM_IN_SELECTOR,
    ZOOM_OUT_SELECTOR,
    RESOLUTION_SELECTOR,
    METRIC_TEMP_SELECTOR,
    METRIC_HUMIDITY_SELECTOR,
} from '../smart-home-historical/index.const.js';

window.addEventListener('load',
    async () => {
        const catalogue = await catalogueFor(applyLocale(new Cookie(document)));

        // Localise the build-time English section headings and image alt text.
        setText(SMART_HOME_TITLE_SELECTOR, catalogue.page.smartHomeTitle);
        setText(ROOMS_HEADING_SELECTOR, catalogue.page.roomsHeading);
        setText(HISTORICAL_HEADING_SELECTOR, catalogue.page.historicalHeading);
        setText(HOW_IT_WORKS_HEADING_SELECTOR, catalogue.page.howItWorksHeading);
        setAttr('.floor-plan__image', 'alt', catalogue.page.floorPlanAlt);
        setAttr('.how-it-works', 'alt', catalogue.page.howItWorksAlt);

        const clock = new SystemClock();
        // One request feeds the indoor table, the weather table and the chart's
        // first view: each reads its own part of the shared response.
        const bundleFetcher = new SharedFetcher(new DataFetcher(smartHomeUrl()));
        const climateFetcher = new SectionFetcher(bundleFetcher, 'indoor', CLIMATE_CONTRACT);
        const weatherFetcher = new SectionFetcher(bundleFetcher, 'weather', MET_WEATHER_CONTRACT, 'weatherRecordedAt');
        const smartHomePageFactory = new SmartHomePageFactory(document, clock, new TableFactory(document, clock, console), climateFetcher, weatherFetcher);
        const smartHomePage = smartHomePageFactory.create(STATUS_LINE_SELECTOR, ROOMS_SECTION_SELECTOR, HOME_TEMP_TABLE_SELECTOR, HOME_TEMP_TABLE_UPDATE_TIME_SELECTOR, WEATHER_TABLE_SELECTOR, WEATHER_TABLE_UPDATE_TIME_SELECTOR, catalogue);

        void smartHomePage.runAll();
        smartHomePage.setupSchedule();

        // The "📜 Historical" section: the climate-history chart, whose first view
        // comes from the shared response and whose other windows it fetches itself.
        const chartEls = {
            chart: document.querySelector(CHART_SELECTOR),
            status: document.querySelector(STATUS_SELECTOR),
            zoomIn: document.querySelector(ZOOM_IN_SELECTOR),
            zoomOut: document.querySelector(ZOOM_OUT_SELECTOR),
            resolution: document.querySelector(RESOLUTION_SELECTOR),
            metricTemp: document.querySelector(METRIC_TEMP_SELECTOR),
            metricHumidity: document.querySelector(METRIC_HUMIDITY_SELECTOR),
        };

        const createGestures = (handlers) => new ZoomGestures(handlers, ZOOM_SETTINGS);
        const historyUrl = smartHomeUrl() + '/history';
        const timers = { 'setTimeout': (fn, ms) => window.setTimeout(fn, ms), 'clearTimeout': (id) => window.clearTimeout(id) };
        const fetchRange = createRangeFetcher(historyUrl);
        const rangeLoader = new RangeLoader(fetchRange, ZOOM_SETTINGS, timers);
        void new ClimateHistoryChart(chartEls, uPlot, createFirstViewFetcher(bundleFetcher), fetchRange, rangeLoader, createGestures, new HoverReadout(document), catalogue, ZOOM_SETTINGS).start();
    }
);
