'use strict';

import EN_GB from '../i18n/messages.en-GB.js';
import { clampWindow, zoomAround, panBy, zoomAnchor, spanOf } from './zoomWindow.js';
import { formatRangeLabel, describeSlices } from './rangeLabel.js';
import { ZOOM_SETTINGS } from './zoomSettings.js';
import { bucketsToSeries } from './chartData.js';
import { withRollingBand } from './insideBand.js';
import { readChartColors } from './chartColors.js';
import { tempAxisValues, tempSeriesValue, humidityAxisValues, humiditySeriesValue } from './chartFormat.js';
import { makeAxisValues, makePointValue, makeReadoutTime, makeTzDate, DAY_INCRS } from './chartTime.js';
import { mergeHooks } from './mergeHooks.js';

const CHART_HEIGHT = 520;
const FALLBACK_WIDTH = 640;
const LINE_WIDTH = 2;
const DEFAULT_METRIC = 'temp';
const ZOOM_IN = -1;
const ZOOM_OUT = 1;

/**
 * Drives the historical-climate line chart. The first view is the window the
 * page's shared response already carries; after that the visible window zooms
 * and pans freely, and each window the chart settles on is read from the range
 * endpoint, which sends every reading for a short window and the lowest and
 * highest per slice for a long one. One read of the longest range marks how far
 * back there is anything to show. Data finer than a day gets a band spanning a day, so the band means the same at
 * every zoom. Also toggles between temperature and humidity (both arrive in every
 * fetch, so switching only re-draws) and re-renders on theme change and resize.
 *
 * The uPlot constructor, the fetchers, the range loader and the gesture factory
 * are injected so the whole controller is unit-testable without a real canvas.
 */
export default class ClimateHistoryChart {
    #els;
    #uPlotCtor;
    #firstView;
    #fetchRange;
    #rangeLoader;
    #gestures;
    #readout;
    #strings;
    #locale;
    #settings;
    #metric;
    #plot;
    #shown;
    #overview;
    #overviewLoad;
    #window;
    #home;

    /**
     * @param {{chart: HTMLElement, status: HTMLElement, zoomIn: HTMLButtonElement, zoomOut: HTMLButtonElement, resolution: HTMLElement, metricTemp: HTMLButtonElement, metricHumidity: HTMLButtonElement}} els
     * @param {Function} uPlotCtor       the uPlot constructor.
     * @param {{fetch: function(): Promise<Object>}} firstView  the first window, from the page's shared response.
     * @param {function(Number, Number): Promise<Object>} fetchRange  reads [from, to) in Unix seconds.
     * @param {{request: Function}} rangeLoader  fetches the data behind a window.
     * @param {Function} createGestures  zoom handlers to an object with `cursorOptions()` and `hooks()`.
     * @param {{hooks: function(Function, Function): Object}} readout  the hover readout of time and value.
     * @param {Object}   catalogue       a message catalogue (defaults to en-GB).
     * @param {Object}   settings        zoom tunables (defaults to ZOOM_SETTINGS).
     */
    constructor(els, uPlotCtor, firstView, fetchRange, rangeLoader, createGestures, readout, catalogue = EN_GB, settings = ZOOM_SETTINGS) {
        this.#els = els;
        this.#uPlotCtor = uPlotCtor;
        this.#firstView = firstView;
        this.#fetchRange = fetchRange;
        this.#rangeLoader = rangeLoader;
        this.#readout = readout;
        this.#strings = catalogue.climateHistory;
        this.#locale = catalogue.locale;
        this.#settings = settings;
        this.#metric = DEFAULT_METRIC;
        this.#plot = null;
        this.#shown = null;
        this.#overview = null;
        this.#overviewLoad = null;
        this.#window = null;
        this.#home = null;
        this.#gestures = createGestures({
            'zoomTo': (from, to) => { void this.#setWindow({ 'min': from, 'max': to }); },
            'zoomAround': (anchor, factor) => { void this.#zoom(anchor, factor); },
            'pan': (delta) => { void this.#pan(delta); },
            'reset': () => { void this.#setWindow(this.#home); },
        });
    }

    /**
     * Wires the controls and watchers and draws the window the page already has.
     *
     * @return {Promise}
     */
    async start() {
        this.#els.zoomIn.setAttribute('aria-label', this.#strings.zoomInLabel);
        this.#els.zoomOut.setAttribute('aria-label', this.#strings.zoomOutLabel);
        this.#els.zoomIn.setAttribute('title', this.#strings.zoomInLabel);
        this.#els.zoomOut.setAttribute('title', this.#strings.zoomOutLabel);
        this.#els.zoomIn.addEventListener('click', () => { void this.#step(ZOOM_IN); });
        this.#els.zoomOut.addEventListener('click', () => { void this.#step(ZOOM_OUT); });
        this.#els.metricTemp.setAttribute('aria-label', this.#strings.metricToggle.temperature);
        this.#els.metricHumidity.setAttribute('aria-label', this.#strings.metricToggle.humidity);
        this.#els.metricTemp.setAttribute('title', this.#strings.metricTitle.temperature);
        this.#els.metricHumidity.setAttribute('title', this.#strings.metricTitle.humidity);
        this.#els.metricTemp.addEventListener('click', () => { this.#setMetric('temp'); });
        this.#els.metricHumidity.addEventListener('click', () => { this.#setMetric('humidity'); });
        this.#updateMetricControls();
        this.#watchTheme();
        this.#watchResize();
        this.#setStatus(this.#strings.loading);

        let response;
        try {
            response = await this.#firstView.fetch();
        } catch {
            this.#setStatus(this.#strings.error);
            return;
        }
        const first = bucketsToSeries(response.points);
        if (first.x.length === 0) {
            this.#setStatus(this.#strings.error);
            return;
        }
        this.#setStatus('');
        this.#shown = this.#shape({ 'series': first, 'sliceSeconds': response.sliceSeconds });
        this.#home = { 'min': first.x[0], 'max': first.x[first.x.length - 1] };
        this.#showWindow(this.#home);
        // The year overview lands after the first draw; once it does, the
        // window can zoom out further, so the controls are refreshed.
        await this.#loadOverview();
        this.#updateControls();
    }

    // Reads the longest range there is once, ending on the hour after the first
    // view, only to learn how far back the data goes. Resolves whether or not it
    // succeeds.
    #loadOverview() {
        const { rangeSnapSecs, maxRangeSecs } = this.#settings;
        const to = (Math.floor(this.#home.max / rangeSnapSecs) + 1) * rangeSnapSecs;
        this.#overviewLoad ??= this.#fetchRange(to - maxRangeSecs, to).then(
            (response) => { this.#overview = bucketsToSeries(response.points); },
            () => {},
        );

        return this.#overviewLoad;
    }

    // Gives data finer than a day a band spanning a day.
    #shape(shown) {
        if (shown.sliceSeconds >= this.#settings.dailySliceSecs) {
            return shown;
        }

        return { ...shown, 'series': withRollingBand(shown.series, this.#settings.bandWindowSecs) };
    }

    // The span there is data for: what is on screen and the year overview.
    #bounds() {
        const spans = [this.#shown.series, this.#overview]
            .filter((series) => series !== null && series.x.length > 0)
            .map((series) => [series.x[0], series.x[series.x.length - 1]]);

        return { 'min': Math.min(...spans.map(([min]) => min)), 'max': Math.max(...spans.map(([, max]) => max)) };
    }

    async #step(direction) {
        if (this.#shown === null) {
            return;
        }
        await this.#loadOverview();
        const factor = this.#settings.buttonZoomFactor ** direction;
        await this.#zoom(zoomAnchor(this.#window), factor);
    }

    async #zoom(anchor, factor) {
        if (this.#shown === null) {
            return;
        }
        await this.#loadOverview();
        this.#setWindow(zoomAround(this.#window, anchor, factor, this.#bounds(), this.#settings.minSpanSecs));
    }

    async #pan(delta) {
        if (this.#shown === null) {
            return;
        }
        await this.#loadOverview();
        this.#setWindow(panBy(this.#window, delta, this.#bounds(), this.#settings.minSpanSecs));
    }

    // Moves to a window and asks for the data behind it.
    #setWindow(window) {
        if (window === null || this.#shown === null) {
            return;
        }
        this.#showWindow(window);
        this.#rangeLoader.request(this.#window, (response) => { this.#onRange(response); }, () => {});
    }

    // Moves to a window with the data already in hand.
    #showWindow(window) {
        this.#window = clampWindow(window, this.#bounds(), this.#settings.minSpanSecs);
        if (this.#plot === null) {
            this.#draw();
        } else {
            this.#plot.setScale('x', this.#window);
        }
        this.#updateControls();
    }

    #onRange(response) {
        this.#shown = this.#shape({ 'series': bucketsToSeries(response.points), 'sliceSeconds': response.sliceSeconds });
        this.#draw();
        this.#updateControls();
    }

    #updateControls() {
        const bounds = this.#bounds();
        this.#els.zoomIn.disabled = spanOf(this.#window) <= this.#settings.minSpanSecs;
        this.#els.zoomOut.disabled = this.#window.min <= bounds.min && this.#window.max >= bounds.max;
        this.#els.resolution.textContent = formatRangeLabel(this.#locale, this.#window, describeSlices(this.#locale, this.#strings.granularity, this.#shown.sliceSeconds));
    }

    #setStatus(text) {
        this.#els.status.textContent = text;
        this.#els.status.hidden = text === '';
    }

    // Both metrics arrive in every fetch, so a switch only re-draws the series
    // already in hand.
    #setMetric(metric) {
        if (metric === this.#metric) {
            return;
        }
        this.#metric = metric;
        this.#updateMetricControls();
        if (this.#plot) {
            this.#draw();
        }
    }

    #updateMetricControls() {
        this.#els.metricTemp.setAttribute('aria-pressed', String(this.#metric === 'temp'));
        this.#els.metricHumidity.setAttribute('aria-pressed', String(this.#metric === 'humidity'));
    }

    #draw() {
        const series = this.#shown.series;
        const cols = series[this.#metric];
        // Column order matches the series/legend order below: outside, then the
        // inside min/max that form the band.
        const data = [series.x, cols.outside, cols.insideMin, cols.insideMax];
        this.#destroyPlot();
        this.#plot = new this.#uPlotCtor(this.#options(readChartColors()), data, this.#els.chart);
        this.#plot.setScale('x', this.#window);
    }

    // The per-metric labels and y-axis/legend formatters: temperature reads in
    // °C, humidity in %. The colours and the inside min/max band are shared.
    #metricFormat() {
        if (this.#metric === 'humidity') {
            return { labels: this.#strings.humiditySeries, axisValues: humidityAxisValues, seriesValue: humiditySeriesValue };
        }
        return { labels: this.#strings.series, axisValues: tempAxisValues, seriesValue: tempSeriesValue };
    }

    #options(colors) {
        const hourly = this.#shown.sliceSeconds < this.#settings.dailySliceSecs;
        const { labels, axisValues, seriesValue } = this.#metricFormat();
        const timeAxis = {
            'stroke': colors.axis,
            'grid': { 'stroke': colors.grid },
            'ticks': { 'stroke': colors.grid },
            'values': makeAxisValues(this.#locale, hourly),
        };
        // Daily view: pin ticks to whole days (or longer) so a short range never
        // shows sub-day (hour) ticks.
        if (!hourly) {
            timeAxis.incrs = DAY_INCRS;
        }

        return {
            'width': this.#width(),
            'height': CHART_HEIGHT,
            'scales': { 'x': { 'time': true } },
            'tzDate': makeTzDate(this.#uPlotCtor.tzDate),
            'cursor': this.#gestures.cursorOptions(),
            'hooks': mergeHooks(this.#gestures.hooks(), this.#readout.hooks(makeReadoutTime(this.#locale, hourly), seriesValue)),
            'axes': [
                timeAxis,
                { 'stroke': colors.axis, 'grid': { 'stroke': colors.grid }, 'ticks': { 'stroke': colors.grid }, 'values': axisValues },
            ],
            'series': [
                { 'value': makePointValue(this.#locale) },
                { 'label': labels.outside, 'stroke': colors.outside, 'width': LINE_WIDTH, 'value': seriesValue, 'spanGaps': true },
                { 'label': labels.insideMin, 'stroke': colors.inside, 'width': LINE_WIDTH, 'value': seriesValue, 'spanGaps': true },
                { 'label': labels.insideMax, 'stroke': colors.inside, 'width': LINE_WIDTH, 'value': seriesValue, 'spanGaps': true },
            ],
            // Fill the band between inside max (upper, series 3) and inside min
            // (lower, series 2).
            'bands': [
                { 'series': [3, 2], 'fill': colors.insideFill },
            ],
        };
    }

    #width() {
        return this.#els.chart.clientWidth || FALLBACK_WIDTH;
    }

    #destroyPlot() {
        if (this.#plot) {
            this.#plot.destroy();
            this.#plot = null;
        }
    }

    #watchTheme() {
        const observer = new MutationObserver(() => { this.#onThemeChange(); });
        observer.observe(document.documentElement, { 'attributes': true, 'attributeFilter': ['data-theme'] });

        if (typeof window.matchMedia === 'function') {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { this.#onThemeChange(); });
        }
    }

    #onThemeChange() {
        if (this.#plot) {
            this.#draw();
        }
    }

    #watchResize() {
        window.addEventListener('resize', () => { this.#onResize(); });
    }

    #onResize() {
        if (this.#plot) {
            this.#plot.setSize({ 'width': this.#width(), 'height': CHART_HEIGHT });
        }
    }
}
