import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import ClimateHistoryChart from './ClimateHistoryChart.js';
import { ZOOM_SETTINGS } from './zoomSettings.js';

const HOUR = 3600;
const DAY = 86400;
const HOURS_IN_BUNDLE = 48;
const BUNDLE_START = Date.UTC(2026, 6, 19) / 1000;
const BUNDLE_END = BUNDLE_START + (HOURS_IN_BUNDLE - 1) * HOUR;
const OVERVIEW_START = Date.UTC(2026, 6, 1) / 1000;

// 48 hourly buckets over 19 and 20 July: temperatures climb with the hour so the
// rolling band is easy to predict.
const HOURLY = Array.from({ length: HOURS_IN_BUNDLE }, (_, i) => ({
    date: i < 24 ? '2026-07-19' : '2026-07-20',
    hour: i % 24,
    insideMinTemp: 10 + i, insideMaxTemp: 20 + i, outsideMaxTemp: 15,
    insideMinHumidity: 30 + i, insideMaxHumidity: 50 + i, outsideMaxHumidity: i === 0 ? null : 70,
}));

const DAILY = [
    { date: '2026-07-01', insideMinTemp: 1, insideMaxTemp: 2, outsideMaxTemp: 3, insideMinHumidity: 4, insideMaxHumidity: 5, outsideMaxHumidity: 6 },
    { date: '2026-07-20', insideMinTemp: 1, insideMaxTemp: 2, outsideMaxTemp: 3, insideMinHumidity: 4, insideMaxHumidity: 5, outsideMaxHumidity: 6 },
];

const COLOR_VARS = {
    '--cc-inside': '#75923c',
    '--cc-inside-fill': 'rgba(117,146,60,.18)',
    '--cc-outside': '#555',
    '--cc-grid': '#aaa',
    '--cc-axis': '#aaa',
    '--cc-text': '#222',
};

const CURSOR = { drag: { x: true } };
const GESTURE_READY = () => {};
const HOOKS = { ready: [GESTURE_READY] };
const READOUT_READY = () => {};
const READOUT_CURSOR = () => {};

function fakeReadout() {
    return { hooks: vi.fn(() => ({ ready: [READOUT_READY], setCursor: [READOUT_CURSOR] })) };
}

let themeObserverCb;
let mediaChangeCb;

function fakeUplot() {
    const instances = [];
    function FakeUplot(opts, data, target) {
        this.opts = opts;
        this.data = data;
        this.target = target;
        this.destroy = vi.fn();
        this.setSize = vi.fn();
        this.setScale = vi.fn();
        instances.push(this);
    }
    FakeUplot.instances = instances;
    FakeUplot.tzDate = (date) => date;
    return FakeUplot;
}

// The two data sources: the first view from the page's shared response, and
// range reads, here only the year overview for bounds. A missing key rejects.
const FIRST = 'first';
const OVERVIEW = 'overview';
const OVERVIEW_SLICE = 12 * HOUR;

function toPoints(rows) {
    return rows.map((row) => {
        const [year, month, day] = row.date.split('-').map(Number);
        return { ...row, t: Date.UTC(year, month - 1, day, row.hour ?? 0) / 1000 };
    });
}

function sources(routes = { [FIRST]: HOURLY, [OVERVIEW]: DAILY }) {
    const asked = [];
    const answer = (key, sliceSeconds) => {
        asked.push(key);
        return key in routes
            ? Promise.resolve({ sliceSeconds, points: toPoints(routes[key]) })
            : Promise.reject(new Error('boom'));
    };
    return {
        asked,
        firstView: { fetch: () => answer(FIRST, HOUR) },
        fetchRange: vi.fn(() => answer(OVERVIEW, OVERVIEW_SLICE)),
    };
}

function fakeRangeLoader() {
    return { request: vi.fn() };
}

function fakeGestures() {
    const create = vi.fn((handlers) => {
        create.handlers = handlers;
        return { cursorOptions: () => CURSOR, hooks: () => HOOKS };
    });
    return create;
}

function makeEls() {
    const chart = document.createElement('div');
    const status = document.createElement('p');
    const zoomIn = document.createElement('button');
    const zoomOut = document.createElement('button');
    const resolution = document.createElement('span');
    const metricTemp = document.createElement('button');
    const metricHumidity = document.createElement('button');
    document.body.append(chart, status, zoomIn, zoomOut, resolution, metricTemp, metricHumidity);
    return { chart, status, zoomIn, zoomOut, resolution, metricTemp, metricHumidity };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

// Builds a chart with fakes for everything injected; `start()` is left to the test.
function build({ routes, catalogue, settings } = {}) {
    const els = makeEls();
    const uPlot = fakeUplot();
    const fetcher = sources(routes);
    const loader = fakeRangeLoader();
    const gestures = fakeGestures();
    const readout = fakeReadout();
    const chart = catalogue === undefined
        ? new ClimateHistoryChart(els, uPlot, fetcher.firstView, fetcher.fetchRange, loader, gestures, readout)
        : new ClimateHistoryChart(els, uPlot, fetcher.firstView, fetcher.fetchRange, loader, gestures, readout, catalogue, settings);
    return { els, uPlot, fetcher, loader, gestures, readout, chart };
}

async function started(options) {
    const built = build(options);
    await built.chart.start();
    return built;
}

beforeEach(() => {
    document.body.innerHTML = '';
    Object.entries(COLOR_VARS).forEach(([prop, value]) => document.documentElement.style.setProperty(prop, value));

    themeObserverCb = null;
    vi.stubGlobal('MutationObserver', class {
        constructor(cb) {
            themeObserverCb = cb;
        }

        observe() {}

        disconnect() {}
    });

    mediaChangeCb = null;
    window.matchMedia = () => ({ matches: false, addEventListener: (event, cb) => { mediaChangeCb = cb; } });
});

afterEach(() => {
    vi.unstubAllGlobals();
    Object.keys(COLOR_VARS).forEach((prop) => document.documentElement.style.removeProperty(prop));
    delete window.matchMedia;
});

describe('ClimateHistoryChart', () => {
    describe('first view', () => {
        it('draws the bundle window coloured from the CSS tokens and reads the longest range for bounds', async () => {
            const { els, uPlot, fetcher, readout } = await started();

            expect(fetcher.asked).toEqual([FIRST, OVERVIEW]);
            const overviewEnd = BUNDLE_END + HOUR;
            expect(fetcher.fetchRange).toHaveBeenCalledWith(overviewEnd - ZOOM_SETTINGS.maxRangeSecs, overviewEnd);
            expect(uPlot.instances).toHaveLength(1);

            const plot = uPlot.instances[0];
            expect(plot.target).toBe(els.chart);
            expect(plot.opts.height).toBe(520);
            expect(plot.opts.cursor).toBe(CURSOR);
            expect(plot.opts.tzDate(BUNDLE_START)).toEqual(new Date(BUNDLE_START * 1000));
            expect(plot.opts.hooks).toEqual({ ready: [GESTURE_READY, READOUT_READY], setCursor: [READOUT_CURSOR] });
            const [formatTime, formatValue] = readout.hooks.mock.calls[0];
            // 19 July 00:00 UTC is 01:00 BST at home.
            expect(formatTime(BUNDLE_START)).toBe('19 Jul 2026, 01:00');
            expect(formatValue({}, 18)).toBe('18.00°C');
            expect(plot.opts.series[1].stroke).toBe('#555');
            expect(plot.opts.series[2].stroke).toBe('#75923c');
            expect(plot.opts.series[1].label).toBe('Outside temperature');
            expect(plot.opts.bands[0]).toEqual({ series: [3, 2], fill: 'rgba(117,146,60,.18)' });
            expect(plot.opts.axes[0].values).toBeTypeOf('function');
            expect(plot.opts.series[0].value).toBeTypeOf('function');
            expect(plot.opts.axes[0].incrs).toBeUndefined();
            expect(plot.opts.series[1].value({}, 18)).toBe('18.00°C');
            expect(plot.setScale).toHaveBeenCalledWith('x', { min: BUNDLE_START, max: BUNDLE_END });

            expect(els.status.hidden).toBe(true);
            expect(els.resolution.textContent).toContain('· hourly');
            expect(els.zoomIn.disabled).toBe(false);
            // The year of daily data reaches back before the first view, so there is more to zoom out to.
            expect(els.zoomOut.disabled).toBe(false);
        });

        it('widens the inside band to a day around each hour', async () => {
            const { uPlot } = await started();

            const [x, outside, insideMin, insideMax] = uPlot.instances[0].data;
            expect(x).toHaveLength(HOURS_IN_BUNDLE);
            expect(outside[0]).toBe(15);
            // Twelve hours either side: the first hour reaches forward only.
            expect(insideMin[0]).toBe(10);
            expect(insideMax[0]).toBe(32);
            expect(insideMin.at(-1)).toBe(10 + 35);
            expect(insideMax.at(-1)).toBe(20 + 47);
        });

        it('localises the controls from the catalogue and the default locale is en-GB', async () => {
            const { els } = await started();

            expect(els.zoomIn.getAttribute('aria-label')).toBeTruthy();
            expect(els.zoomIn.getAttribute('title')).toBe(els.zoomIn.getAttribute('aria-label'));
            expect(els.zoomOut.getAttribute('aria-label')).toBeTruthy();
            expect(els.metricTemp.getAttribute('aria-pressed')).toBe('true');
            expect(els.metricHumidity.getAttribute('aria-pressed')).toBe('false');
            expect(els.metricTemp.getAttribute('aria-label')).toBe('Show temperature');
            expect(els.metricHumidity.getAttribute('aria-label')).toBe('Show humidity');
            expect(els.metricTemp.getAttribute('title')).toBe('Temperature');
            expect(els.metricHumidity.getAttribute('title')).toBe('Humidity');
        });

        it('uses the provided catalogue and settings', async () => {
            const catalogue = {
                locale: 'de-DE',
                climateHistory: {
                    loading: 'Wird geladen …',
                    error: 'Fehler.',
                    zoomInLabel: 'Vergrößern',
                    zoomOutLabel: 'Verkleinern',
                    series: { outside: 'Außentemperatur', insideMin: 'Innen (Min.)', insideMax: 'Innen (Max.)' },
                    humiditySeries: { outside: 'Außenluftfeuchte', insideMin: 'Innen (Min.)', insideMax: 'Innen (Max.)' },
                    metricToggle: { temperature: 'Temperatur anzeigen', humidity: 'Luftfeuchte anzeigen' },
                    metricTitle: { temperature: 'Temperatur', humidity: 'Luftfeuchtigkeit' },
                    granularity: { raw: 'jede Messung', hourly: 'stündlich', daily: 'täglich', perSlice: 'je {size}' },
                },
            };

            const { els, uPlot } = await started({ catalogue, settings: ZOOM_SETTINGS });

            expect(els.resolution.textContent).toContain('· stündlich');
            expect(els.zoomIn.getAttribute('aria-label')).toBe('Vergrößern');
            expect(els.zoomIn.getAttribute('title')).toBe('Vergrößern');
            expect(els.metricTemp.getAttribute('aria-label')).toBe('Temperatur anzeigen');
            expect(uPlot.instances[0].opts.series[1].label).toBe('Außentemperatur');
        });

        it('shows the loading status while the first view is on its way', async () => {
            const { els, chart } = build();

            const starting = chart.start();

            expect(els.status.textContent).not.toBe('');
            expect(els.status.hidden).toBe(false);
            await starting;
            expect(els.status.hidden).toBe(true);
        });

        it('falls back to a fixed width when the container has no measured width', async () => {
            const { uPlot } = await started();

            expect(uPlot.instances[0].opts.width).toBe(640);
        });

        it('sizes the chart to the container width when it has one', async () => {
            const { els, chart, uPlot } = build();
            Object.defineProperty(els.chart, 'clientWidth', { value: 820, configurable: true });

            await chart.start();

            expect(uPlot.instances[0].opts.width).toBe(820);
        });

        it('shows an error and draws no chart when the bundle fails', async () => {
            const { els, uPlot } = await started({ routes: { [OVERVIEW]: DAILY } });

            expect(uPlot.instances).toHaveLength(0);
            expect(els.status.hidden).toBe(false);
            expect(els.status.textContent).toBe('Couldn\'t load the climate history right now.');
        });

        it('shows an error when the bundle is empty', async () => {
            const { els, uPlot } = await started({ routes: { [FIRST]: [], [OVERVIEW]: DAILY } });

            expect(uPlot.instances).toHaveLength(0);
            expect(els.status.textContent).toBe('Couldn\'t load the climate history right now.');
        });

        it('keeps the bundle view as the whole span when the year overview fails', async () => {
            const { els, uPlot } = await started({ routes: { [FIRST]: HOURLY } });

            expect(uPlot.instances).toHaveLength(1);
            expect(els.zoomOut.disabled).toBe(true);
        });

        it('keeps the bundle view as the whole span when the year overview is empty', async () => {
            const { els } = await started({ routes: { [FIRST]: HOURLY, [OVERVIEW]: [] } });

            expect(els.zoomOut.disabled).toBe(true);
        });
    });

    describe('zooming', () => {
        it('zooms in on the newest edge and asks for the data behind the window', async () => {
            const { els, loader, uPlot } = await started();
            const span = BUNDLE_END - BUNDLE_START;

            els.zoomIn.dispatchEvent(new Event('click'));
            await flush();

            const expected = { min: BUNDLE_END - span / 2, max: BUNDLE_END };
            expect(uPlot.instances[0].setScale).toHaveBeenLastCalledWith('x', expected);
            expect(loader.request).toHaveBeenCalledTimes(1);
            expect(loader.request.mock.calls[0][0]).toEqual(expected);
        });

        it('zooms out past the bundle into the daily year, then stops at its start', async () => {
            const { els, loader, gestures } = await started();
            const span = BUNDLE_END - BUNDLE_START;

            els.zoomOut.dispatchEvent(new Event('click'));
            await flush();

            expect(loader.request.mock.calls[0][0]).toEqual({ min: BUNDLE_END - 2 * span, max: BUNDLE_END });
            expect(els.zoomOut.disabled).toBe(false);

            gestures.handlers.zoomAround(BUNDLE_END, 100);
            await flush();

            expect(loader.request.mock.calls.at(-1)[0]).toEqual({ min: OVERVIEW_START, max: BUNDLE_END });
            expect(els.zoomOut.disabled).toBe(true);
        });

        it('disables zoom in at the shortest window', async () => {
            const { els, gestures } = await started();

            gestures.handlers.zoomTo(BUNDLE_START + HOUR, BUNDLE_START + 2 * HOUR);

            expect(els.zoomIn.disabled).toBe(true);
        });

        it('zooms to a dragged range', async () => {
            const { gestures, loader } = await started();
            const from = BUNDLE_START + 5 * HOUR;
            const to = BUNDLE_START + 25 * HOUR;

            gestures.handlers.zoomTo(from, to);

            expect(loader.request.mock.calls[0][0]).toEqual({ min: from, max: to });
        });

        it('zooms around a point', async () => {
            const { gestures, loader } = await started();
            const anchor = BUNDLE_START + 24 * HOUR;

            gestures.handlers.zoomAround(anchor, 0.5);
            await flush();

            const window = loader.request.mock.calls[0][0];
            expect(window.max - window.min).toBeCloseTo((BUNDLE_END - BUNDLE_START) / 2);
        });

        it('pans', async () => {
            const { gestures, loader } = await started();

            gestures.handlers.zoomTo(BUNDLE_START + 5 * HOUR, BUNDLE_START + 25 * HOUR);
            gestures.handlers.pan(2 * HOUR);
            await flush();

            expect(loader.request.mock.calls.at(-1)[0]).toEqual({ min: BUNDLE_START + 7 * HOUR, max: BUNDLE_START + 27 * HOUR });
        });

        it('resets to the first view', async () => {
            const { gestures, loader } = await started();

            gestures.handlers.zoomTo(BUNDLE_START + 5 * HOUR, BUNDLE_START + 25 * HOUR);
            gestures.handlers.reset();

            expect(loader.request.mock.calls.at(-1)[0]).toEqual({ min: BUNDLE_START, max: BUNDLE_END });
        });

        it('ignores gestures and buttons before there is any data', async () => {
            const { els, chart, gestures, loader } = build();
            const starting = chart.start();

            els.zoomIn.dispatchEvent(new Event('click'));
            gestures.handlers.zoomTo(1, 2);
            gestures.handlers.zoomAround(1, 2);
            gestures.handlers.pan(1);
            gestures.handlers.reset();
            await starting;
            await flush();

            expect(loader.request).not.toHaveBeenCalled();
        });

        it('ignores gestures when nothing ever loaded', async () => {
            const { gestures, loader } = await started({ routes: {} });

            gestures.handlers.zoomTo(1, 2);
            gestures.handlers.reset();

            expect(loader.request).not.toHaveBeenCalled();
        });
    });

    describe('range responses', () => {
        it('redraws from a daily range with no extra band and day ticks', async () => {
            const { els, uPlot, loader, gestures } = await started();
            gestures.handlers.zoomTo(BUNDLE_START, BUNDLE_START + 30 * HOUR);

            const onLoaded = loader.request.mock.calls[0][1];
            onLoaded({
                sliceSeconds: DAY,
                points: [
                    { t: BUNDLE_START, insideMinTemp: 5, insideMaxTemp: 9, outsideMaxTemp: 7 },
                    { t: BUNDLE_START + DAY, insideMinTemp: 6, insideMaxTemp: 10, outsideMaxTemp: null },
                ],
            });

            const plot = uPlot.instances.at(-1);
            expect(plot.data).toEqual([[BUNDLE_START, BUNDLE_START + DAY], [7, null], [5, 6], [9, 10]]);
            expect(plot.opts.axes[0].incrs[0]).toBe(DAY);
            expect(els.resolution.textContent).toContain('· daily');
        });

        it('describes raw readings', async () => {
            const { els, loader, gestures } = await started();
            gestures.handlers.zoomTo(BUNDLE_START, BUNDLE_START + 30 * HOUR);

            loader.request.mock.calls[0][1]({ sliceSeconds: 0, points: [{ t: BUNDLE_START, insideMinTemp: 5, insideMaxTemp: 9, outsideMaxTemp: 7 }] });

            expect(els.resolution.textContent).toContain('· every reading');
        });

        it('leaves the view as it is when the request fails', async () => {
            const { els, uPlot, loader, gestures } = await started();
            gestures.handlers.zoomTo(BUNDLE_START, BUNDLE_START + 30 * HOUR);
            const label = els.resolution.textContent;

            loader.request.mock.calls[0][2]();

            expect(uPlot.instances).toHaveLength(1);
            expect(els.resolution.textContent).toBe(label);
        });
    });

    describe('metric toggle', () => {
        it('switches to humidity without asking for anything again', async () => {
            const { els, uPlot, fetcher, loader } = await started();
            const fetched = fetcher.asked.length;

            els.metricHumidity.dispatchEvent(new Event('click'));

            expect(fetcher.asked).toHaveLength(fetched);
            expect(loader.request).not.toHaveBeenCalled();
            expect(uPlot.instances).toHaveLength(2);
            const plot = uPlot.instances.at(-1);
            expect(plot.data[1][0]).toBeNull();
            expect(plot.data[1][1]).toBe(70);
            expect(plot.opts.series[1].label).toBe('Outside humidity');
            expect(plot.opts.axes[1].values({}, [30, 60])).toEqual(['30%', '60%']);
            expect(plot.opts.series[1].value({}, 73)).toBe('73%');
            expect(els.metricTemp.getAttribute('aria-pressed')).toBe('false');
            expect(els.metricHumidity.getAttribute('aria-pressed')).toBe('true');
        });

        it('switches back to temperature', async () => {
            const { els, uPlot } = await started();

            els.metricHumidity.dispatchEvent(new Event('click'));
            els.metricTemp.dispatchEvent(new Event('click'));

            expect(uPlot.instances.at(-1).opts.series[1].label).toBe('Outside temperature');
        });

        it('ignores a click on the active metric', async () => {
            const { els, uPlot } = await started();

            els.metricTemp.dispatchEvent(new Event('click'));

            expect(uPlot.instances).toHaveLength(1);
        });

        it('follows the click without drawing when no data has loaded', async () => {
            const { els, uPlot } = await started({ routes: {} });

            els.metricHumidity.dispatchEvent(new Event('click'));

            expect(els.metricHumidity.getAttribute('aria-pressed')).toBe('true');
            expect(uPlot.instances).toHaveLength(0);
        });
    });

    describe('theme and size', () => {
        it('rebuilds the chart on a data-theme change', async () => {
            const { uPlot } = await started();
            const first = uPlot.instances[0];

            themeObserverCb();

            expect(first.destroy).toHaveBeenCalledTimes(1);
            expect(uPlot.instances).toHaveLength(2);
        });

        it('rebuilds on an OS colour-scheme change', async () => {
            const { uPlot } = await started();

            mediaChangeCb();

            expect(uPlot.instances).toHaveLength(2);
        });

        it('still works when matchMedia is unavailable', async () => {
            delete window.matchMedia;
            const { uPlot } = await started();

            themeObserverCb();

            expect(uPlot.instances).toHaveLength(2);
        });

        it('ignores a theme change before any chart has been drawn', async () => {
            const { uPlot } = await started({ routes: {} });

            themeObserverCb();

            expect(uPlot.instances).toHaveLength(0);
        });

        it('resizes the chart on a window resize', async () => {
            const { uPlot } = await started();

            window.dispatchEvent(new Event('resize'));

            expect(uPlot.instances[0].setSize).toHaveBeenCalledWith({ width: 640, height: 520 });
        });

        it('ignores a resize before any chart has been drawn', async () => {
            await started({ routes: {} });

            expect(() => window.dispatchEvent(new Event('resize'))).not.toThrow();
        });
    });
});
