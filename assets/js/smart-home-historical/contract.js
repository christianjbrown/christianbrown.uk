'use strict';

// The contract for `/history/range/{from}/{to}`: how the window was read
// (`sliceSeconds` is 0 for every reading, otherwise each slice's length) and its
// points, each at Unix time `t`. Raw readings rarely line up between inside and
// outside, so either side's fields may be null on a point.
export const RANGE_CONTRACT = {
    'type': 'object',
    'keyRequired': true,
    'contract': {
        'sliceSeconds': { 'type': 'number', 'keyRequired': true },
        'points': {
            'type': 'array',
            'keyRequired': true,
            'contract': {
                't': { 'type': 'number', 'keyRequired': true, 'cannotBeEmpty': true },
                'insideMinTemp': { 'type': 'number', 'keyRequired': true },
                'insideMaxTemp': { 'type': 'number', 'keyRequired': true },
                'insideMinHumidity': { 'type': 'number', 'keyRequired': true },
                'insideMaxHumidity': { 'type': 'number', 'keyRequired': true },
                'outsideMinTemp': { 'type': 'number', 'keyRequired': true },
                'outsideMaxTemp': { 'type': 'number', 'keyRequired': true },
                'outsideMinHumidity': { 'type': 'number', 'keyRequired': true },
                'outsideMaxHumidity': { 'type': 'number', 'keyRequired': true },
            },
        },
    },
};
