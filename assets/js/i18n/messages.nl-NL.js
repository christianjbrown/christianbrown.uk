'use strict';

/**
 * Dutch (nl-NL) catalogue. Mirrors messages.en-GB.js — see that file for the
 * shape and intent. Draft translations, pending a native proofread.
 *
 * Dutch conventions applied here: a (non-breaking) space before °C / % , 24-hour
 * time with no am/pm gloss, and Intl for the relative-time and date wording.
 */

const NBSP = String.fromCharCode(0xA0);

export default {
    locale: 'nl-NL',

    units: {
        tempC: `${NBSP}°C`,
        tempF: `${NBSP}°F`,
        percent: `${NBSP}%`,
        kmh: 'km/h',
        mph: 'mph',
        degree: '°',
        km: 'km',
        metre: 'm',
        hpa: 'hPa',
    },

    humidityDescriptions: {
        DRY: 'Droog',
        PLEASANT: 'Aangenaam',
        COMFORTABLE: 'Comfortabel',
        STICKY: 'Klam',
        UNCOMFORTABLE: 'Oncomfortabel',
        OPPRESSIVE: 'Drukkend',
        MISERABLE: 'Ondraaglijk',
    },

    uvDescriptions: {
        LOW: 'Laag',
        MODERATE: 'Matig',
        HIGH: 'Hoog',
        VERY_HIGH: 'Zeer hoog',
        EXTREME: 'Extreem',
    },

    weatherTypeNames: {
        CLEAR_NIGHT: 'Heldere nacht',
        CLOUDY: 'Bewolkt',
        DRIZZLE: 'Motregen',
        FOG: 'Mist',
        HAIL: 'Hagel',
        HAIL_SHOWER_DAY: 'Hagelbui (dag)',
        HAIL_SHOWER_NIGHT: 'Hagelbui (nacht)',
        HEAVY_RAIN: 'Zware regen',
        HEAVY_RAIN_SHOWER_DAY: 'Zware regenbui (dag)',
        HEAVY_RAIN_SHOWER_NIGHT: 'Zware regenbui (nacht)',
        HEAVY_SNOW: 'Zware sneeuwval',
        HEAVY_SNOW_SHOWER_DAY: 'Zware sneeuwbui (dag)',
        HEAVY_SNOW_SHOWER_NIGHT: 'Zware sneeuwbui (nacht)',
        LIGHT_RAIN: 'Lichte regen',
        LIGHT_RAIN_SHOWER_DAY: 'Lichte regenbui (dag)',
        LIGHT_RAIN_SHOWER_NIGHT: 'Lichte regenbui (nacht)',
        LIGHT_SNOW: 'Lichte sneeuwval',
        LIGHT_SNOW_SHOWER_DAY: 'Lichte sneeuwbui (dag)',
        LIGHT_SNOW_SHOWER_NIGHT: 'Lichte sneeuwbui (nacht)',
        MIST: 'Nevel',
        OVERCAST: 'Zwaarbewolkt',
        PARTLY_CLOUDY_DAY: 'Half bewolkt (dag)',
        PARTLY_CLOUDY_NIGHT: 'Half bewolkt (nacht)',
        SLEET: 'Natte sneeuw',
        SLEET_SHOWER_DAY: 'Natte-sneeuwbui (dag)',
        SLEET_SHOWER_NIGHT: 'Natte-sneeuwbui (nacht)',
        SUNNY_DAY: 'Zonnige dag',
        THUNDER: 'Onweer',
        THUNDER_SHOWER_DAY: 'Onweersbui (dag)',
        THUNDER_SHOWER_NIGHT: 'Onweersbui (nacht)',
        TRACE_RAIN: 'Lichte neerslag',
    },

    compassNames: {
        E: 'Oostelijk',
        ENE: 'Oost-noordoostelijk',
        ESE: 'Oost-zuidoostelijk',
        N: 'Noordelijk',
        NE: 'Noordoostelijk',
        NNE: 'Noord-noordoostelijk',
        NNW: 'Noord-noordwestelijk',
        NW: 'Noordwestelijk',
        S: 'Zuidelijk',
        SE: 'Zuidoostelijk',
        SSE: 'Zuid-zuidoostelijk',
        SSW: 'Zuid-zuidwestelijk',
        SW: 'Zuidwestelijk',
        W: 'Westelijk',
        WNW: 'West-noordwestelijk',
        WSW: 'West-zuidwestelijk',
    },

    // Display-name maps for SmartThings room/device names, keyed by the raw API
    // value; anything unmapped falls back to the API value.
    roomNames: {
        'Living room': 'Woonkamer',
        'Hallway': 'Gang',
        'Kitchen': 'Keuken',
        'Bathroom': 'Badkamer',
        'Study': 'Studeerkamer',
        'Bedroom': 'Slaapkamer',
    },
    deviceNames: {
        'Button': 'Knop',
        'Door sensor': 'Deursensor',
        'Motion sensor': 'Bewegingssensor',
        'Hygrometer': 'Hygrometer',
    },
    locationNames: {
        'London, UK': 'Londen, VK',
        'Perth, Australia': 'Perth, Australië',
        'Singapore': 'Singapore',
    },

    table: {
        insideTitle: '🏠 Binnenklimaat',
        average: 'Gemiddelde',
        updatedPrefix: 'Bijgewerkt ',
    },

    weather: {
        title: '🌤️ Weersverwachting buiten',
        weatherTypeLabel: 'Weertype',
        temperatureLabel: 'Temperatuur',
        feelsLikeLabel: 'Gevoelstemperatuur',
        humidityLabel: 'Luchtvochtigheid',
        precipitationLabel: 'Kans op neerslag',
        uvIndexLabel: 'UV-index',
        visibilityLabel: 'Zicht',
        pressureLabel: 'Luchtdruk',
        dewPointLabel: 'Dauwpunt',
        windLabel: 'Wind',
        unknown: 'Onbekend',
        gusts: 'windstoten',
        sourcePrefix: 'Bron: ',
        forecastBetween: ' verwachting tussen ',
        and: ' en ',
    },

    error: {
        line1: '⚠️ Ik kan deze gegevens op dit moment niet laden.',
        awarePrefix: 'Ik ben op de hoogte – ',
        linkText: 'de specialisten',
        awareSuffix: ' zijn ermee bezig.',
        line3: 'Probeer het later opnieuw.',
    },

    floor: {
        'Third floor': 'Derde verdieping',
        'Fourth floor': 'Vierde verdieping',
        outside: 'Buiten',
    },

    time: {
        midnight: 'middernacht',
        noon: "twaalf uur 's middags",
        justNow: 'zojuist',
        twelveHourGloss: false,
        onWord: ' op ',

        relativeTime(value, unit) {
            return new Intl.RelativeTimeFormat('nl-NL', { numeric: 'always', style: 'short' }).format(-value, unit);
        },

        formatDate(date, timeZone, long = false) {
            return new Intl.DateTimeFormat('nl-NL', {
                timeZone,
                weekday: long ? 'long' : 'short',
                day: 'numeric',
                month: long ? 'long' : 'short',
            }).format(date);
        },
    },

    climateSummary(f) {
        let s = f.temperaturesMatch
            ? `Binnen en buiten is het ${f.insideTemp}`
            : `Binnen is het ${f.diffTemp} ${f.warmer ? 'warmer' : 'kouder'} (${f.insideTemp} binnen, ${f.outsideTemp} buiten)`;

        if (f.humidity) {
            const h = f.humidity;
            const conjunction = h.contrast ? 'maar' : 'en';
            const clause = h.match
                ? `de luchtvochtigheid is binnen en buiten ${h.inside}`
                : `het is ${h.diff} ${h.moreInside ? 'vochtiger' : 'droger'}${f.temperaturesMatch ? ' binnen' : ''} (${h.inside} binnen, ${h.outside} buiten)`;
            s += `, ${conjunction} ${clause}`;
        }

        return s + '.';
    },

    // Dutch reads more naturally with the climate as a second, standalone
    // sentence than spliced mid-sentence (a subordinate clause would push the
    // verb to the end), matching the German approach.
    statusLine(time, date, climate) {
        const when = `Het is nu ${time} op ${date} in mijn huis in Londen`;
        return climate ? `${when}. ${climate}` : `${when}.`;
    },

    // Appended to the status line when the climate favours opening a window.
    windowAdvice: {
        open: (f) => `Opgewarmd tot ${f.insideTemp} zou de buitenlucht maar ${f.warmedHumidity} luchtvochtigheid hebben, dus waarschijnlijk het beste om een raam open te zetten.`,
        airOut: (f) => `Opgewarmd tot ${f.insideTemp} zou de buitenlucht maar ${f.warmedHumidity} luchtvochtigheid hebben, dus waarschijnlijk goed om tien minuten te luchten zonder veel warmte te verliezen.`,
        cool: () => `Buiten is het koeler, dus waarschijnlijk het beste om een raam open te zetten.`,
    },

    // The cookie consent dialog. `question` is a template with two holes, filled
    // at runtime with the two links; the holes are placeholders rather than
    // markup so no catalogue can inject HTML, and so a language that wants the
    // links in the other order (or in another clause) can simply move them.
    cookies: {
        question: 'Vind je het goed dat deze site cookies gebruikt om {traffic} en {errors}?',
        measureTraffic: 'bezoek te meten',
        catchErrors: 'fouten op te sporen',
        accept: '🍪 Ja',
        decline: '🚫 Nee',
    },

    theme: {
        auto: 'Auto',
        light: 'Licht',
        dark: 'Donker',
        switchTitle: 'Kleurenschema wisselen',
        ariaLabelTemplate: 'Kleurenschema: {label}. Activeer om het te wijzigen.',
    },

    header: {
        jobTitle: 'Engineering Manager',
        homeLinkTitle: 'Startpagina van Christian Brown',
        avatarAlt: 'Avatar van Christian Brown',
        locationIconAlt: 'Locatiepictogram',
        smartHomeLinkTitle: 'Christian Browns smarthome',
    },

    page: {
        smartHomeTitle: 'Smarthome',
        roomsHeading: '📐 Plattegrond',
        historicalHeading: '📜 Geschiedenis',
        howItWorksHeading: '🏗️ Hoe het werkt',
        floorPlanAlt: 'Plattegrond van het huis, met de temperatuur en luchtvochtigheid van elke kamer',
        howItWorksAlt: 'Diagram dat laat zien hoe deze pagina werkt',
    },

    cv: {
        experienceHeading: 'Werkervaring',
        educationHeading: 'Opleiding',
        sideProjectsHeading: 'Nevenprojecten',
        downloadCv: 'CV downloaden',
        downloadIconAlt: 'Downloadpictogram',
        now: 'heden',

        // The header's link to the smart-home page as the build renders it, and
        // what it falls back to when there is no live reading to show. Same
        // wording as page.smartHomeTitle, which is the heading it leads to.
        smartHomeLink: '🏠 Smarthome',

        homeTempLink(temperature) {
            return `🏠 ${temperature} thuis`;
        },
    },

    climateHistory: {
        title: 'Klimaatgeschiedenis',
        loading: 'Klimaatgeschiedenis laden…',
        error: 'Kan de klimaatgeschiedenis op dit moment niet laden.',
        zoomInLabel: 'Inzoomen richting nu',
        zoomOutLabel: 'Uitzoomen',
        series: {
            outside: 'Buitentemperatuur',
            insideMin: 'Binnentemperatuur (min.)',
            insideMax: 'Binnentemperatuur (max.)',
        },
        humiditySeries: {
            outside: 'Buitenluchtvochtigheid',
            insideMin: 'Binnenluchtvochtigheid (min.)',
            insideMax: 'Binnenluchtvochtigheid (max.)',
        },
        metricToggle: {
            temperature: 'Temperatuur tonen',
            humidity: 'Luchtvochtigheid tonen',
        },
        metricTitle: {
            temperature: 'Temperatuur',
            humidity: 'Luchtvochtigheid',
        },
        granularity: {
            raw: 'elke meting',
            hourly: 'per uur',
            daily: 'per dag',
            perSlice: 'per {size}',
        },
    },

    // The contact page and the page it moves to once a message has sent.
    // recaptchaLanguage is the hl code Google's reCAPTCHA widget is drawn in;
    // status is the line between the checkbox and Send; fields are the
    // messages under each field, keyed by the reason the function gives.
    contact: {
        recaptchaLanguage: 'nl',
        heading: 'Contact',
        intro: 'Stuur me een bericht, dan neem ik contact met je op.',
        nameLabel: 'Naam',
        emailLabel: 'E-mail',
        messageLabel: 'Bericht',
        send: 'Versturen',
        status: {
            sending: 'Je bericht wordt verstuurd...',
            notTicked: 'Vink eerst het reCAPTCHA-vakje aan.',
            notHuman: 'reCAPTCHA heeft dat niet geaccepteerd. Vink het vakje opnieuw aan.',
            invalid: 'Verbeter de rood gemarkeerde velden.',
            duplicate: 'Je hebt dit bericht al verstuurd.',
            rateLimited: 'Je hebt veel berichten verstuurd. Probeer het later opnieuw.',
            timedOut: 'Dit duurt te lang. Probeer het opnieuw.',
            failed: 'Sorry, je bericht is niet verstuurd. Probeer het opnieuw.',
            unavailable: 'Sorry, het formulier kon niet worden geladen. Probeer het later opnieuw.',
        },
        fields: {
            name: {
                missing: 'Vul je naam in.',
                invalid: 'Vul je naam in op één regel.',
                too_long: 'Kort je naam in tot 200 tekens.',
            },
            email: {
                missing: 'Vul je e-mailadres in.',
                invalid: 'Vul een echt e-mailadres in, zoals name@example.com.',
                too_long: 'Dat e-mailadres is te lang.',
            },
            message: {
                missing: 'Schrijf een bericht.',
                too_long: 'Kort je bericht in tot 10.000 tekens.',
            },
        },
        sentHeading: 'Bericht verstuurd',
        sentThanks: 'Bedankt voor je bericht. Ik neem snel contact met je op.',
    },
};
