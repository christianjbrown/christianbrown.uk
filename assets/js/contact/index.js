'use strict';

import ContactForm from './ContactForm.js';
import ContactSender from './ContactSender.js';
import RecaptchaWidget from './RecaptchaWidget.js';
import {
    CONTACT_CONFIG_ID,
    CONTACT_FORM_ID,
    CONTACT_SEND_ID,
    CONTACT_STATUS_ID,
    CONTACT_RECAPTCHA_ID,
} from './index.const.js';

// The endpoint, site key and script URL, written into the page from
// _config.yml as inert JSON.
const config = JSON.parse(document.getElementById(CONTACT_CONFIG_ID).textContent);

void new ContactForm(
    document.getElementById(CONTACT_FORM_ID),
    document.getElementById(CONTACT_SEND_ID),
    document.getElementById(CONTACT_STATUS_ID),
    new RecaptchaWidget(window, document, config.scriptUrl, config.siteKey),
    new ContactSender((url, options) => window.fetch(url, options), config.endpoint),
).start(document.getElementById(CONTACT_RECAPTCHA_ID));
