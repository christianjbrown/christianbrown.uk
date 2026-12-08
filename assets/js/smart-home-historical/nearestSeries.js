'use strict';

// The x series sits at index 0 of uPlot's data; the plotted series follow it.
const FIRST_PLOTTED_SERIES = 1;

/**
 * Which plotted series has a point closest to the pointer, measured up and down
 * the plot at the hovered index. Hidden series and gaps are skipped.
 *
 * @param {{data: Array[], series: Object[], valToPos: function(Number, String): Number}} plot
 * @param {Number} idx  the hovered data index.
 * @param {Number} top  the pointer's distance from the top of the plot, in CSS pixels.
 * @return {Number|null} the series index, or null when nothing has a value there.
 */
export function nearestSeries(plot, idx, top) {
    let nearest = null;
    let nearestDistance = Infinity;

    for (let i = FIRST_PLOTTED_SERIES; i < plot.data.length; i++) {
        const value = plot.data[i][idx];
        if (value === null || value === undefined || plot.series[i].show === false) {
            continue;
        }
        const distance = Math.abs(plot.valToPos(value, 'y') - top);
        if (distance < nearestDistance) {
            nearest = i;
            nearestDistance = distance;
        }
    }

    return nearest;
}
