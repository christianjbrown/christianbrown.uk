import { describe, it, expect, beforeEach } from 'vitest';
import HoverReadout, { READOUT_CLASS } from './HoverReadout.js';

const WIDTH = 600;
const HEIGHT = 400;

function fakePlot() {
    const over = document.createElement('div');
    Object.defineProperty(over, 'clientWidth', { value: WIDTH });
    Object.defineProperty(over, 'clientHeight', { value: HEIGHT });
    return {
        over,
        cursor: { idx: null, left: -10, top: -10 },
        data: [[1000, 2000], [7.3, 8], [18, null], [21, 22]],
        series: [{}, { label: 'Outside temperature' }, { label: 'Inside min temperature' }, { label: 'Inside max temperature' }],
        valToPos: (value) => HEIGHT - value * 10,
    };
}

const formatTime = (secs) => `t=${secs}`;
const formatValue = (_plot, value) => `${value}°C`;

function mounted() {
    const plot = fakePlot();
    const hooks = new HoverReadout(document).hooks(formatTime, formatValue);
    hooks.ready[0](plot);
    const move = (idx, left, top) => {
        plot.cursor = { idx, left, top };
        hooks.setCursor[0](plot);
    };
    return { plot, move, box: plot.over.querySelector(`.${READOUT_CLASS}`) };
}

describe('HoverReadout', () => {
    beforeEach(() => { document.body.innerHTML = ''; });

    it('adds a hidden box to the plot that screen readers skip', () => {
        const { box } = mounted();
        expect(box.hidden).toBe(true);
        expect(box.getAttribute('aria-hidden')).toBe('true');
    });

    it('shows the time and the reading of the series under the pointer', () => {
        const { box, move } = mounted();
        move(0, 100, 330);
        expect(box.hidden).toBe(false);
        expect(box.textContent).toBe('t=1000Outside temperature: 7.3°C');
        expect(box.children[0].textContent).toBe('t=1000');
        expect(box.children[1].textContent).toBe('Outside temperature: 7.3°C');
    });

    it('follows the pointer to whichever series is nearest', () => {
        const { box, move } = mounted();
        move(1, 100, 180);
        expect(box.children[1].textContent).toBe('Inside max temperature: 22°C');
    });

    it('sits below and right of the pointer in the top left, and flips past the middle', () => {
        const { box, move } = mounted();
        move(0, 100, 50);
        expect(box.style.left).toBe('112px');
        expect(box.style.top).toBe('62px');
        expect(box.style.right).toBe('');
        expect(box.style.bottom).toBe('');

        move(0, 500, 350);
        expect(box.style.left).toBe('');
        expect(box.style.top).toBe('');
        expect(box.style.right).toBe('112px');
        expect(box.style.bottom).toBe('62px');
    });

    it('hides when the pointer leaves the plot', () => {
        const { box, move } = mounted();
        move(0, 100, 330);
        move(null, -10, -10);
        expect(box.hidden).toBe(true);
        move(undefined, -10, -10);
        expect(box.hidden).toBe(true);
    });

    it('hides where no series has a value', () => {
        const { plot, box, move } = mounted();
        plot.data = [[1000], [null], [null], [null]];
        move(0, 100, 100);
        expect(box.hidden).toBe(true);
    });
});
