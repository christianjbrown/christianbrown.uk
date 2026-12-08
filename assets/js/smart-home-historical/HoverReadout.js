'use strict';

import { nearestSeries } from './nearestSeries.js';

export const READOUT_CLASS = 'historical-chart__readout';
const TIME_CLASS = 'historical-chart__readout-time';
const VALUE_CLASS = 'historical-chart__readout-value';

// How far the readout sits from the pointer, in CSS pixels.
const POINTER_GAP_PX = 12;

/**
 * A small box that follows the pointer over the climate chart and shows the
 * time of the hovered point and the reading of the series nearest the pointer.
 * It reads whatever the plot currently holds, so it works at every zoom level
 * and for both metrics. The legend under the chart already carries every value
 * for screen readers, so the box is hidden from them.
 */
export default class HoverReadout {
    #document;

    /**
     * @param {Document} doc
     */
    constructor(doc) {
        this.#document = doc;
    }

    /**
     * uPlot hooks for one plot: `ready` adds the box to the plot, `setCursor`
     * moves and fills it.
     *
     * @param {function(Number): String} formatTime   a point's time, from Unix seconds.
     * @param {function(Object, Number): String} formatValue  a reading with its unit.
     * @return {Object}
     */
    hooks(formatTime, formatValue) {
        const box = this.#build();

        return {
            'ready': [(plot) => { plot.over.appendChild(box.root); }],
            'setCursor': [(plot) => { this.#update(plot, box, formatTime, formatValue); }],
        };
    }

    #build() {
        const root = this.#document.createElement('div');
        root.className = READOUT_CLASS;
        root.setAttribute('aria-hidden', 'true');
        root.hidden = true;
        const time = this.#document.createElement('div');
        time.className = TIME_CLASS;
        const value = this.#document.createElement('div');
        value.className = VALUE_CLASS;
        root.append(time, value);

        return { root, time, value };
    }

    #update(plot, box, formatTime, formatValue) {
        const { idx, left, top } = plot.cursor;
        const series = idx === null || idx === undefined ? null : nearestSeries(plot, idx, top);
        if (series === null) {
            box.root.hidden = true;
            return;
        }
        box.time.textContent = formatTime(plot.data[0][idx]);
        box.value.textContent = `${plot.series[series].label}: ${formatValue(plot, plot.data[series][idx])}`;
        box.root.hidden = false;
        this.#place(plot, box.root, left, top);
    }

    // Beside the pointer, flipped to the other side past the middle so it never
    // runs off the plot.
    #place(plot, root, left, top) {
        const width = plot.over.clientWidth;
        const height = plot.over.clientHeight;
        const style = root.style;
        style.left = left < width / 2 ? `${left + POINTER_GAP_PX}px` : '';
        style.right = left < width / 2 ? '' : `${width - left + POINTER_GAP_PX}px`;
        style.top = top < height / 2 ? `${top + POINTER_GAP_PX}px` : '';
        style.bottom = top < height / 2 ? '' : `${height - top + POINTER_GAP_PX}px`;
    }
}
