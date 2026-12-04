import { describe, it, expect } from 'vitest';
import SectionFetcher from './SectionFetcher.js';

const GENERATED_AT = 1_700_000_000;
const RECORDED_AT = 1_699_999_000;
const RESPONSE = { indoor: [{ name: 'Sample sensor' }], weather: { temp: 12 }, weatherRecordedAt: RECORDED_AT, empty: null };

function fetcherOf(response) {
    return { fetch: () => Promise.resolve(response), getGeneratedAtUnix: () => GENERATED_AT };
}

describe('SectionFetcher', () => {
    it('returns its part, timed by the response when no timestamp key is given', async () => {
        const section = new SectionFetcher(fetcherOf(RESPONSE), 'indoor', { type: 'array', keyRequired: true });

        expect(section.getGeneratedAtUnix()).toBeNull();
        await expect(section.fetch()).resolves.toEqual([{ name: 'Sample sensor' }]);
        expect(section.getGeneratedAtUnix()).toBe(GENERATED_AT);
    });

    it('takes its time from the timestamp key when given one', async () => {
        const section = new SectionFetcher(fetcherOf(RESPONSE), 'weather', {}, 'weatherRecordedAt');

        await expect(section.fetch()).resolves.toEqual({ temp: 12 });
        expect(section.getGeneratedAtUnix()).toBe(RECORDED_AT);
    });

    it.each(['empty', 'missing'])('fails when the part is %s', async (key) => {
        await expect(new SectionFetcher(fetcherOf(RESPONSE), key).fetch()).rejects.toThrow('Fetched data okay, but it has no ' + key + ' yet');
    });

    it('fails when the part does not meet its contract', async () => {
        const section = new SectionFetcher(fetcherOf(RESPONSE), 'weather', { type: 'array' });

        await expect(section.fetch()).rejects.toThrow();
        expect(section.getGeneratedAtUnix()).toBeNull();
    });

    it('reads a response already in hand without fetching', async () => {
        const section = new SectionFetcher({ fetch: () => Promise.reject(new Error('not called')), getGeneratedAtUnix: () => GENERATED_AT }, 'indoor');

        await expect(section.read(RESPONSE)).resolves.toEqual([{ name: 'Sample sensor' }]);
    });
});
