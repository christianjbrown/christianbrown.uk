'use strict';

// What the status line suggests about the windows: nothing, opening one, or a
// short airing, which is what a cold day calls for when the air inside is damper
// than outside.
export const WINDOW_ADVICE = Object.freeze({
    none: 'none',
    open: 'open',
    airOut: 'airOut',
});

// The comfort bands behind the advice. Tunables, kept together so the summary is
// handed one settings object rather than reaching for loose numbers.
export const WINDOW_ADVICE_SETTINGS = Object.freeze({
    // Below this outside temperature, damp inside air gets a short airing rather
    // than an open window, so the heat is not let out all afternoon.
    mildOutsideC: 12,
    // Muggy inside: drier outdoor air clearly helps.
    muggyHumidity: 60,
    muggyDewPointDrop: 2,
    // Getting muggy: needs a bigger dew point gap.
    dampHumidity: 55,
    dampDewPointDrop: 3,
    // Pleasant outside: even a small drop in dew point is worth it.
    pleasantOutsideMinC: 18,
    pleasantOutsideMaxC: 25,
    pleasantInsideMinC: 18,
    pleasantHumidity: 45,
    pleasantDewPointDrop: 1,
    // Hot inside: open to cool down, unless the outdoor air is noticeably muggier.
    hotInsideC: 25,
    hotCoolerByC: 2,
    hotMuggierAllowanceC: 1,
});
