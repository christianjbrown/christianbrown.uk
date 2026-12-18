'use strict';

/**
 * Spanish (es-ES) catalogue. Mirrors messages.en-GB.js — see that file for the
 * shape and intent. Draft translations, pending a native proofread. Regional
 * variants (es-MX, es-AR, …) resolve here via primary-subtag matching.
 *
 * Spanish conventions applied here: a (non-breaking) space before °C / % , 24-hour
 * time with no am/pm gloss, and Intl for the relative-time and date wording.
 */

const NBSP = String.fromCharCode(0xA0);

export default {
    locale: 'es-ES',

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
        DRY: 'Seco',
        PLEASANT: 'Agradable',
        COMFORTABLE: 'Cómodo',
        STICKY: 'Pegajoso',
        UNCOMFORTABLE: 'Incómodo',
        OPPRESSIVE: 'Sofocante',
        MISERABLE: 'Insoportable',
    },

    uvDescriptions: {
        LOW: 'Bajo',
        MODERATE: 'Moderado',
        HIGH: 'Alto',
        VERY_HIGH: 'Muy alto',
        EXTREME: 'Extremo',
    },

    weatherTypeNames: {
        CLEAR_NIGHT: 'Noche despejada',
        CLOUDY: 'Nublado',
        DRIZZLE: 'Llovizna',
        FOG: 'Niebla',
        HAIL: 'Granizo',
        HAIL_SHOWER_DAY: 'Chubasco de granizo (día)',
        HAIL_SHOWER_NIGHT: 'Chubasco de granizo (noche)',
        HEAVY_RAIN: 'Lluvia intensa',
        HEAVY_RAIN_SHOWER_DAY: 'Chubasco intenso (día)',
        HEAVY_RAIN_SHOWER_NIGHT: 'Chubasco intenso (noche)',
        HEAVY_SNOW: 'Nevada intensa',
        HEAVY_SNOW_SHOWER_DAY: 'Chubasco de nieve intenso (día)',
        HEAVY_SNOW_SHOWER_NIGHT: 'Chubasco de nieve intenso (noche)',
        LIGHT_RAIN: 'Lluvia ligera',
        LIGHT_RAIN_SHOWER_DAY: 'Chubasco ligero (día)',
        LIGHT_RAIN_SHOWER_NIGHT: 'Chubasco ligero (noche)',
        LIGHT_SNOW: 'Nevada ligera',
        LIGHT_SNOW_SHOWER_DAY: 'Chubasco de nieve ligero (día)',
        LIGHT_SNOW_SHOWER_NIGHT: 'Chubasco de nieve ligero (noche)',
        MIST: 'Neblina',
        OVERCAST: 'Cubierto',
        PARTLY_CLOUDY_DAY: 'Parcialmente nublado (día)',
        PARTLY_CLOUDY_NIGHT: 'Parcialmente nublado (noche)',
        SLEET: 'Aguanieve',
        SLEET_SHOWER_DAY: 'Chubasco de aguanieve (día)',
        SLEET_SHOWER_NIGHT: 'Chubasco de aguanieve (noche)',
        SUNNY_DAY: 'Día soleado',
        THUNDER: 'Tormenta',
        THUNDER_SHOWER_DAY: 'Chubasco con tormenta (día)',
        THUNDER_SHOWER_NIGHT: 'Chubasco con tormenta (noche)',
        TRACE_RAIN: 'Lluvia débil',
    },

    compassNames: {
        E: 'Este',
        ENE: 'Estenoreste',
        ESE: 'Estesureste',
        N: 'Norte',
        NE: 'Noreste',
        NNE: 'Nornoreste',
        NNW: 'Nornoroeste',
        NW: 'Noroeste',
        S: 'Sur',
        SE: 'Sureste',
        SSE: 'Sursureste',
        SSW: 'Sursuroeste',
        SW: 'Suroeste',
        W: 'Oeste',
        WNW: 'Oestenoroeste',
        WSW: 'Oestesuroeste',
    },

    roomNames: {
        'Living room': 'Salón',
        'Hallway': 'Recibidor',
        'Kitchen': 'Cocina',
        'Bathroom': 'Baño',
        'Study': 'Despacho',
        'Bedroom': 'Dormitorio',
    },
    deviceNames: {
        'Button': 'Botón',
        'Door sensor': 'Sensor de puerta',
        'Motion sensor': 'Sensor de movimiento',
        'Hygrometer': 'Higrómetro',
    },
    locationNames: {
        'London, UK': 'Londres, Reino Unido',
        'Perth, Australia': 'Perth, Australia',
        'Singapore': 'Singapur',
    },

    table: {
        insideTitle: '🏠 Clima interior',
        average: 'Media',
        updatedPrefix: 'Actualizado ',
    },

    weather: {
        title: '🌤️ Pronóstico del tiempo exterior',
        weatherTypeLabel: 'Tipo de tiempo',
        temperatureLabel: 'Temperatura',
        feelsLikeLabel: 'Sensación térmica',
        humidityLabel: 'Humedad',
        precipitationLabel: 'Probabilidad de precipitación',
        uvIndexLabel: 'Índice UV',
        visibilityLabel: 'Visibilidad',
        pressureLabel: 'Presión',
        dewPointLabel: 'Punto de rocío',
        windLabel: 'Viento',
        unknown: 'Desconocido',
        gusts: 'ráfagas',
        sourcePrefix: 'Fuente: ',
        forecastBetween: ' pronóstico para ',
        and: ' y ',
    },

    error: {
        line1: '⚠️ Ahora mismo no puedo cargar estos datos.',
        awarePrefix: 'Lo sé: ',
        linkText: 'los expertos',
        awareSuffix: ' están en ello.',
        line3: 'Inténtalo de nuevo más tarde.',
    },

    floor: {
        'Third floor': 'Tercera planta',
        'Fourth floor': 'Cuarta planta',
        outside: 'Exterior',
    },

    time: {
        midnight: 'medianoche',
        noon: 'mediodía',
        justNow: 'ahora mismo',
        twelveHourGloss: false,
        onWord: ' el ',

        relativeTime(value, unit) {
            return new Intl.RelativeTimeFormat('es-ES', { numeric: 'always', style: 'short' }).format(-value, unit);
        },

        formatDate(date, timeZone, long = false) {
            return new Intl.DateTimeFormat('es-ES', {
                timeZone,
                weekday: long ? 'long' : 'short',
                day: 'numeric',
                month: long ? 'long' : 'short',
            }).format(date);
        },
    },

    climateSummary(f) {
        let s = f.temperaturesMatch
            ? `Hace ${f.insideTemp} tanto dentro como fuera`
            : `Dentro está ${f.diffTemp} ${f.warmer ? 'más cálido' : 'más fresco'} (${f.insideTemp} dentro, ${f.outsideTemp} fuera)`;

        if (f.humidity) {
            const h = f.humidity;
            const conjunction = h.contrast ? 'pero' : 'y';
            const clause = h.match
                ? `la humedad es del ${h.inside} tanto dentro como fuera`
                : `hay ${h.diff} ${h.moreInside ? 'más' : 'menos'} humedad${f.temperaturesMatch ? ' dentro' : ''} (${h.inside} dentro, ${h.outside} fuera)`;
            s += `, ${conjunction} ${clause}`;
        }

        return s + '.';
    },

    statusLine(time, date, climate) {
        const when = `Ahora mismo son las ${time} el ${date} en mi casa de Londres`;
        return climate ? `${when}. ${climate}` : `${when}.`;
    },

    // Appended to the status line when the climate favours opening a window.
    windowAdvice: {
        open: (f) => `Calentado a ${f.insideTemp}, el aire de fuera solo tendría un ${f.warmedHumidity} de humedad, así que probablemente sea mejor abrir una ventana.`,
        airOut: (f) => `Calentado a ${f.insideTemp}, el aire de fuera solo tendría un ${f.warmedHumidity} de humedad, así que probablemente valga la pena ventilar diez minutos sin perder mucho calor.`,
        cool: () => `Fuera hace más fresco, así que probablemente sea mejor abrir una ventana.`,
    },

    // The cookie consent dialog. `question` is a template with two holes, filled
    // at runtime with the two links; the holes are placeholders rather than
    // markup so no catalogue can inject HTML, and so a language that wants the
    // links in the other order (or in another clause) can simply move them.
    cookies: {
        question: '¿Te parece bien que este sitio use cookies para {traffic} y {errors}?',
        measureTraffic: 'medir el tráfico',
        catchErrors: 'detectar errores',
        accept: '🍪 Sí',
        decline: '🚫 No',
    },

    theme: {
        auto: 'Auto',
        light: 'Claro',
        dark: 'Oscuro',
        switchTitle: 'Cambiar el tema de color',
        ariaLabelTemplate: 'Tema de color: {label}. Actívalo para cambiarlo.',
    },

    header: {
        jobTitle: 'Responsable de ingeniería',
        homeLinkTitle: 'Página de inicio de Christian Brown',
        avatarAlt: 'Avatar de Christian Brown',
        locationIconAlt: 'Icono de ubicación',
        smartHomeLinkTitle: 'La casa inteligente de Christian Brown',
    },

    page: {
        smartHomeTitle: 'Casa inteligente',
        roomsHeading: '📐 Plano',
        historicalHeading: '📜 Histórico',
        howItWorksHeading: '🏗️ Cómo funciona',
        floorPlanAlt: 'Plano de la casa, con la temperatura y la humedad de cada habitación',
        howItWorksAlt: 'Diagrama que muestra cómo funciona esta página',
    },

    cv: {
        experienceHeading: 'Experiencia profesional',
        educationHeading: 'Formación',
        sideProjectsHeading: 'Proyectos personales',
        downloadCv: 'Descargar CV',
        downloadIconAlt: 'Icono de descarga',
        now: 'actualidad',

        // The header's link to the smart-home page as the build renders it, and
        // what it falls back to when there is no live reading to show. Same
        // wording as page.smartHomeTitle, which is the heading it leads to.
        smartHomeLink: '🏠 Casa inteligente',

        homeTempLink(temperature) {
            return `🏠 ${temperature} en casa`;
        },
    },

    climateHistory: {
        title: 'Historial del clima',
        loading: 'Cargando el historial del clima…',
        error: 'No se pudo cargar el historial del clima en este momento.',
        zoomInLabel: 'Acercar hacia ahora',
        zoomOutLabel: 'Alejar',
        series: {
            outside: 'Temperatura exterior',
            insideMin: 'Temperatura interior (mín.)',
            insideMax: 'Temperatura interior (máx.)',
        },
        humiditySeries: {
            outside: 'Humedad exterior',
            insideMin: 'Humedad interior (mín.)',
            insideMax: 'Humedad interior (máx.)',
        },
        metricToggle: {
            temperature: 'Mostrar temperatura',
            humidity: 'Mostrar humedad',
        },
        metricTitle: {
            temperature: 'Temperatura',
            humidity: 'Humedad',
        },
        granularity: {
            raw: 'cada lectura',
            hourly: 'cada hora',
            daily: 'diario',
            perSlice: 'por {size}',
        },
    },

    // The contact page and the page it moves to once a message has sent.
    // recaptchaLanguage is the hl code Google's reCAPTCHA widget is drawn in;
    // status is the line between the checkbox and Send; fields are the
    // messages under each field, keyed by the reason the function gives.
    contact: {
        recaptchaLanguage: 'es',
        heading: 'Contacto',
        intro: 'Envíame un mensaje y te responderé.',
        nameLabel: 'Nombre',
        emailLabel: 'Correo electrónico',
        messageLabel: 'Mensaje',
        send: 'Enviar',
        status: {
            sending: 'Enviando tu mensaje...',
            notTicked: 'Marca primero la casilla de reCAPTCHA.',
            notHuman: 'reCAPTCHA no lo ha aceptado. Vuelve a marcar la casilla.',
            invalid: 'Corrige los campos marcados en rojo.',
            duplicate: 'Ya has enviado este mensaje.',
            rateLimited: 'Has enviado muchos mensajes. Vuelve a intentarlo más tarde.',
            timedOut: 'Esto está tardando demasiado. Vuelve a intentarlo.',
            failed: 'Lo siento, tu mensaje no se ha enviado. Vuelve a intentarlo.',
            unavailable: 'Lo siento, el formulario no se ha podido cargar. Vuelve a intentarlo más tarde.',
        },
        fields: {
            name: {
                missing: 'Escribe tu nombre.',
                invalid: 'Escribe tu nombre en una sola línea.',
                too_long: 'Acorta tu nombre a 200 caracteres.',
            },
            email: {
                missing: 'Escribe tu dirección de correo electrónico.',
                invalid: 'Escribe una dirección de correo real, como name@example.com.',
                too_long: 'Esa dirección de correo es demasiado larga.',
            },
            message: {
                missing: 'Escribe un mensaje.',
                too_long: 'Acorta tu mensaje a 10.000 caracteres.',
            },
        },
        sentHeading: 'Mensaje enviado',
        sentThanks: 'Gracias por escribirme. Te responderé pronto.',
    },
};
