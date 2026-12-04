import { describe, it, expect, vi } from 'vitest';
import ZoomGestures from './ZoomGestures.js';

const SETTINGS = { wheelZoomRate: 0.01, minSelectPx: 10 };
const PLOT_WIDTH = 500;
const PLOT_LEFT = 40;

function setup() {
    const handlers = { zoomTo: vi.fn(), zoomAround: vi.fn(), pan: vi.fn(), reset: vi.fn() };
    const gestures = new ZoomGestures(handlers, SETTINGS);
    const over = document.createElement('div');
    over.getBoundingClientRect = () => ({ left: PLOT_LEFT, width: PLOT_WIDTH });
    const plot = {
        over,
        select: { left: 0, width: 0 },
        scales: { x: { min: 1000, max: 2000 } },
        posToVal: vi.fn((px) => 1000 + px),
        setSelect: vi.fn(),
    };
    const hooks = gestures.hooks();
    hooks.ready[0](plot);
    return { handlers, gestures, plot, hooks };
}

function wheel(over, init) {
    const event = new WheelEvent('wheel', { cancelable: true, ...init });
    over.dispatchEvent(event);
    return event;
}

describe('ZoomGestures', () => {
    it('hands drag selection to the gestures and swallows uPlot double click', () => {
        const { gestures } = setup();

        const options = gestures.cursorOptions();

        expect(options.drag).toEqual({ x: true, y: false, setScale: false });
        expect(options.bind.dblclick()()).toBeNull();
    });

    it('zooms around the pointer on ctrl + scroll', () => {
        const { handlers, plot } = setup();

        const event = wheel(plot.over, { ctrlKey: true, deltaY: 100, clientX: PLOT_LEFT + 200 });

        expect(event.defaultPrevented).toBe(true);
        expect(plot.posToVal).toHaveBeenCalledWith(200, 'x');
        expect(handlers.zoomAround).toHaveBeenCalledWith(1200, Math.exp(1));
    });

    it('zooms on cmd + scroll too', () => {
        const { handlers, plot } = setup();

        wheel(plot.over, { metaKey: true, deltaY: -100, clientX: PLOT_LEFT });

        expect(handlers.zoomAround).toHaveBeenCalledWith(1000, Math.exp(-1));
    });

    it('pans on a sideways scroll', () => {
        const { handlers, plot } = setup();

        const event = wheel(plot.over, { deltaX: 50, deltaY: 10 });

        expect(event.defaultPrevented).toBe(true);
        // 1000 seconds across 500 pixels is 2 seconds a pixel.
        expect(handlers.pan).toHaveBeenCalledWith(100);
    });

    it('leaves a plain vertical scroll to the page', () => {
        const { handlers, plot } = setup();

        const event = wheel(plot.over, { deltaX: 0, deltaY: 100 });

        expect(event.defaultPrevented).toBe(false);
        expect(handlers.zoomAround).not.toHaveBeenCalled();
        expect(handlers.pan).not.toHaveBeenCalled();
    });

    it('resets on double click', () => {
        const { handlers, plot } = setup();

        plot.over.dispatchEvent(new Event('dblclick'));

        expect(handlers.reset).toHaveBeenCalledTimes(1);
    });

    it('zooms to a dragged range and clears the selection', () => {
        const { handlers, plot, hooks } = setup();
        plot.select = { left: 100, width: 50 };

        hooks.setSelect[0](plot);

        expect(handlers.zoomTo).toHaveBeenCalledWith(1100, 1150);
        expect(plot.setSelect).toHaveBeenCalledWith({ left: 0, top: 0, width: 0, height: 0 }, false);
    });

    it('treats a drag narrower than the minimum as a click', () => {
        const { handlers, plot, hooks } = setup();
        plot.select = { left: 100, width: 5 };

        hooks.setSelect[0](plot);

        expect(handlers.zoomTo).not.toHaveBeenCalled();
        expect(plot.setSelect).not.toHaveBeenCalled();
    });
});
