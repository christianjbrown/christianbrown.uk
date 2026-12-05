'use strict';

import Temperature from './Temperature.js';
import Humidity from './Humidity.js';
import { dewPoint, relativeHumidity } from './dewPoint.js';
import EN_GB from '../i18n/messages.en-GB.js';
import { WINDOW_ADVICE, WINDOW_ADVICE_SETTINGS } from './windowAdvice.js';

export default class ClimateSummary {
    #insideTempC;
    #insideHumidity;
    #outsideTempC;
    #outsideHumidity;
    #outsideDewPointC;
    #catalogue;
    #settings;

    /**
     * @param {Number}      insideTempC
     * @param {Number|null} insideHumidity
     * @param {Number}      outsideTempC
     * @param {Number|null} outsideHumidity
     * @param {Number|null} outsideDewPointC  the reported outdoor dew point (°C);
     *                                        only used by windowAdvice().
     * @param {Object}      catalogue  message catalogue; defaults to en-GB.
     * @param {Object}      settings   the window advice bands; defaults to WINDOW_ADVICE_SETTINGS.
     */
    constructor(insideTempC, insideHumidity, outsideTempC, outsideHumidity, outsideDewPointC = null, catalogue = EN_GB, settings = WINDOW_ADVICE_SETTINGS) {
        this.#insideTempC = insideTempC;
        this.#insideHumidity = insideHumidity;
        this.#outsideTempC = outsideTempC;
        this.#outsideHumidity = outsideHumidity;
        this.#outsideDewPointC = outsideDewPointC;
        this.#catalogue = catalogue;
        this.#settings = settings;
    }

    /**
     * Returns a sentence comparing the inside and outside climate, e.g.
     * "It's 1.6°C warmer inside (26.6°C inside, 25°C outside), and 10.2% more
     * humid (52.8% inside, 42.6% outside)." All numbers are locale-formatted;
     * this method computes the semantic facts and hands the wording to the
     * catalogue.
     *
     * @returns {String}
     */
    format() {
        const cat = this.#catalogue;
        const inside = new Temperature(this.#insideTempC, cat);
        const outside = new Temperature(this.#outsideTempC, cat);
        const diff = new Temperature(Math.abs(this.#insideTempC - this.#outsideTempC), cat);
        const temperaturesMatch = inside.formatC() === outside.formatC();

        const facts = {
            temperaturesMatch,
            insideTemp: inside.formatC(),
            outsideTemp: outside.formatC(),
            diffTemp: diff.formatC(),
            warmer: this.#insideTempC > this.#outsideTempC,
            humidity: this.#humidityFacts(temperaturesMatch),
        };

        return cat.climateSummary(facts);
    }

    /**
     * What to suggest about the windows, and why. It
     * compares the outdoor dew point against the dew point calculated from the
     * indoor temperature and humidity, gated by a few comfort bands. When the
     * air inside is damper than outside but it is cold out, it suggests a short
     * airing, so the damp goes without the heat. Rain is not considered.
     * Returns none when the indoor humidity or the outdoor dew point is unknown
     * (nothing to compare).
     *
     * @returns {String} one of WINDOW_ADVICE.
     */
    windowAdvice() {
        if (this.#insideHumidity == null || this.#outsideDewPointC == null) {
            return WINDOW_ADVICE.none;
        }

        const settings = this.#settings;
        const insideTemp = this.#insideTempC;
        const insideHumidity = this.#insideHumidity;
        const outsideTemp = this.#outsideTempC;
        const outsideDewPoint = this.#outsideDewPointC;
        const insideDewPoint = dewPoint(insideTemp, insideHumidity);
        const dewPointDrop = insideDewPoint - outsideDewPoint;

        const muggy = insideHumidity >= settings.muggyHumidity && dewPointDrop >= settings.muggyDewPointDrop;
        const damp = insideHumidity >= settings.dampHumidity && insideHumidity < settings.muggyHumidity
            && dewPointDrop >= settings.dampDewPointDrop;
        if (muggy || damp) {
            return outsideTemp >= settings.mildOutsideC ? WINDOW_ADVICE.open : WINDOW_ADVICE.airOut;
        }

        const pleasant = outsideTemp >= settings.pleasantOutsideMinC && outsideTemp <= settings.pleasantOutsideMaxC
            && insideTemp >= settings.pleasantInsideMinC && insideHumidity >= settings.pleasantHumidity
            && dewPointDrop >= settings.pleasantDewPointDrop;
        const hot = insideTemp > settings.hotInsideC && outsideTemp <= insideTemp - settings.hotCoolerByC
            && outsideDewPoint - insideDewPoint <= settings.hotMuggierAllowanceC;

        if (pleasant) {
            return WINDOW_ADVICE.open;
        }

        return hot ? WINDOW_ADVICE.cool : WINDOW_ADVICE.none;
    }

    /**
     * The window advice as a sentence with its reason, for example "Warmed to
     * 21.9°C, the outside air would only be 37% humid, so ...", or null when
     * there is nothing to suggest.
     *
     * @returns {String|null}
     */
    formatWindowAdvice() {
        const advice = this.windowAdvice();
        if (advice === WINDOW_ADVICE.none) {
            return null;
        }

        const warmed = relativeHumidity(this.#insideTempC, this.#outsideDewPointC);

        return this.#catalogue.windowAdvice[advice]({
            insideTemp: new Temperature(this.#insideTempC, this.#catalogue).formatC(),
            warmedHumidity: new Humidity(warmed, this.#catalogue).formatPercent(),
        });
    }

    /**
     * The semantic humidity facts, or null when either humidity is absent (so
     * the humidity clause is omitted entirely).
     *
     * @param {Boolean} temperaturesMatch
     *
     * @returns {Object|null}
     */
    #humidityFacts(temperaturesMatch) {
        if (this.#insideHumidity === null || this.#insideHumidity === undefined
            || this.#outsideHumidity === null || this.#outsideHumidity === undefined) {
            return null;
        }

        const cat = this.#catalogue;
        const inside = new Humidity(this.#insideHumidity, cat);
        const outside = new Humidity(this.#outsideHumidity, cat);
        const diff = new Humidity(Math.abs(this.#insideHumidity - this.#outsideHumidity), cat);

        return {
            match: inside.formatPercent(1) === outside.formatPercent(1),
            inside: inside.formatPercent(1),
            outside: outside.formatPercent(1),
            diff: diff.formatPercent(1),
            moreInside: this.#insideHumidity > this.#outsideHumidity,
            contrast: this.#contrast(),
        };
    }

    /**
     * Whether the temperature and humidity pull in opposite directions, so the
     * clauses read as a contrast ("but") rather than an accumulation ("and").
     *
     * On a cold (below 18°C) or hot (above 25°C) day the temperature has a
     * stance: warmer inside is welcome in the cold, cooler inside is welcome in
     * the heat. The humidity is welcome when it's less humid inside. It's a
     * contrast when exactly one is welcome; otherwise (both or neither, or
     * matching humidity) it isn't.
     *
     * On a mild day in between the temperature takes no side, but a drier inside
     * is still a welcome contrast: "but" when it's less humid inside, otherwise
     * "and".
     *
     * Only called when both humidities are present.
     *
     * @returns {Boolean}
     */
    #contrast() {
        const inside = new Humidity(this.#insideHumidity, this.#catalogue);
        const outside = new Humidity(this.#outsideHumidity, this.#catalogue);
        if (inside.formatPercent(1) === outside.formatPercent(1)) {
            return false;
        }

        const humidityGood = this.#insideHumidity < this.#outsideHumidity;

        if (this.#outsideTempC >= 18 && this.#outsideTempC <= 25) {
            return humidityGood;
        }

        const temperatureGood = this.#outsideTempC < 18
            ? this.#insideTempC > this.#outsideTempC   // warmer inside is welcome when it's cold
            : this.#insideTempC < this.#outsideTempC;  // cooler inside is welcome when it's hot

        return temperatureGood !== humidityGood;
    }
}
