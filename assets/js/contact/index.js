'use strict';

import ContactForm from './ContactForm.js';
import ContactSender from './ContactSender.js';
import FieldErrors from './FieldErrors.js';
import RecaptchaWidget from './RecaptchaWidget.js';
import ContactPageLocaliser from './ContactPageLocaliser.js';
import Cookie from '../Cookie.js';
import { applyLocale } from '../Locale.js';
import { catalogueFor } from '../i18n/catalogue.js';
import { FIELD_NAMES } from './fieldMessages.js';
import {
    CONTACT_CONFIG_ID,
    CONTACT_FORM_ID,
    CONTACT_SEND_ID,
    CONTACT_STATUS_ID,
    CONTACT_RECAPTCHA_ID,
} from './index.const.js';

// The endpoint, site key, script URL, confirmation page and timeout, written
// into the page from _config.yml as inert JSON.
// Fired when the page is shown, including from the back/forward cache.
const PAGE_SHOW_EVENT = 'pageshow';

const config = JSON.parse(document.getElementById(CONTACT_CONFIG_ID).textContent);
const form = document.getElementById(CONTACT_FORM_ID);

// The page, the checkbox and every message the form shows are in the
// visitor's language, so the form waits for the catalogue before it starts.
const messages = (await catalogueFor(applyLocale(new Cookie(document)))).contact;
new ContactPageLocaliser(document).localise(messages);

void new ContactForm(
    form,
    document.getElementById(CONTACT_SEND_ID),
    document.getElementById(CONTACT_STATUS_ID),
    new FieldErrors(form, FIELD_NAMES, messages.fields),
    new RecaptchaWidget(window, document, config.scriptUrl, config.siteKey, messages.recaptchaLanguage),
    new ContactSender(
        (url, options) => window.fetch(url, options),
        config.endpoint,
        (ms) => AbortSignal.timeout(ms),
        config.timeoutMs,
    ),
    (url) => window.location.replace(url),
    (restored) => window.addEventListener(PAGE_SHOW_EVENT, (event) => {
        if (event.persisted) {
            restored();
        }
    }),
    config.sentUrl,
    messages.status,
).start(document.getElementById(CONTACT_RECAPTCHA_ID));
