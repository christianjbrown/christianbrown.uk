import { describe, it, expect } from 'vitest';
import ClimateSummary from './ClimateSummary.js';
import { WINDOW_ADVICE, WINDOW_ADVICE_SETTINGS } from './windowAdvice.js';
import { dewPoint } from './dewPoint.js';
import EN_GB from '../i18n/messages.en-GB.js';

describe('ClimateSummary', () => {
    it('reports warmer inside and more humid inside', () => {
        expect(new ClimateSummary(26.6, 52.8, 25, 42.6).format())
            .toBe("It's 1.6°C warmer inside (26.6°C inside, 25°C outside), and 10.2% more humid (52.8% inside, 42.6% outside).");
    });

    // Mild day (21°C out), drier inside -> the drier inside is a welcome
    // contrast, so "but".
    it('reports cooler inside but less humid inside on a mild day', () => {
        expect(new ClimateSummary(18, 40, 21, 55).format())
            .toBe("It's 3°C cooler inside (18°C inside, 21°C outside), but 15% less humid (40% inside, 55% outside).");
    });

    it('collapses matching temperatures and humidities', () => {
        expect(new ClimateSummary(26, 53, 26, 53).format())
            .toBe("It's 26°C inside and outside, and it's 53% humidity inside and outside.");
    });

    // With no "warmer/cooler inside" clause to frame the comparison, the
    // humidity clause names the side itself: "more humid inside".
    it('names the side when temperatures match but humidity differs', () => {
        expect(new ClimateSummary(24, 40, 24, 35.2).format())
            .toBe("It's 24°C inside and outside, and 4.8% more humid inside (40% inside, 35.2% outside).");
    });

    // Mild day, drier inside -> a welcome contrast, so "but".
    it('names the side when temperatures match but it is less humid inside', () => {
        expect(new ClimateSummary(24, 35.2, 24, 40).format())
            .toBe("It's 24°C inside and outside, but 4.8% less humid inside (35.2% inside, 40% outside).");
    });

    it('treats values that round to the same display as matching', () => {
        expect(new ClimateSummary(26.01, 53.02, 26.04, 53.01).format())
            .toBe("It's 26°C inside and outside, and it's 53% humidity inside and outside.");
    });

    it('omits the humidity clause when inside humidity is absent', () => {
        expect(new ClimateSummary(26.6, null, 25, 42.6).format())
            .toBe("It's 1.6°C warmer inside (26.6°C inside, 25°C outside).");
    });

    it('omits the humidity clause when outside humidity is absent', () => {
        expect(new ClimateSummary(26.6, 52.8, 25, null).format())
            .toBe("It's 1.6°C warmer inside (26.6°C inside, 25°C outside).");
    });

    describe('conjunction between the clauses', () => {
        // "but" marks a contrast. On a cold (<18°C) or hot (>25°C) day the
        // temperature has a stance (warmer inside welcome in the cold, cooler
        // inside welcome in the heat); humidity is welcome when less humid
        // inside; "but" when exactly one is welcome. On a mild day the
        // temperature takes no side, but a drier inside is still a welcome
        // contrast, so "but" when it's less humid inside, otherwise "and".

        // Hot out, cooler inside (welcome) + more humid inside (unwelcome) -> but.
        it('uses "but" when it is hot out, cooler inside, but more humid inside', () => {
            expect(new ClimateSummary(27, 60, 30, 50).format())
                .toBe("It's 3°C cooler inside (27°C inside, 30°C outside), but 10% more humid (60% inside, 50% outside).");
        });

        // Cold out, warmer inside (welcome) + more humid inside (unwelcome) -> but.
        it('uses "but" when it is cold out, warmer inside, but more humid inside', () => {
            expect(new ClimateSummary(20, 60, 15, 50).format())
                .toBe("It's 5°C warmer inside (20°C inside, 15°C outside), but 10% more humid (60% inside, 50% outside).");
        });

        // Hot out, warmer inside (unwelcome) + less humid inside (welcome) -> but.
        // Proves the contrast holds both ways once outside the mild band.
        it('uses "but" when it is hot out, warmer inside, but less humid inside', () => {
            expect(new ClimateSummary(32, 40, 30, 55).format())
                .toBe("It's 2°C warmer inside (32°C inside, 30°C outside), but 15% less humid (40% inside, 55% outside).");
        });

        // Mild day, drier inside -> "but" (the drier inside is a welcome
        // contrast even though the temperature takes no side).
        it('uses "but" on a mild day when it is less humid inside', () => {
            expect(new ClimateSummary(24.6, 34.9, 23.6, 43).format())
                .toBe("It's 1°C warmer inside (24.6°C inside, 23.6°C outside), but 8.1% less humid (34.9% inside, 43% outside).");
        });

        // Both welcome: cooler when hot out AND less humid inside -> no contrast -> and.
        it('uses "and" when cooler inside and also less humid inside', () => {
            expect(new ClimateSummary(27, 40, 30, 50).format())
                .toBe("It's 3°C cooler inside (27°C inside, 30°C outside), and 10% less humid (40% inside, 50% outside).");
        });

        // Mild day, cooler inside, more humid inside -> "and".
        it('uses "and" when cooler inside on a mild day and more humid inside', () => {
            expect(new ClimateSummary(23.6, 43, 24.6, 34.9).format())
                .toBe("It's 1°C cooler inside (23.6°C inside, 24.6°C outside), and 8.1% more humid (43% inside, 34.9% outside).");
        });

        // Matching humidity has no contrast to draw, even with a welcome temp -> and.
        it('uses "and" when humidity matches even if the temperature is welcome', () => {
            expect(new ClimateSummary(27, 50, 30, 50).format())
                .toBe("It's 3°C cooler inside (27°C inside, 30°C outside), and it's 50% humidity inside and outside.");
        });
    });

    describe('formatWindowAdvice', () => {
        it('is null when there is nothing to suggest', () => {
            expect(new ClimateSummary(24, 65, 20, 50, 17).formatWindowAdvice()).toBeNull();
        });

        it('says how humid the outside air would be warmed up, and to air the place on a cold day', () => {
            expect(new ClimateSummary(21.9, 63, 9.2, 84.5, 6.7).formatWindowAdvice()).toBe(
                'Warmed to 21.9°C, the outside air would only be 37% humid, so opening a window for ten minutes would freshen the place up without losing much heat.'
            );
        });

        it('says to open a window on a mild day, with the same reason', () => {
            expect(new ClimateSummary(24, 65, 20, 50, 14).formatWindowAdvice()).toBe(
                'Warmed to 24°C, the outside air would only be 54% humid, so it\'s probably best to open a window.'
            );
        });

        it('says it is cooler outside when it is hot inside', () => {
            expect(new ClimateSummary(27, 40, 24, 50, 13).formatWindowAdvice()).toBe('It\'s cooler outside, so it\'s probably best to open a window.');
        });

        it('uses the catalogue it is given', () => {
            const catalogue = { ...EN_GB, windowAdvice: { cool: () => 'Kühler draußen.' } };
            expect(new ClimateSummary(27, 40, 24, 50, 13, catalogue).formatWindowAdvice()).toBe('Kühler draußen.');
        });
    });

    describe('windowAdvice', () => {
        // Outside humidity (4th arg) plays no part in the decision, so it's a
        // constant here; the outdoor dew point is set relative to the calculated
        // indoor dew point so each threshold is exact and readable.
        const decide = (insideTemp, insideHumidity, outsideTemp, outsideDewPoint) =>
            new ClimateSummary(insideTemp, insideHumidity, outsideTemp, 50, outsideDewPoint).windowAdvice();
        const indoorDewPoint = (temp, humidity) => dewPoint(temp, humidity);
        const { none, open, airOut } = WINDOW_ADVICE;

        it('is none when the indoor humidity is unknown', () => {
            expect(new ClimateSummary(24, null, 15, 50, 10).windowAdvice()).toBe(none);
        });

        it('is none when the outdoor dew point is unknown', () => {
            expect(new ClimateSummary(24, 65, 15, 50, null).windowAdvice()).toBe(none);
        });

        it('reads its bands from the settings it is given', () => {
            const settings = { ...WINDOW_ADVICE_SETTINGS, mildOutsideC: 5 };
            expect(new ClimateSummary(24, 65, 10, 50, indoorDewPoint(24, 65) - 2, undefined, settings).windowAdvice()).toBe(open);
        });

        describe('rule 1 - muggy inside (RH >= 60%)', () => {
            it('opens when the outdoor dew point is >= 2°C lower and it is >= 12°C out', () => {
                expect(decide(24, 65, 12, indoorDewPoint(24, 65) - 2)).toBe(open);
            });
            it('suggests a short airing when it is colder than 12°C out', () => {
                expect(decide(21.9, 63, 9.2, 6.7)).toBe(airOut);
                expect(decide(24, 65, -2, indoorDewPoint(24, 65) - 5)).toBe(airOut);
            });
            it('stays shut when the dew-point drop is under 2°C', () => {
                expect(decide(24, 65, 10, indoorDewPoint(24, 65) - 1)).toBe(none);
            });
        });

        describe('rule 2 - getting muggy (55% <= RH < 60%)', () => {
            it('opens when the drop is >= 3°C and it is >= 12°C out', () => {
                expect(decide(24, 57, 14, indoorDewPoint(24, 57) - 3)).toBe(open);
            });
            it('suggests a short airing when it is colder than 12°C out', () => {
                expect(decide(24, 57, 10, indoorDewPoint(24, 57) - 5)).toBe(airOut);
            });
            it('stays shut when the drop is under 3°C', () => {
                expect(decide(24, 57, 14, indoorDewPoint(24, 57) - 2)).toBe(none);
            });
        });

        describe('rule 3 - pleasant outside (18-25°C)', () => {
            it('opens when indoor >= 18°C, RH >= 45% and the drop is >= 1°C', () => {
                expect(decide(20, 50, 22, indoorDewPoint(20, 50) - 1)).toBe(open);
            });
            it('stays shut below 18°C outside', () => {
                expect(decide(20, 50, 17, indoorDewPoint(20, 50) - 5)).toBe(none);
            });
            it('stays shut above 25°C outside', () => {
                expect(decide(20, 50, 26, indoorDewPoint(20, 50) - 5)).toBe(none);
            });
            it('stays shut when indoor is below 18°C', () => {
                expect(decide(17, 50, 22, indoorDewPoint(17, 50) - 5)).toBe(none);
            });
            it('stays shut when indoor humidity is below 45%', () => {
                expect(decide(20, 40, 22, indoorDewPoint(20, 40) - 5)).toBe(none);
            });
            it('stays shut when the drop is under 1°C', () => {
                expect(decide(20, 50, 22, indoorDewPoint(20, 50) - 0.5)).toBe(none);
            });
        });

        describe('rule 4 - hot inside (> 25°C)', () => {
            it('opens to cool down when outside is >= 2°C cooler and not much muggier', () => {
                expect(decide(27, 40, 24, indoorDewPoint(27, 40) + 1)).toBe(WINDOW_ADVICE.cool);
            });
            it('stays shut when outside is less than 2°C cooler', () => {
                expect(decide(27, 40, 26, indoorDewPoint(27, 40) - 5)).toBe(none);
            });
            it('stays shut when the outdoor air is more than 1°C muggier', () => {
                expect(decide(27, 40, 24, indoorDewPoint(27, 40) + 2)).toBe(none);
            });
        });
    });
});
