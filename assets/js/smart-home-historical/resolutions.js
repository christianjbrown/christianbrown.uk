'use strict';

// The two fixed history routes the chart still reads: the hourly month the
// page's combined response carries for the first view, and the year of daily
// data that marks how far back there is anything to zoom out to. Every other
// window comes from the range endpoint.
export const ROUTES = Object.freeze({
    'bundle': 'hourly-1-month',
    'overview': 'daily-12-month',
});
