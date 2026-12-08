'use strict';

/**
 * Combines sets of uPlot hooks, so two helpers can each listen to the same event.
 *
 * @param {...Object} hookSets  each maps a hook name to an array of callbacks.
 * @return {Object}
 */
export function mergeHooks(...hookSets) {
    const merged = {};
    for (const hooks of hookSets) {
        for (const [name, callbacks] of Object.entries(hooks)) {
            merged[name] = [...(merged[name] ?? []), ...callbacks];
        }
    }

    return merged;
}
