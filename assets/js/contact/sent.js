'use strict';

import ContactPageLocaliser from './ContactPageLocaliser.js';
import Cookie from '../Cookie.js';
import { applyLocale } from '../Locale.js';
import { catalogueFor } from '../i18n/catalogue.js';

// The sent page has no form, only its heading and thanks to put in the
// visitor's language.
const catalogue = await catalogueFor(applyLocale(new Cookie(document)));
new ContactPageLocaliser(document).localise(catalogue.contact);
