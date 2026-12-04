'use strict';

/**
 * Turns pointer gestures on the plot into zoom requests:
 *  - dragging across the chart zooms to that range,
 *  - a pinch, or ctrl/cmd + scroll, zooms around the pointer,
 *  - a sideways scroll pans,
 *  - a double click resets.
 * A plain vertical scroll is left alone, so the page still scrolls over the chart.
 */
export default class ZoomGestures {
    #handlers;
    #settings;

    /**
     * @param {{zoomTo: function(Number, Number): void, zoomAround: function(Number, Number): void, pan: function(Number): void, reset: function(): void}} handlers
     * @param {{wheelZoomRate: Number, minSelectPx: Number}} settings
     */
    constructor(handlers, settings) {
        this.#handlers = handlers;
        this.#settings = settings;
    }

    /**
     * The uPlot cursor options that hand drag selection to these gestures
     * instead of letting uPlot rescale by itself.
     *
     * @return {Object}
     */
    cursorOptions() {
        return {
            'drag': { 'x': true, 'y': false, 'setScale': false },
            'bind': { 'dblclick': () => () => null },
        };
    }

    /**
     * uPlot hooks: `ready` binds the wheel and double click, `setSelect` turns a
     * finished drag into a zoom.
     *
     * @return {Object}
     */
    hooks() {
        return {
            'ready': [(plot) => { this.#bind(plot); }],
            'setSelect': [(plot) => { this.#onSelect(plot); }],
        };
    }

    #bind(plot) {
        plot.over.addEventListener('wheel', (event) => { this.#onWheel(plot, event); }, { 'passive': false });
        plot.over.addEventListener('dblclick', () => { this.#handlers.reset(); });
    }

    #onSelect(plot) {
        const { left, width } = plot.select;
        if (width < this.#settings.minSelectPx) {
            return;
        }
        const from = plot.posToVal(left, 'x');
        const to = plot.posToVal(left + width, 'x');
        plot.setSelect({ 'left': 0, 'top': 0, 'width': 0, 'height': 0 }, false);
        this.#handlers.zoomTo(from, to);
    }

    #onWheel(plot, event) {
        const box = plot.over.getBoundingClientRect();
        if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const anchor = plot.posToVal(event.clientX - box.left, 'x');
            this.#handlers.zoomAround(anchor, Math.exp(event.deltaY * this.#settings.wheelZoomRate));
            return;
        }
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            event.preventDefault();
            const secondsPerPixel = (plot.scales.x.max - plot.scales.x.min) / box.width;
            this.#handlers.pan(event.deltaX * secondsPerPixel);
        }
    }
}
